"""
SICO Price List 2026 — Full product extractor
Output: assets/products.json

Reference formats encountered:
  Standard:     201.7001.07   [A-Z0-9]{3}.[A-Z0-9]{4}.\d{2}
  Ergotech:     G14.2300.13
  Ergoline+:    P49.7001.07
  Pro-Esferia:  211.P301.07
  Pearl/Sabres: PR2.3201.07, PR0.2630.26
  Elevating:    EC1.2551.10
  Profilon:     222.L301.07
  Primtech:     240.T301.07, 203.T301.07
  Pocket:       14, 213, 15-R, 416, PL070   (pages 108-112)
  Doubled(70-71): 220033..TT330011..0077  → undouble → 203.T301.07
"""
import pdfplumber
import json
import re

PDF_PATH = r'C:\Users\nikit\knife-business-website\assets\pricelist.pdf'
OUT_PATH = r'C:\Users\nikit\knife-business-website\assets\products.json'

# ── Definitive page-to-category map (1-indexed) ───────────────────────────────
PAGE_TO_CAT = {}

def _add(pages, cat_id, name_en, name_pt):
    for p in pages:
        PAGE_TO_CAT[p] = (cat_id, name_en, name_pt)

_add(range(6,  18),  'ergoline',           'Ergoline Line',              'Linha Ergoline')
_add(range(19, 24),  'ergoline-ii',        'Ergoline II Line',           'Linha Ergoline II')
_add([25],           'ergotech',           'Ergotech Line',              'Linha Ergotech')
_add(range(27, 30),  'ergoline-plus',      'Ergoline Plus Line',         'Linha Ergoline Plus')
_add(range(31, 42),  'professional',       'Professional Line',          'Linha Professional')
_add(range(42, 58),  'professional-cores', 'Professional Cores Line',    'Linha Professional Cores')
_add([58],           'pro-esferia',        'Pro-Esféria Line',           'Linha Pro-Esféria')
_add(range(59, 62),  'profi-professional', 'Profi Professional Line',    'Linha Profi Professional')
_add(range(62, 64),  'profi-olive',        'Profi Olive Line',           'Linha Profi Olive')
_add([64],           'pearl',              'Pearl Line',                 'Linha Pearl')
_add(range(65, 67),  'profilon',           'Profilon Line',              'Linha Profilon')
_add([67],           'ideal',              'Ideal Line',                 'Linha Ideal')
_add(range(68, 70),  'master-professional','Master Professional Line',   'Linha Master Professional')
_add([70],           'primtech',           'Primtech Forged Line',       'Primtech Forjada')
_add([71],           'primtech-colours',   'Primtech Colours Line',      'Primtech Colours')
_add([72],           'primtech-olive',     'Primtech Olive Line',        'Primtech Olive')
_add([73],           'alumio',             'Alumio Line',                'Linha Alumio')
_add([74],           'sushi',              'Sushi / Nakato Line',        'Linha Sushi / Nakato')
_add([75],           'sabres',             "Sommelier's Sabres",         'Sabres para Champanhe')
_add(range(76, 78),  'elevating-cut',      'Elevating Cut Line',         'Linha Elevating Cut')
_add(range(78, 81),  'classic',            'Classic Line',               'Linha Classic')
_add(range(81, 84),  'table-cutlery',      'Table Cutlery',              'Talheres de Mesa')
_add([84],           'sharpening-steels',  'Sharpening Steels',          'Fuzis')
_add(range(85, 87),  'sharpeners',         'Sharpeners & Stones',        'Afiadores e Pedras')
_add([87],           'machines',           'Machines',                   'Maquinas')
_add([88],           'protection',         'Protection Material',        'Material de Protecao')
_add(range(89, 98),  'accessories',        'Accessories',                'Acessorios')
_add(range(99, 107), 'sets',               'Knife Sets & Blocks',        'Conjuntos e Blocos')
_add(range(108,113), 'pocket-knives',      'Pocket Knives',              'Canivetes')
_add([113],          'brushwood-knives',   'Brushwood Knives',           'Facas de Mato')
_add(range(114,117), 'garden-shears',      'Garden & Pruning Shears',    'Tesouras de Jardim')
_add([117],          'displays',           'Display Stands',             'Expositores')

