"""Structural checks; visual checks and factual review remain mandatory."""
import sys
from pypdf import PdfReader

r = PdfReader(sys.argv[1])
assert len(r.pages) == 2, 'PDF must have two pages'
links = []
fonts = set()
for page in r.pages:
    assert abs(float(page.mediabox.width) - 595.28) < 2
    assert abs(float(page.mediabox.height) - 841.89) < 2
    assert len((page.extract_text() or '').strip()) > 100, 'Text extraction failed'
    for item in page.get('/Annots', []):
        a = item.get_object().get('/A', {})
        if hasattr(a, 'get_object'):
            a = a.get_object()
        if a.get('/S') == '/URI':
            uri = str(a.get('/URI', ''))
            assert uri.startswith('https://'), 'Invalid source link'
            links.append(uri)
    resources = page['/Resources'].get_object()
    font_map = resources.get('/Font', {})
    if hasattr(font_map, 'get_object'):
        font_map = font_map.get_object()
    for ref in font_map.values():
        font = ref.get_object()
        name = str(font.get('/BaseFont', ''))
        if 'Pretendard' in name:
            fonts.add(name)
            descendants = font.get('/DescendantFonts', [font])
            for child in descendants:
                desc = child.get_object().get('/FontDescriptor')
                assert desc, 'Missing font descriptor'
                desc = desc.get_object()
                assert any(k in desc for k in ['/FontFile', '/FontFile2', '/FontFile3']), 'Font not embedded'
assert len(links) >= 10, 'At least ten clickable source links required'
assert any('Regular' in x for x in fonts), 'Pretendard Regular missing'
assert any('SemiBold' in x for x in fonts), 'Pretendard SemiBold missing'
print('PDF structure passed: A4 2 pages, text, >=10 links, embedded Pretendard Regular/SemiBold')
