# 내려받는 서식(/forms/)의 엑셀·한글 파일을 만든다 (2026-12-26 신설)
#
#   python scripts/build-forms.py
#
# 내용의 단일 출처는 src/data/forms.json 이다. 화면(src/pages/forms/)도 같은 파일을 읽는다.
# forms.json 을 고치면 반드시 이 스크립트를 다시 돌려 public/forms/ 를 새로 만든다. 안 돌리면 빌드가 멈춘다
# (화면이 src/data/forms-built.json 의 지문과 forms.json 을 비교한다).
# 필요한 것: 파이썬 openpyxl. 사이트 빌드(npm run build)에는 필요 없다.
import hashlib
import json
import math
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src/data/forms.json'
OUT = ROOT / 'public/forms'
SITE = 'https://hospital-ai-lab.com/forms/'
DISCLAIMER = '일반 정보이며 의료·법률 자문이 아닙니다. 병원의 규정과 담당 부서의 판단이 먼저입니다.'
raw = SRC.read_bytes().replace(b'\r\n', b'\n')
data = json.loads(raw)
OUT.mkdir(parents=True, exist_ok=True)

FONT = '맑은 고딕'
INK, PRIMARY, SOFT, LINE, MUTED = '122238', '0B5394', 'EDF3FA', 'B9CFE4', '5B6675'
thin = Side(style='thin', color=LINE)
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)


def font(size=10, bold=False, color=INK):
    return Font(name=FONT, size=size, bold=bold, color=color)


def fill(c):
    return PatternFill('solid', start_color=c, end_color=c)


def width(s):
    """글자 폭(한글 2, 나머지 1). 줄 수를 어림잡는 데 쓴다."""
    return sum(2 if ord(c) > 0x2E7F else 1 for c in str(s))


def height(texts, widths, base=15, least=22):
    lines = max([math.ceil(width(t) / max(w * 0.92, 1)) for t, w in zip(texts, widths) if t] or [1])
    return max(least, lines * base + 7)


def put(ws, r, c, v=None, *, size=10, bold=False, color=INK, bg=None, box=True, h='left', v_='center', fmt=None):
    cell = ws.cell(r, c, v)
    cell.font = font(size, bold, color)
    cell.alignment = Alignment(horizontal=h, vertical=v_, wrap_text=True, indent=1 if box and h == 'left' else 0)
    if bg:
        cell.fill = fill(bg)
    if box:
        cell.border = BOX
    if fmt:
        cell.number_format = fmt
    return cell


def heading(ws, r, text, ncol, size=15):
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=ncol)
    put(ws, r, 1, text, size=size, bold=True, color=PRIMARY, box=False)
    ws.row_dimensions[r].height = size * 2


def note(ws, r, text, ncol, total):
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=ncol)
    put(ws, r, 1, text, size=9, color=MUTED, box=False)
    ws.row_dimensions[r].height = height([text], [total * 1.08], 13, 20)


def page(ws, form, landscape=False, titles=None):
    ws.page_setup.orientation = 'landscape' if landscape else 'portrait'
    ws.page_setup.paperSize = 9
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    m = ws.page_margins
    m.left = m.right = 0.45
    m.top, m.bottom, m.header, m.footer = 0.5, 0.6, 0.25, 0.3
    ws.print_options.horizontalCentered = True
    ws.oddFooter.left.text = f'병원 AI 연구소 · {SITE}{form["slug"]}/'
    ws.oddFooter.left.size = 8
    ws.oddFooter.right.text = '&P / &N'
    ws.oddFooter.right.size = 8
    ws.sheet_view.showGridLines = False
    if titles:
        ws.print_title_rows = titles


def spans(cols):
    """각 칸의 (시작 열, 끝 열)."""
    out, c = [], 1
    for col in cols:
        out.append((c, c + col.get('span', 1) - 1))
        c += col.get('span', 1)
    return out


def cells(table):
    """화면에 보이는 값의 표. no·group·text 칸만 채우고 나머지는 빈칸으로 둔다."""
    rows = []
    for i, r in enumerate(table['rows']):
        it = iter(r)
        rows.append([str(i + 1) if c['k'] == 'no' else next(it, '') if c['k'] in ('group', 'text') else '☐' if c['k'] == 'check' else '' for c in table['cols']])
    for _ in range(table.get('blank', 0)):
        rows.append(['☐' if c['k'] == 'check' else '' for c in table['cols']])
    return rows


