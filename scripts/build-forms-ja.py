# 일본어판 내려받는 서식(/ja/forms/)의 엑셀 파일을 만든다 (2026-12-27 신설)
#
#   python scripts/build-forms-ja.py
#
# 글·기준의 출처는 src/data/forms-ja.json 이다(화면도 같은 파일을 읽는다). 고치면 이 스크립트를 다시 돌린다.
# 안 돌리면 빌드가 멈춘다. 판정 수식의 숫자(800·1000 등)는 이 파일에 있으므로 criteria 문장과 함께 고친다.
import hashlib
import json
from datetime import date
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src/data/forms-ja.json'
OUT = ROOT / 'public/ja/forms'
SITE = 'https://hospital-ai-lab.com/ja/forms/'
raw = SRC.read_bytes().replace(b'\r\n', b'\n')
data = json.loads(raw)
OUT.mkdir(parents=True, exist_ok=True)

FONT = 'メイリオ'
INK, PRIMARY, SOFT, LINE, MUTED, INPUT = '122238', '0B5394', 'EDF3FA', 'B9CFE4', '5B6675', 'FFF8DC'
thin = Side(style='thin', color=LINE)
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)


def fill(c):
    return PatternFill('solid', start_color=c, end_color=c)


def put(ws, r, c, v=None, *, size=10, bold=False, color=INK, bg=None, box=True, h='left'):
    cell = ws.cell(r, c, v)
    cell.font = Font(name=FONT, size=size, bold=bold, color=color)
    cell.alignment = Alignment(horizontal=h, vertical='center', wrap_text=True)
    if bg:
        cell.fill = fill(bg)
    if box:
        cell.border = BOX
    return cell


def text(ws, r, v, ncol, height=20, **kw):
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=ncol)
    put(ws, r, 1, v, box=False, **kw)
    ws.row_dimensions[r].height = height


def head(ws, r, names):
    for c, n in enumerate(names, 1):
        put(ws, r, c, n, bold=True, color='FFFFFF', bg=PRIMARY, h='center')
    ws.row_dimensions[r].height = 24


def widths(ws, values):
    for c, w in enumerate(values):
        ws.column_dimensions['ABCDEFGHIJ'[c]].width = w