# Pages with doubled-text PDF artifact (character-level duplication)
DOUBLED_PAGES = {70, 71}

# Pages using short pocket-knife reference codes
POCKET_PAGES = {108, 109, 110, 111, 112}

# ── Helpers ───────────────────────────────────────────────────────────────────

def undouble(text):
    """Remove consecutive duplicate characters — PDF overlay artifact fix."""
    if not text:
        return text
    s, result, i = str(text), [], 0
    while i < len(s):
        result.append(s[i])
        if i + 1 < len(s) and s[i + 1] == s[i]:
            i += 2
        else:
            i += 1
    return ''.join(result)


REF_STD    = re.compile(r'^[A-Z]{0,2}\d{1,3}\.[A-Z]{0,1}\d{3,4}\.\d{2}$')
REF_POCKET = re.compile(r'^[A-Z]{0,2}\d{2,4}(-[A-Z]{1,2})?$')

def is_ref(text, pocket=False):
    t = str(text).strip()
    if pocket:
        return bool(REF_POCKET.match(t)) or bool(REF_STD.match(t))
    return bool(REF_STD.match(t))


def parse_price(raw):
    """Parse prices like '3 ,05 €', '13,77 €', '42,07 €' → float."""
    if not raw:
        return None
    s = re.sub(r'[^\d,]', '', str(raw))
    if not s or ',' not in s:
        return None
    s = s.replace(',', '.')
    try:
        return round(float(s), 2)
    except ValueError:
        return None


def parse_blade(raw):
    if not raw:
        return None
    m = re.search(r'(\d+)', str(raw))
    return int(m.group(1)) if m else None


def split_pt_en(text):
    """'Faca para tornear/ Peeling knife' → ('Faca para tornear', 'Peeling knife')"""
    if not text:
        return '', ''
    parts = re.split(r'\s*/\s*', str(text).strip(), maxsplit=1)
    return (parts[0].strip(), parts[1].strip()) if len(parts) == 2 else (str(text).strip(), '')


def has_digit(s):
    return any(c.isdigit() for c in str(s))


def extract_subcat(page_text):
    """Return (subcat_pt, subcat_en) from dominant caps header line."""
    skip = re.compile(
        r'(Price List|Lista de Prec|Tabela de Pre|CUTELARIA|'
        r'L.minas:|Blades:|Cabos:|Handles:|^\d|^$)',
        re.IGNORECASE
    )
    for ln in page_text.split('\n'):
        ln = ln.strip()
        if not ln or skip.search(ln):
            continue
        alpha = re.sub(r'[^A-Za-z]', '', ln)
        if len(alpha) < 4:
            continue
        upper_ratio = sum(1 for c in alpha if c.isupper()) / len(alpha)
        if upper_ratio < 0.6:
            continue
        m = re.match(
            r'^([A-ZÁÀÃÇÉÊÍÓÔÕÚÜ\s\'\-\.]+?)\s*(?:/|-(?=\s*[A-Z]))\s*(.+)$',
            ln, re.UNICODE
        )
        if m:
            return m.group(1).strip().title(), m.group(2).strip().title()
        return ln.strip().title(), ''
    return '', ''