def xl_table(ws, t, r):
    """표 하나를 r 행부터 그리고 (머리 행, 첫 자료 행, 다음 빈 행)을 돌려준다."""
    cols = t['cols']
    sp = spans(cols)
    ncol = sp[-1][1]
    total = sum(c['w'] for c in cols)
    heading(ws, r, t['title'], ncol, 15 if r == 1 else 13)
    note(ws, r + 1, t['note'], ncol, total)
    if t.get('blank'):
        ws.cell(r + 1, 1).font = font(10)
    head = r + 2
    for col, (a, b) in zip(cols, sp):
        for c in range(a, b + 1):
            put(ws, head, c, None, bold=True, color='FFFFFF', bg=PRIMARY, h='center')
        ws.cell(head, a).value = col['h'] + (f'\n{col["hint"]}' if col.get('hint') else '')
        if b > a:
            ws.merge_cells(start_row=head, start_column=a, end_row=head, end_column=b)
    ws.row_dimensions[head].height = 48 if any(c.get('hint') for c in cols) else 24
    row = head
    for vals in cells(t):
        row += 1
        for col, (a, b), v in zip(cols, sp, vals):
            for c in range(a, b + 1):
                put(ws, row, c, None)
            cell = ws.cell(row, a)
            cell.value = int(v) if col['k'] == 'no' and v else (v or None)
            if col['k'] in ('no', 'group', 'check', 'pick'):
                cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
            if col['k'] in ('no', 'group'):
                cell.fill = fill(SOFT)
            if col['k'] == 'check':
                cell.font = font(14)
            if b > a:
                ws.merge_cells(start_row=row, start_column=a, end_row=row, end_column=b)
        ws.row_dimensions[row].height = t.get('rowH') or height(vals, [c['w'] - 2 for c in cols])
    first = head + 1
    for col, (a, b) in zip(cols, sp):
        rng = f'{L(a)}{first}:{L(a)}{row}'
        opts = col.get('opts') or (['☐', '☑'] if col['k'] == 'check' else None)
        if opts:
            dv = DataValidation(type='list', formula1='"' + ','.join(opts) + '"', allow_blank=True)
            ws.add_data_validation(dv)
            dv.add(rng)
        if col['k'] == 'pick':
            for word, bg, fg in (('확인됨', 'E3F4E8', '1B6B3A'), ('문제 있음', 'FBE3E3', '9B1C1C'), ('확인 중', 'FFF4D6', '7A5200')):
                ws.conditional_formatting.add(rng, CellIsRule(operator='equal', formula=[f'"{word}"'], fill=fill(bg), font=Font(color=fg, bold=True)))
    return head, first, row


def howto_sheet(wb, form):
    ws = wb.active
    ws.title = '사용법'
    ws.column_dimensions['A'].width = 5
    ws.column_dimensions['B'].width = 92
    r = 1
    heading(ws, r, form['name'], 2, 18)

    def line(text, a=None, **kw):
        nonlocal r
        r += 1
        if a is not None:
            put(ws, r, 1, a, box=False, h='center', v_='top', color=PRIMARY, bold=True)
        c = put(ws, r, 2 if a is not None else 1, text, box=False, v_='top', **kw)
        if a is None:
            ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
        ws.row_dimensions[r].height = height([text], [92], 16, 20)
        return c

    line(form['lead'])
    line('')
    line('쓰는 순서', size=12, bold=True, color=PRIMARY)
    for i, s in enumerate(form['howto'], 1):
        line(s, i)
    if form.get('warning'):
        line('')
        line('주의: ' + form['warning'], bold=True, color='9B1C1C')
    line('')
    line('들어 있는 것', size=12, bold=True, color=PRIMARY)
    for s in form['inside']:
        line(s.replace('(엑셀만)', ''), '·')
    line('')
    line('근거와 한계', size=12, bold=True, color=PRIMARY)
    line(form['basis'])
    for s in form['sources']:
        c = line(s['label'], '·')
        c.hyperlink = s['url']
        c.font = Font(name=FONT, size=10, color=PRIMARY, underline='single')
    line(DISCLAIMER)
    line('')
    line(f'내용 확인일 {data["checked"].replace("-", ".")} · 최신 파일은 아래 주소에서 받을 수 있습니다.', color=MUTED, size=9)
    c = line(f'{SITE}{form["slug"]}/', size=9)
    c.hyperlink = f'{SITE}{form["slug"]}/'
    c.font = Font(name=FONT, size=9, color=PRIMARY, underline='single')
    page(ws, form)