def choose(ws, ref, options):
    dv = DataValidation(type='list', formula1=f'"{",".join(options)}"', allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(ref)


def number(ws, ref):
    dv = DataValidation(type='whole', operator='greaterThanOrEqual', formula1='0', allow_blank=True, showErrorMessage=True, errorTitle='数字を入力してください', error='0以上の整数だけを入力できます。')
    ws.add_data_validation(dv)
    dv.add(ref)


def page(ws, form, landscape=False, repeat=None):
    ws.page_setup.orientation = 'landscape' if landscape else 'portrait'
    ws.page_setup.paperSize = 9
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    m = ws.page_margins
    m.left = m.right = 0.45
    m.top, m.bottom, m.header, m.footer = 0.5, 0.6, 0.25, 0.3
    ws.print_options.horizontalCentered = True
    ws.oddFooter.left.text = f'病院AI研究所 · {SITE}{form["slug"]}/'
    ws.oddFooter.left.size = 8
    ws.oddFooter.right.text = '&P / &N'
    ws.oddFooter.right.size = 8
    ws.sheet_view.showGridLines = False
    if repeat:
        ws.print_title_rows = repeat


def title(ws, form, ncol):
    """제목 두 줄. 기한이 있으면 남은 날수를 보여 준다."""
    text(ws, 1, form['name'], ncol, 32, size=16, bold=True, color=PRIMARY)
    text(ws, 2, form['deadlineLabel'], ncol, 22, size=11, bold=True, color='9B1C1C')
    if form['deadline']:
        d = date.fromisoformat(form['deadline'])
        label = form['deadlineLabel'].replace('"', '')
        ws['A2'] = f'=IF(TODAY()<=DATE({d.year},{d.month},{d.day}),"{label}（あと"&(DATE({d.year},{d.month},{d.day})-TODAY())&"日）","{label}（期限を過ぎています）")'


def guide(wb, form):
    ws = wb.active
    ws.title = '使い方'
    widths(ws, [96])
    r = 1
    text(ws, r, form['name'], 1, 32, size=16, bold=True, color=PRIMARY)

    def line(v, height=20, **kw):
        nonlocal r
        r += 1
        text(ws, r, v, 1, height, **kw)
        return ws.cell(r, 1)

    line(form['lead'], 36)
    line('使う順番', size=12, bold=True, color=PRIMARY)
    for i, s in enumerate(form['howto'], 1):
        line(f'{i}. {s}', 36)
    line('注意：' + form['warning'], 52, bold=True, color='9B1C1C')
    line('根拠と限界', size=12, bold=True, color=PRIMARY)
    line(form['basis'], 52)
    for s in form['sources']:
        c = line('・' + s['label'], 34)
        c.hyperlink = s['url']
        c.font = Font(name=FONT, size=10, color=PRIMARY, underline='single')
    line(data['disclaimer'], 36)
    line(f'内容の確認日 {data["checked"]} ・ 最新のファイル：{SITE}{form["slug"]}/', 36, size=9, color=MUTED)
    page(ws, form)


def task_sheet(wb, form, name):
    ws = wb.create_sheet(name)
    widths(ws, [18, 62, 16, 16, 8])
    title(ws, form, 5)
    head(ws, 4, ['時期・区分', 'すること', '担当者', '院内の期限', '済'])
    for i, (when, what) in enumerate(form['tasks']):
        r = 5 + i
        put(ws, r, 1, when, bg=SOFT, bold=True)
        put(ws, r, 2, what)
        for c in (3, 4):
            put(ws, r, c, bg=INPUT)
        put(ws, r, 5, bg=INPUT, h='center')
        ws.row_dimensions[r].height = 36
    last = 4 + len(form['tasks'])
    choose(ws, f'E5:E{last}', ['済'])
    put(ws, last + 2, 1, '残りの項目', bold=True, bg=SOFT)
    put(ws, last + 2, 2, f'={len(form["tasks"])}-COUNTIF(E5:E{last},"済")', bold=True, color=PRIMARY)
    page(ws, form, True, '4:4')
    return ws


def icu(wb, form):
    ws = wb.create_sheet('判定')
    widths(ws, [52, 18, 30])
    title(ws, form, 3)
    text(ws, 3, '色の付いた欄に、直近1年間の件数を入力してください。', 3, size=9, color=MUTED)

    inputs = [
        (5, '施設基準の別表第六の二の二に掲げる地域の病院ですか', 'いいえ'),
        (6, '小児・新生児等の届出病床が、許可病床の5割以上ですか', 'いいえ'),
        (7, '救急車・救急ヘリによる搬送件数（年間）', None),
        (8, '全身麻酔による手術件数（年間）', None),
        (9, 'ICUに新たに入室した患者数（15歳以上）', None),
        (10, 'うち入室日のSOFAスコア5以上', None),
        (11, 'うち入室日のSOFAスコア3以上', None),
        (12, '超急性期脳卒中加算の算定回数（年間）', None),
        (13, '経皮的脳血栓回収術の算定回数（年間）', None),
    ]
    head(ws, 4, ['入力する項目', '入力', ''])
    ws.merge_cells('B4:C4')
    for r, label, default in inputs:
        put(ws, r, 1, label)
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=3)
        put(ws, r, 2, default, bg=INPUT, h='center')
        put(ws, r, 3)
        ws.row_dimensions[r].height = 24
    choose(ws, 'B5:B6', ['はい', 'いいえ'])
    number(ws, 'B7:B13')

    def ratio(cell):
        return f'=IF(OR($B$9="",{cell}=""),"未入力",IF($B$9=0,"未入力",IF({cell}>$B$9,"人数を確認",IF({cell}/$B$9>=0.2,"満たす","下回る"))))'

    def volume(a, b, c):
        """a·b·c = (일반 지역, 별표 지역) 기준 건수: 반송, 전신마취, 소아병원 전신마취."""
        def t(v):
            return f'IF($B$5="はい",{v[1]},{v[0]})'
        met = f'OR(AND(ISNUMBER($B$7),N($B$7)>={t(a)}),AND(ISNUMBER($B$8),N($B$8)>={t(b)}),AND($B$6="はい",ISNUMBER($B$8),N($B$8)>={t(c)}))'
        return f'=IF({met},"満たす",IF(COUNT($B$7:$B$8)<2,"未入力あり","下回る"))'

    head(ws, 15, ['判定する項目', '結果', '使った数字'])
    rows = [
        ('ICU管理料1：SOFA5以上の割合（2割以上）', ratio('$B$10'), '=IF(AND(N($B$9)>0,ISNUMBER($B$10)),TEXT($B$10/$B$9,"0.0%"),"")'),
        ('ICU管理料2：SOFA3以上の割合（2割以上）', ratio('$B$11'), '=IF(AND(N($B$9)>0,ISNUMBER($B$11)),TEXT($B$11/$B$9,"0.0%"),"")'),
        ('ICU管理料1〜3：年間実績', volume((1000, 800), (1000, 800), (500, 400)),
         '="搬送"&IF($B$5="はい",800,1000)&"／全麻"&IF($B$5="はい",800,1000)&IF($B$6="はい","（小児等は"&IF($B$5="はい",400,500)&"）","")'),
        ('HCU管理料1・2：年間実績', volume((1000, 800), (500, 400), (250, 200)),
         '="搬送"&IF($B$5="はい",800,1000)&"／全麻"&IF($B$5="はい",400,500)&IF($B$6="はい","（小児等は"&IF($B$5="はい",200,250)&"）","")'),
        ('SCU管理料：算定回数の合計（20回以上）', '=IF(N($B$12)+N($B$13)>=20,"満たす",IF(COUNT($B$12:$B$13)<2,"未入力あり","下回る"))', '=IF(COUNT($B$12:$B$13)=0,"",N($B$12)+N($B$13)&"回")'),
    ]
    for i, (label, formula, used) in enumerate(rows):
        r = 16 + i
        put(ws, r, 1, label, bg=SOFT, bold=True)
        put(ws, r, 2, formula, bold=True, h='center')
        put(ws, r, 3, used, size=9, color=MUTED)
        ws.row_dimensions[r].height = 30
    ws.conditional_formatting.add('B16:B20', CellIsRule(operator='equal', formula=['"満たす"'], fill=fill('E3F4E8'), font=Font(color='1B6B3A', bold=True)))
    ws.conditional_formatting.add('B16:B20', CellIsRule(operator='equal', formula=['"下回る"'], fill=fill('FBE3E3'), font=Font(color='9B1C1C', bold=True)))
    text(ws, 22, form['warning'], 3, 66, color='9B1C1C', bold=True)
    text(ws, 23, 'HCUは、この実績に加えて、改定後の重症度、医療・看護必要度の基準も満たす必要があります。', 3, 36)
    page(ws, form)
    task_sheet(wb, form, '届出チェック')