def extract_products_from_table(table, page_num):
    """Yield product dicts from one pdfplumber table."""
    doubled   = page_num in DOUBLED_PAGES
    is_pocket = page_num in POCKET_PAGES

    for row in table:
        if not row or len(row) < 3:
            continue
        ref_cell   = row[1] if len(row) > 1 else None
        desc_cell  = row[2] if len(row) > 2 else None
        blade_cell = row[3] if len(row) > 3 else None
        qty_cell   = row[4] if len(row) > 4 else None
        price_cell = row[6] if len(row) > 6 else None

        if not ref_cell:
            continue

        # Apply undoubling to all data cells on doubled pages
        if doubled:
            def _ud(c):
                return '\n'.join(undouble(p) for p in str(c).split('\n')) if c else c
            ref_cell   = _ud(ref_cell)
            desc_cell  = _ud(desc_cell)
            blade_cell = _ud(blade_cell)
            qty_cell   = _ud(qty_cell)

        refs = [r.strip() for r in str(ref_cell).split('\n')]

        # Filter to valid refs only
        valid_refs = [r for r in refs if is_ref(r, pocket=is_pocket)]
        if not valid_refs:
            continue

        # Split multi-item cells; filter out non-numeric headers in blade/qty
        descs  = [d.strip() for d in str(desc_cell).split('\n')]  if desc_cell  else []
        blades = [b.strip() for b in str(blade_cell).split('\n') if has_digit(b)] if blade_cell else []
        qtys   = [q.strip() for q in str(qty_cell).split('\n')   if q.strip().isdigit()] if qty_cell else []
        prices = [p.strip() for p in str(price_cell).split('\n')] if price_cell else []

        n = len(valid_refs)
        descs  = (descs  + [''] * n)[:n]
        blades = (blades + [''] * n)[:n]
        qtys   = (qtys   + [''] * n)[:n]
        prices = (prices + [''] * n)[:n]

        for ref, desc, blade, qty, price in zip(valid_refs, descs, blades, qtys, prices):
            name_pt, name_en = split_pt_en(desc)
            price_val = None if doubled else parse_price(price)
            blade_val = parse_blade(blade)
            qty_val   = int(qty) if qty.isdigit() else None

            yield {
                'ref':       ref,
                'name_pt':   name_pt,
                'name_en':   name_en,
                'blade_mm':  blade_val,
                'pcs_box':   qty_val,
                'price_eur': price_val,
            }


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    cats = {}

    def bucket(cat_id, name_en, name_pt):
        if cat_id not in cats:
            cats[cat_id] = {'id': cat_id, 'name_en': name_en, 'name_pt': name_pt, 'products': []}
        return cats[cat_id]

    with pdfplumber.open(PDF_PATH) as pdf:
        total = len(pdf.pages)
        print('Processing %d pages...' % total)

        for page_num, page in enumerate(pdf.pages, start=1):
            if page_num not in PAGE_TO_CAT:
                continue

            if page_num % 10 == 0:
                so_far = sum(len(c['products']) for c in cats.values())
                print('  p%d/%d -- %d products, %d categories' % (page_num, total, so_far, len(cats)))

            cat_id, name_en, name_pt = PAGE_TO_CAT[page_num]
            b = bucket(cat_id, name_en, name_pt)

            page_text = page.extract_text() or ''
            if page_num in DOUBLED_PAGES:
                page_text = undouble(page_text)
            subcat_pt, subcat_en = extract_subcat(page_text)

            for table in (page.extract_tables() or []):
                for prod in extract_products_from_table(table, page_num):
                    prod['subcategory_pt'] = subcat_pt
                    prod['subcategory_en'] = subcat_en
                    b['products'].append(prod)

    # ── Global dedup by ref (first occurrence wins) ───────────────────────────
    seen = set()
    total_raw = total_unique = 0
    for c in cats.values():
        unique = []
        for p in c['products']:
            total_raw += 1
            if p['ref'] not in seen:
                seen.add(p['ref'])
                unique.append(p)
                total_unique += 1
        c['products'] = unique

    cats = {k: v for k, v in cats.items() if v['products']}
    print('\nRaw: %d   Unique: %d' % (total_raw, total_unique))

    output = {'categories': list(cats.values())}
    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print('Saved: %s' % OUT_PATH)
    print('Categories (%d):' % len(cats))
    for c in cats.values():
        print('  [%s]  %s  ->  %d products' % (c['id'], c['name_en'], len(c['products'])))


if __name__ == '__main__':
    main()