def review_extra(wb, form, at):
    """업체 비교의 3년 합계와 '한 장 요약'."""
    ws = wb['업체 비교']
    _, first, last = at['compare']
    init, year, extra, tot = last - 3, last - 2, last - 1, last
    for c in range(2, 5):
        for r in (init, year, extra, tot):
            ws.cell(r, c).number_format = '#,##0'
            ws.cell(r, c).alignment = Alignment(horizontal='right', vertical='center')
        k = L(c)
        ws.cell(tot, c).value = f'=IF(COUNT({k}{init}:{k}{extra})=0,"",N({k}{init})+3*N({k}{year})+N({k}{extra}))'
        dv = DataValidation(type='decimal', operator='greaterThanOrEqual', formula1='0', allow_blank=True, showErrorMessage=True, errorTitle='숫자만 적어 주세요', error='원 단위 숫자만 적으면 3년 합계가 계산됩니다.')
        ws.add_data_validation(dv)
        dv.add(f'{k}{init}:{k}{extra}')
    for c in range(1, 5):
        ws.cell(tot, c).fill = fill(SOFT)
        ws.cell(tot, c).font = font(10, True)
    note(ws, last + 1, '3년 합계 = 초기 도입비 + 연간 유지비 × 3 + 추가 비용. 사용량에 따라 내는 요금이 있으면 한 해 예상 금액을 연간 유지비에 더해 적으세요.', 4, 128)

    t = form['tables'][0]
    groups = list(dict.fromkeys(r[0] for r in t['rows']))
    opts = t['cols'][4]['opts']
    _, a, b = at['review']
    s = wb.create_sheet('한 장 요약')
    for c, w in zip('ABCDEFG', (20, 11, 11, 11, 11, 11, 13)):
        s.column_dimensions[c].width = w
    heading(s, 1, 'AI 도입 검토 요약', 7)
    note(s, 2, '아래 숫자는 ‘검토표’에서 고른 결과를 저절로 세어 보여 줍니다.', 7, 88)
    for c, h in enumerate(['분야', '전체', *opts, '남은 항목'], 1):
        put(s, 3, c, h, bold=True, color='FFFFFF', bg=PRIMARY, h='center')
    s.row_dimensions[3].height = 24
    g, e = f"'검토표'!$B${a}:$B${b}", f"'검토표'!$E${a}:$E${b}"
    for i, name in enumerate(groups):
        r = 4 + i
        put(s, r, 1, name, bg=SOFT, bold=True)
        put(s, r, 2, f'=COUNTIF({g},A{r})', h='center')
        for j, o in enumerate(opts):
            put(s, r, 3 + j, f'=COUNTIFS({g},$A{r},{e},"{o}")', h='center')
        put(s, r, 7, f'=B{r}-C{r}-D{r}-F{r}', h='center')
        s.row_dimensions[r].height = 22
    end = 4 + len(groups)
    put(s, end, 1, '합계', bold=True, bg=SOFT)
    for c in range(2, 8):
        put(s, end, c, f'=SUM({L(c)}4:{L(c)}{end - 1})', bold=True, bg=SOFT, h='center')
    s.row_dimensions[end].height = 24
    s.merge_cells(start_row=end + 1, start_column=1, end_row=end + 1, end_column=7)
    put(s, end + 1, 1, f'=IF(G{end}>0,"아직 확인할 항목이 "&G{end}&"개 남았습니다.","모든 항목을 확인했습니다.")&IF(D{end}>0," 문제 있는 항목이 "&D{end}&"개 있습니다. 대책을 아래에 적으세요.","")', bold=True, color=PRIMARY, box=False)
    s.row_dimensions[end + 1].height = 30
    s.conditional_formatting.add(f'D4:D{end}', CellIsRule(operator='greaterThan', formula=['0'], fill=fill('FBE3E3'), font=Font(color='9B1C1C', bold=True)))
    note(s, end + 2, '남은 항목 = 비어 있거나 ‘확인 중’인 항목', 7, 88)
    r = end + 3
    for label in form['conclusion']:
        big = '대책' in label or '더 확인' in label
        put(s, r, 1, label, bold=True, bg=SOFT)
        for c in range(2, 8):
            put(s, r, c)
        s.merge_cells(start_row=r, start_column=2, end_row=r, end_column=7)
        s.row_dimensions[r].height = 80 if big else 34
        if label.startswith('결론'):
            dv = DataValidation(type='list', formula1='"도입,시범 운영,보류,도입 안 함"', allow_blank=True)
            s.add_data_validation(dv)
            dv.add(f'B{r}')
        r += 1
    page(s, form)