def todokede(wb, form, n=200):
    ws = wb.create_sheet('名簿')
    widths(ws, [6, 16, 18, 14, 22, 22, 12, 12, 14, 24])
    title(ws, form, 10)
    text(ws, 3, '「送信」は、事務がExcelで代理登録した人だけに使います。', 10, size=9, color=MUTED)
    head(ws, 4, ['番号', '部署', '氏名', '職種', '12月31日の状況', '出し方', '入力・提出', '送信', '状態', '備考'])
    for i in range(n):
        r = 5 + i
        put(ws, r, 1, i + 1, bg=SOFT, h='center')
        for c in range(2, 11):
            put(ws, r, c, bg=None if c == 9 else INPUT, h='center' if c in (7, 8, 9) else 'left')
        ws.cell(r, 9).value = (f'=IF(C{r}="","",IF(F{r}="","出し方未定",IF(F{r}="事務が代理登録",IF(G{r}<>"済","未登録",IF(H{r}="済","完了","未送信")),'
                               f'IF(G{r}="済","完了",IF(F{r}="紙で提出","未提出","未入力")))))')
        ws.row_dimensions[r].height = 20
    end = 4 + n
    jobs = ['医師', '歯科医師', '薬剤師', '保健師', '助産師', '看護師', '准看護師', '歯科衛生士', '歯科技工士']
    methods = ['本人がオンライン入力', '事務が代理登録', '紙で提出']
    choose(ws, f'D5:D{end}', jobs)
    choose(ws, f'E5:E{end}', ['勤務中（常勤）', '勤務中（非常勤）', '産休・育休中', '休職中', '年末で退職'])
    choose(ws, f'F5:F{end}', methods)
    choose(ws, f'G5:H{end}', ['済'])
    ws.conditional_formatting.add(f'I5:I{end}', CellIsRule(operator='equal', formula=['"完了"'], fill=fill('E3F4E8'), font=Font(color='1B6B3A', bold=True)))
    for word in ('未送信', '未登録', '未提出', '未入力', '出し方未定'):
        ws.conditional_formatting.add(f'I5:I{end}', CellIsRule(operator='equal', formula=[f'"{word}"'], fill=fill('FFF4D6'), font=Font(color='7A5200', bold=True)))
    ws.freeze_panes = 'D5'
    page(ws, form, True, '4:4')

    s = wb.create_sheet('集計')
    widths(s, [22, 14, 14, 14])
    title(s, form, 4)
    head(s, 4, ['状態', '人数'])
    for i, word in enumerate(['完了', '未入力', '未登録', '未送信', '未提出', '出し方未定']):
        put(s, 5 + i, 1, word, bg=SOFT, bold=True)
        put(s, 5 + i, 2, f"=COUNTIF('名簿'!$I$5:$I${end},A{5 + i})", h='center')
    put(s, 11, 1, '合計', bg=SOFT, bold=True)
    put(s, 11, 2, '=SUM(B5:B10)', h='center', bold=True)
    head(s, 13, ['職種', '人数', '完了', '残り'])
    for i, job in enumerate(jobs):
        r = 14 + i
        put(s, r, 1, job, bg=SOFT, bold=True)
        put(s, r, 2, f"=COUNTIFS('名簿'!$D$5:$D${end},A{r},'名簿'!$C$5:$C${end},\"?*\")", h='center')
        put(s, r, 3, f"=COUNTIFS('名簿'!$D$5:$D${end},A{r},'名簿'!$I$5:$I${end},\"完了\")", h='center')
        put(s, r, 4, f'=B{r}-C{r}', h='center')
    page(s, form)