def handover_extra(wb, form, at):
    _, a, b = at['check']
    s = wb.create_sheet('모아 보기')
    n = 14
    s.column_dimensions['A'].width = 5
    s.column_dimensions['B'].width = 50
    for c in range(3, 3 + n):
        s.column_dimensions[L(c)].width = 5.5
    s.column_dimensions[L(3 + n)].width = 11
    heading(s, 1, '점검 결과 모아 보기', 3 + n)
    note(s, 2, '근무마다 한 칸씩, 지켰으면 O, 못 지켰으면 X를 고릅니다. 해당 없으면 비워 둡니다. 사람을 평가하는 표가 아니라 자주 빠지는 항목을 찾는 표입니다.', 3 + n, 143)
    for c, h in enumerate(['번호', '날짜·근무 →', *[''] * n, '지킨 비율'], 1):
        put(s, 3, c, h or None, bold=True, color='FFFFFF', bg=PRIMARY, h='center')
    s.row_dimensions[3].height = 34
    for i in range(b - a + 1):
        r = 4 + i
        put(s, r, 1, i + 1, bg=SOFT, h='center')
        put(s, r, 2, f"='점검표'!C{a + i}")
        for c in range(3, 3 + n):
            put(s, r, c, h='center')
        x = f'{L(3)}{r}:{L(2 + n)}{r}'
        put(s, r, 3 + n, f'=IF(COUNTIF({x},"O")+COUNTIF({x},"X")=0,"",COUNTIF({x},"O")/(COUNTIF({x},"O")+COUNTIF({x},"X")))', bold=True, h='center', fmt='0%')
        s.row_dimensions[r].height = 32
    end = 3 + (b - a + 1)
    dv = DataValidation(type='list', formula1='"O,X"', allow_blank=True)
    s.add_data_validation(dv)
    dv.add(f'C4:{L(2 + n)}{end}')
    rate = f'{L(3 + n)}4:{L(3 + n)}{end}'
    s.conditional_formatting.add(rate, FormulaRule(formula=[f'AND(ISNUMBER({L(3 + n)}4),{L(3 + n)}4=MIN(${L(3 + n)}$4:${L(3 + n)}${end}),{L(3 + n)}4<1)'], fill=fill('FFF4D6'), font=Font(color='7A5200', bold=True)))
    note(s, end + 1, '노란 칸은 지킨 비율이 가장 낮은 항목입니다. 먼저 이 항목이 왜 빠지는지 함께 이야기해 보세요.', 3 + n, 143)
    s.freeze_panes = 'C4'
    page(s, form, True)


def downtime_extra(wb, form, at):
    s = wb.create_sheet('종이 서식 비치')
    for c, w in zip('ABCDEFG', (18, 30, 14, 14, 14, 14, 16)):
        s.column_dimensions[c].width = w
    heading(s, 1, '종이 서식 비치 점검', 7)
    note(s, 2, '한 시간에 쓰는 장수와 지금 있는 장수를 적으면 모자란 장수를 계산합니다. 준비할 시간은 병원 사정에 맞게 바꾸세요.', 7, 120)
    s.merge_cells('A3:B3')
    put(s, 3, 1, '몇 시간분을 준비할까요?', bold=True, bg=SOFT)
    put(s, 3, 2, bg=SOFT)
    put(s, 3, 3, 8, bold=True, color='0000FF', bg='FFFBE6', h='center')
    s.row_dimensions[3].height = 26
    for c, h in enumerate(['부서', '서식', '한 시간에 쓰는 장수', '필요한 장수', '지금 있는 장수', '모자란 장수', '확인한 날'], 1):
        put(s, 5, c, h, bold=True, color='FFFFFF', bg=PRIMARY, h='center')
    s.row_dimensions[5].height = 34
    names = ['처방 기록지', '투약 기록지', '진단검사 의뢰서', '영상검사 의뢰서', '간호기록지', '새 환자 임시 번호 대장'] + [None] * 12
    for i, name in enumerate(names):
        r = 6 + i
        for c in range(1, 8):
            put(s, r, c, h='left' if c < 3 else 'center')
        s.cell(r, 2).value = name
        s.cell(r, 4).value = f'=IF(C{r}="","",ROUNDUP(C{r}*$C$3,0))'
        s.cell(r, 6).value = f'=IF(OR(C{r}="",E{r}=""),"",MAX(D{r}-E{r},0))'
        s.cell(r, 7).number_format = 'yyyy-mm-dd'
        s.row_dimensions[r].height = 22
    last = 5 + len(names)
    s.conditional_formatting.add(f'F6:F{last}', FormulaRule(formula=['AND(ISNUMBER(F6),F6>0)'], fill=fill('FBE3E3'), font=Font(color='9B1C1C', bold=True)))
    num = DataValidation(type='decimal', operator='greaterThanOrEqual', formula1='0', allow_blank=True, showErrorMessage=True, errorTitle='숫자만 적어 주세요', error='0 이상의 숫자만 적을 수 있습니다.')
    s.add_data_validation(num)
    num.add(f'C6:C{last}')
    num.add(f'E6:E{last}')
    num.add('C3')
    page(s, form)

    w = wb.create_sheet('장애 기록 대장')
    ws_w = (5, 18, 18, 11, 15, 28, 26, 28, 28)
    for c, x in enumerate(ws_w, 1):
        w.column_dimensions[L(c)].width = x
    heading(w, 1, '장애 기록 대장', 9)
    note(w, 2, '시각은 2027-01-05 09:30처럼 적습니다. 걸린 시간과 위쪽 합계는 저절로 계산합니다.', 9, 177)
    n, top = 30, 6
    end = top + n - 1
    for c, (h, f) in enumerate([
        ('장애 횟수', f'=COUNT(D{top}:D{end})'),
        ('걸린 시간 합계(분)', f'=SUM(D{top}:D{end})'),
        ('가장 길었던 장애(분)', f'=IF(COUNT(D{top}:D{end})=0,0,MAX(D{top}:D{end}))'),
        ('예고 없던 장애', f'=COUNTIFS(D{top}:D{end},">=0",E{top}:E{end},"예고 없음")'),
    ]):
        col = (2, 3, 5, 6)[c]
        put(w, 3, col, h, bold=True, bg=SOFT, h='center', size=9)
        put(w, 4, col, f, bold=True, color=PRIMARY, h='center', size=13, fmt='#,##0')
    w.row_dimensions[3].height, w.row_dimensions[4].height = 28, 28
    for c, h in enumerate(['번호', '멈춘 시각', '복구한 시각', '걸린 시간(분)', '구분', '안 된 기능·부서', '원인', '조치', '다시 안 생기게 할 일·담당'], 1):
        put(w, 5, c, h, bold=True, color='FFFFFF', bg=PRIMARY, h='center')
    w.row_dimensions[5].height = 32
    for i in range(n):
        r = top + i
        for c in range(1, 10):
            put(w, r, c, h='center' if c < 6 else 'left')
        w.cell(r, 1).value = i + 1
        w.cell(r, 1).fill = fill(SOFT)
        w.cell(r, 2).number_format = w.cell(r, 3).number_format = 'yyyy-mm-dd hh:mm'
        w.cell(r, 4).value = f'=IF(COUNT(B{r}:C{r})<2,"",IF(C{r}<B{r},"시각 확인",ROUND((C{r}-B{r})*1440,0)))'
        w.cell(r, 4).number_format = '#,##0'
        w.row_dimensions[r].height = 30
    dv = DataValidation(type='list', formula1='"예고 없음,예고한 점검"', allow_blank=True)
    w.add_data_validation(dv)
    dv.add(f'E{top}:E{end}')
    w.freeze_panes = 'C6'
    page(w, form, True, '5:5')


def build_xlsx(form):
    wb = Workbook()
    howto_sheet(wb, form)
    at, rows = {}, {}
    for t in form['tables']:
        new = t['sheet'] not in wb.sheetnames
        ws = wb.create_sheet(t['sheet']) if new else wb[t['sheet']]
        if new:
            for col, (a, b) in zip(t['cols'], spans(t['cols'])):
                ws.column_dimensions[L(a)].width = col['w']
        head, first, last = xl_table(ws, t, 1 if new else rows[t['sheet']] + 2)
        at[t['id']] = (head, first, last)
        rows[t['sheet']] = last
        if new:
            page(ws, form, t.get('landscape', False) or t['id'] == 'review', f'{head}:{head}' if len(t['rows']) > 20 else None)
            if len(t['rows']) > 10:
                ws.freeze_panes = f'A{first}'
    {'ai-review': review_extra, 'handover': handover_extra, 'downtime': downtime_extra}[form['slug']](wb, form, at)
    wb.properties.creator = '병원 AI 연구소'
    wb.properties.title = form['name']
    wb.save(OUT / f'{form["slug"]}.xlsx')