def gmis(wb, form):
    task_sheet(wb, form, '準備チェック')
    ws = wb.create_sheet('締切の例')
    widths(ws, [20, 22, 60])
    title(ws, form, 3)
    text(ws, 3, f'各都県の案内で確かめた2027年の例です（確認日 {data["checked"]}）。', 3, size=9, color=MUTED)
    head(ws, 4, ['都県', '報告', '期間・期限'])
    for i, row in enumerate(form['deadlines']):
        for c, v in enumerate(row, 1):
            put(ws, 5 + i, c, v)
        ws.row_dimensions[5 + i].height = 30
    r = 6 + len(form['deadlines'])
    text(ws, r, '自院の都道府県の締切（記入欄）', 3, 24, bold=True, color=PRIMARY)
    head(ws, r + 1, ['都道府県', '報告', '期間・期限'])
    for i, kind in enumerate(['医療機能情報', 'かかりつけ医機能']):
        for c, v in enumerate([None, kind, None], 1):
            put(ws, r + 2 + i, c, v, bg=INPUT if c != 2 else SOFT)
        ws.row_dimensions[r + 2 + i].height = 30
    page(ws, form, True)


BUILD = {'icu-hcu-kijun-check': icu, 'iryo-jujisha-todokede-list': todokede, 'gmis-teiki-houkoku-check': gmis}
for form in data['forms']:
    wb = Workbook()
    guide(wb, form)
    BUILD[form['slug']](wb, form)
    wb.active = 1
    wb.properties.creator = '病院AI研究所'
    wb.properties.title = form['name']
    wb.save(OUT / f'{form["slug"]}.xlsx')

built = {'source': hashlib.sha256(raw).hexdigest(), 'files': {p.name: p.stat().st_size for p in sorted(OUT.glob('*.xlsx'))}}
(ROOT / 'src/data/forms-ja-built.json').write_text(json.dumps(built, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
print(json.dumps(built['files'], ensure_ascii=False))