# ── 한글(HWPX) ─────────────────────────────────────────────
NS = ' '.join(f'xmlns:{k}="{v}"' for k, v in {
    'ha': 'http://www.hancom.co.kr/hwpml/2011/app', 'hp': 'http://www.hancom.co.kr/hwpml/2011/paragraph',
    'hs': 'http://www.hancom.co.kr/hwpml/2011/section', 'hc': 'http://www.hancom.co.kr/hwpml/2011/core',
    'hh': 'http://www.hancom.co.kr/hwpml/2011/head', 'hpf': 'http://www.hancom.co.kr/schema/2011/hpf',
    'dc': 'http://purl.org/dc/elements/1.1/', 'opf': 'http://www.idpf.org/2007/opf/',
}.items())
XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
LANGS = ('hangul', 'latin', 'hanja', 'japanese', 'other', 'symbol', 'user')
# 글자 모양: (크기, 굵게, 색)
CHARS = {'body': (1000, 0, INK), 'title': (1700, 1, PRIMARY), 'h2': (1300, 1, PRIMARY), 'head': (950, 1, 'FFFFFF'), 'cell': (950, 0, INK), 'bold': (950, 1, INK), 'small': (850, 0, MUTED), 'warn': (950, 1, '9B1C1C'), 'hint': (800, 0, 'FFFFFF'), 'box': (1400, 0, INK)}
CID = {k: i for i, k in enumerate(CHARS)}
# 문단 모양: (정렬, 줄 간격 %, 위 여백, 아래 여백)
PARAS = {'left': ('LEFT', 150, 0, 0), 'center': ('CENTER', 130, 0, 0), 'cell': ('LEFT', 130, 0, 0), 'h2': ('LEFT', 130, 600, 200), 'gap': ('LEFT', 150, 0, 300)}
PID = {k: i for i, k in enumerate(PARAS)}
MARGIN, PW, PH = 4251, 59528, 84188


def hwpx_header(nsec):
    def bf(i, line, bg=None):
        e = ''.join(f'<hh:{s}Border type="{"SOLID" if line else "NONE"}" width="0.12 mm" color="#{LINE}"/>' for s in ('left', 'right', 'top', 'bottom'))
        b = f'<hc:fillBrush><hc:winBrush faceColor="#{bg}" hatchColor="#000000" alpha="0"/></hc:fillBrush>' if bg else ''
        return f'<hh:borderFill id="{i}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>{e}<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>{b}</hh:borderFill>'

    every = lambda tag, v: f'<hh:{tag} ' + ' '.join(f'{x}="{v}"' for x in LANGS) + '/>'
    fonts = ''.join(f'<hh:fontface lang="{x.upper()}" fontCnt="1"><hh:font id="0" face="{FONT}" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" weight="6" proportion="0" contrast="0" strokeVariation="1" armStyle="1" letterform="1" midline="1" xHeight="1"/></hh:font></hh:fontface>' for x in LANGS)
    chars = ''.join(
        f'<hh:charPr id="{CID[k]}" height="{h}" textColor="#{c}" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="1">'
        + every('fontRef', 0) + every('ratio', 100) + every('spacing', 0) + every('relSz', 100) + every('offset', 0) + ('<hh:bold/>' if b else '')
        + '<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE" color="#C0C0C0" offsetX="10" offsetY="10"/></hh:charPr>'
        for k, (h, b, c) in CHARS.items())
    paras = ''.join(
        f'<hh:paraPr id="{PID[k]}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="{al}" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="BREAK_WORD" widowOrphan="0" keepWithNext="{1 if k == "h2" else 0}" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/>'
        f'<hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="{up}" unit="HWPUNIT"/><hc:next value="{dn}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="{ls}" unit="HWPUNIT"/><hh:border borderFillIDRef="1" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>'
        for k, (al, ls, up, dn) in PARAS.items())
    return (f'{XML}<hh:head {NS} version="1.5" secCnt="{nsec}"><hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/><hh:refList>'
            f'<hh:fontfaces itemCnt="7">{fonts}</hh:fontfaces><hh:borderFills itemCnt="4">{bf(1, 0)}{bf(2, 1)}{bf(3, 1, PRIMARY)}{bf(4, 1, SOFT)}</hh:borderFills>'
            f'<hh:charProperties itemCnt="{len(CHARS)}">{chars}</hh:charProperties><hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties>'
            f'<hh:paraProperties itemCnt="{len(PARAS)}">{paras}</hh:paraProperties>'
            '<hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles>'
            '</hh:refList><hh:compatibleDocument targetProgram="HWP201X"><hh:layoutCompatibility/></hh:compatibleDocument><hh:docOption><hh:linkinfo path="" pageInherit="0" footnoteInherit="0"/></hh:docOption></hh:head>')


def para(text, char='body', shape='left', brk=0, inner=''):
    run = f'<hp:run charPrIDRef="{CID[char]}">{inner}<hp:t>{escape(text)}</hp:t></hp:run>'
    return f'<hp:p id="0" paraPrIDRef="{PID[shape]}" styleIDRef="0" pageBreak="{brk}" columnBreak="0" merged="0">{run}</hp:p>'


def sublist(body, v='CENTER', w=0, h=0):
    return f'<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="{v}" linkListIDRef="0" linkListNextIDRef="0" textWidth="{w}" textHeight="{h}" hasTextRef="0" hasNumRef="0">{body}</hp:subList>'


_id = 1000


def hwp_table(cols, rows, full, row_h=1700, head_hint=False):
    """머리글이 있는 표. 묶음(group) 칸은 같은 값끼리 세로로 합친다."""
    global _id
    _id += 1
    total = sum(c['w'] for c in cols)
    ws = [int(full * c['w'] / total) for c in cols]
    ws[-1] += full - sum(ws)

    def tc(r, c, body, bf, h, rs=1, head=0):
        return (f'<hp:tc name="" header="{head}" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="{bf}">{sublist(body)}<hp:cellAddr colAddr="{c}" rowAddr="{r}"/>'
                f'<hp:cellSpan colSpan="1" rowSpan="{rs}"/><hp:cellSz width="{ws[c]}" height="{h * rs}"/><hp:cellMargin left="400" right="400" top="200" bottom="200"/></hp:tc>')

    trs, r0 = [], 0
    if any(c['h'] for c in cols):
        hh = 2600 if head_hint else 1800
        trs.append('<hp:tr>' + ''.join(tc(0, i, para(c['h'], 'head', 'center') + (para(c['hint'], 'hint', 'center') if c.get('hint') else ''), 3, hh, head=1) for i, c in enumerate(cols)) + '</hp:tr>')
        r0 = 1
    for ri, vals in enumerate(rows):
        out = ''
        for ci, (c, v) in enumerate(zip(cols, vals)):
            rs = 1
            if c['k'] == 'group':
                if ri and rows[ri - 1][ci] == v:
                    continue
                while ri + rs < len(rows) and rows[ri + rs][ci] == v:
                    rs += 1
            strong = c['k'] == 'group' or (c['k'] == 'text' and ci == 0)
            body = para(v, 'box' if c['k'] == 'check' else 'bold' if strong else 'cell', 'center' if c['k'] in ('no', 'group', 'check') else 'cell')
            out += tc(ri + r0, ci, body, 4 if c['k'] in ('no', 'group') or strong else 2, row_h, rs)
        trs.append(f'<hp:tr>{out}</hp:tr>')
    n = len(rows) + r0
    tbl = (f'<hp:tbl id="{_id}" zOrder="{_id}" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="TABLE" repeatHeader="1" rowCnt="{n}" colCnt="{len(cols)}" cellSpacing="0" borderFillIDRef="2" noAdjust="0">'
           f'<hp:sz width="{full}" widthRelTo="ABSOLUTE" height="{row_h * n}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="0" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>'
           f'<hp:outMargin left="0" right="0" top="100" bottom="300"/><hp:inMargin left="400" right="400" top="200" bottom="200"/>{"".join(trs)}</hp:tbl>')
    return f'<hp:p id="0" paraPrIDRef="{PID["left"]}" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0">{tbl}<hp:t/></hp:run></hp:p>'


def sec_props(landscape, form):
    bf = ''.join(f'<hp:pageBorderFill type="{t}" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill>' for t in ('BOTH', 'EVEN', 'ODD'))
    fn = lambda tag, place: f'<hp:{tag}><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="-1" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="283" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="{place}" beneathText="0"/></hp:{tag}>'
    foot = para(f'병원 AI 연구소 · {SITE}{form["slug"]}/ · {DISCLAIMER}', 'small', 'left')
    w = (PH if landscape else PW) - 2 * MARGIN
    return (f'<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="HWPUNIT" outlineShapeIDRef="0" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0">'
            '<hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0"/><hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/><hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/><hp:lineNumberShape restartType="0" countBy="0" distance="0" startNumber="0"/>'
            f'<hp:pagePr landscape="{"NARROWLY" if landscape else "WIDELY"}" width="{PW}" height="{PH}" gutterType="LEFT_ONLY"><hp:margin header="0" footer="2834" gutter="0" left="{MARGIN}" right="{MARGIN}" top="{MARGIN}" bottom="2834"/></hp:pagePr>'
            f'{fn("footNotePr", "EACH_COLUMN")}{fn("endNotePr", "END_OF_DOCUMENT")}{bf}</hp:secPr><hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="0"/></hp:ctrl>'
            f'<hp:ctrl><hp:footer id="1" applyPageType="BOTH">{sublist(foot, "TOP", w, 2834)}</hp:footer></hp:ctrl>')


def build_hwpx(form):
    # 세로·가로가 바뀔 때마다 구역을 나눈다.
    secs = []
    for t in form['tables']:
        # 같은 시트에 이어지는 표(공식 신고처 등)는 앞 표와 같은 방향·같은 쪽에 둔다.
        same = secs and secs[-1][1][-1]['sheet'] == t['sheet']
        land = secs[-1][0] if same else t.get('landscape', False)
        if secs and secs[-1][0] == land:
            secs[-1][1].append(t)
        else:
            secs.append((land, [t]))
    parts = []
    for si, (land, tables) in enumerate(secs):
        full = (PH if land else PW) - 2 * MARGIN
        body, prev = [], None
        for ti, t in enumerate(tables):
            first = si == 0 and ti == 0
            if first:
                body.append(para(form['name'], 'title', 'gap'))
                if form.get('warning'):
                    body.append(para('주의: ' + form['warning'], 'warn', 'gap'))
            newpage = 1 if ti and prev != t['sheet'] else 0
            prev = t['sheet']
            if ti and not newpage:
                body.append(para('', 'small', 'gap'))
            body.append(para(t['title'], 'h2', 'h2', newpage))
            # 빈 줄만 있는 기록지는 안내 줄이 곧 이름·날짜를 적는 칸이라 진하게 둔다.
            body.append(para(t['note'], 'cell' if t.get('blank') else 'small', 'gap'))
            cols = t['cols']
            hint = any(c.get('hint') for c in cols)
            rows = cells(t)
            base = {'sbar': 5000, 'nursing': 2700, 'compare': 2500, 'memo': 3000, 'contacts': 2200}.get(t['id'], 1700)
            body.append(hwp_table(cols, rows, full, base, hint))
        if si == len(secs) - 1 and form.get('conclusion'):
            body.append(para('검토 결론', 'h2', 'h2', 1))
            body.append(hwp_table([{'h': '', 'w': 30, 'k': 'text'}, {'h': '', 'w': 70, 'k': 'fill'}], [[c, ''] for c in form['conclusion']], full, 3600))
        x = ''.join(body)
        # 구역 설정은 첫 문단의 첫 글자 앞에 들어간다.
        i = x.index('<hp:t')
        parts.append(f'{XML}<hs:sec {NS}>{x[:i]}{sec_props(land, form)}{x[i:]}</hs:sec>')

    items = ''.join(f'<opf:item id="section{i}" href="Contents/section{i}.xml" media-type="application/xml"/>' for i in range(len(parts)))
    refs = ''.join(f'<opf:itemref idref="section{i}" linear="yes"/>' for i in range(len(parts)))
    files = {
        'version.xml': f'{XML}<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR" major="5" minor="1" micro="1" buildNumber="0" os="1" xmlVersion="1.5" application="Hancom Office Hangul" appVersion="12, 0, 0, 0"/>',
        'Contents/header.xml': hwpx_header(len(parts)),
        **{f'Contents/section{i}.xml': p for i, p in enumerate(parts)},
        'Preview/PrvText.txt': '\r\n'.join([form['name'], form['lead'], *[t['title'] for t in form['tables']]]),
        'settings.xml': f'{XML}<ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app"><ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/></ha:HWPApplicationSetting>',
        'Contents/content.hpf': f'{XML}<opf:package {NS} version="" unique-identifier="" id=""><opf:metadata><opf:title>{escape(form["name"])}</opf:title><opf:language>ko</opf:language><opf:meta name="creator" content="text">병원 AI 연구소</opf:meta></opf:metadata><opf:manifest><opf:item id="header" href="Contents/header.xml" media-type="application/xml"/>{items}<opf:item id="settings" href="settings.xml" media-type="application/xml"/></opf:manifest><opf:spine><opf:itemref idref="header" linear="yes"/>{refs}</opf:spine></opf:package>',
        'META-INF/container.xml': f'{XML}<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/><ocf:rootfile full-path="Preview/PrvText.txt" media-type="text/plain"/></ocf:rootfiles></ocf:container>',
        'META-INF/manifest.xml': f'{XML}<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>',
    }
    when = tuple(int(x) for x in data['checked'].split('-')) + (0, 0, 0)
    with zipfile.ZipFile(OUT / f'{form["slug"]}.hwpx', 'w') as z:
        z.writestr(zipfile.ZipInfo('mimetype', when), 'application/hwp+zip', zipfile.ZIP_STORED)
        for name, text in files.items():
            z.writestr(zipfile.ZipInfo(name, when), text.encode('utf-8'), zipfile.ZIP_DEFLATED)


for form in data['forms']:
    build_xlsx(form)
    build_hwpx(form)
built = {'source': hashlib.sha256(raw).hexdigest(), 'files': {p.name: p.stat().st_size for p in sorted(OUT.glob('*.*')) if p.suffix in ('.xlsx', '.hwpx')}}
(ROOT / 'src/data/forms-built.json').write_text(json.dumps(built, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
print(json.dumps(built['files'], ensure_ascii=False))
