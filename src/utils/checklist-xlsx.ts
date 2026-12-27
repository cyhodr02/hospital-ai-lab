// 언어판 점검표를 엑셀로 내려받게 한다 (2026-12-27, 오너 지시: 다른 언어판도 모두).
// 내용은 새로 쓰지 않는다. 화면에 이미 있는 점검표(각 판의 *-checklist.astro 의 groups, content/checklist.json)를
// 빌드할 때 그대로 읽어 파일을 만든다. 그래서 화면을 고치면 파일도 함께 바뀌고, 저장소에 엑셀 파일을 두지 않는다.
// 1월 마감 서식(src/data/deadline-forms.ts)도 같은 장치로 만든다.
// 라이브러리 없이 xlsx(XML을 담은 zip, 압축 없음)를 직접 쓴다. 배포 환경이 Node 20이라 CRC32도 직접 계산한다.

type Lang = 'ja' | 'ru' | 'id' | 'tw' | 'en' | 'in' | 'sg' | 'ph' | 'ae' | 'ie' | 'fr';

interface Ui {
  button: string; hint: string; sheet: string; how: string; steps: string[]; disclaimer: string;
  no: string; section: string; item: string; basis: string; ask: string;
  status: string; owner: string; due: string; memo: string;
  options: [string, string, string]; remaining: string; checked: string; source: string; font: string;
}

const EN: Ui = {
  button: 'Download this checklist (Excel)', hint: 'Free, no sign-up. Add an owner and a due date for each item.',
  sheet: 'Checklist', how: 'How to use',
  steps: ['Choose a status for each item on the Checklist sheet.', 'Enter who is responsible and by when.', 'The number of items still open is counted at the top.'],
  disclaimer: 'General information, not legal or medical advice. Your organisation’s own rules and advisers come first.',
  no: 'No.', section: 'Section', item: 'What to check', basis: 'Basis', ask: 'Question to ask',
  status: 'Status', owner: 'Owner', due: 'Due date', memo: 'Notes',
  options: ['Done', 'In progress', 'Not applicable'], remaining: 'Items still open', checked: 'Content checked', source: 'Latest version and sources', font: 'Calibri',
};

export const UI: Record<Lang, Ui> = {
  en: EN, in: EN, sg: EN, ae: EN, ie: EN,
  ja: {
    button: 'このチェックリストをExcelでダウンロード', hint: '無料・登録不要。項目ごとに担当者と期限を書き込めます。',
    sheet: 'チェックリスト', how: '使い方',
    steps: ['「チェックリスト」シートで項目ごとに状況を選びます。', '担当者と期限を入力します。', '残っている項目の数は上に表示されます。'],
    disclaimer: '一般的な情報であり、法的・医学的な助言ではありません。自院の規程と担当部署の判断が優先します。',
    no: '番号', section: '区分', item: '確認する内容', basis: '根拠', ask: '確かめる問い',
    status: '状況', owner: '担当者', due: '期限', memo: 'メモ',
    options: ['済', '対応中', '対象外'], remaining: '残りの項目', checked: '内容の確認日', source: '最新版と出典', font: 'Meiryo',
  },
  tw: {
    button: '下載這份檢核表（Excel）', hint: '免費、不需註冊。每個項目可填負責人與期限。',
    sheet: '檢核表', how: '使用方式',
    steps: ['在「檢核表」工作表中，為每個項目選擇狀態。', '填入負責人與期限。', '尚未完成的項目數量會顯示在上方。'],
    disclaimer: '本表為一般資訊，不構成法律或醫療建議。請以院內規定與權責單位判斷為準。',
    no: '編號', section: '類別', item: '檢核內容', basis: '依據', ask: '要確認的問題',
    status: '狀態', owner: '負責人', due: '期限', memo: '備註',
    options: ['完成', '處理中', '不適用'], remaining: '尚未完成的項目', checked: '內容確認日', source: '最新版本與出處', font: 'Microsoft JhengHei',
  },
  id: {
    button: 'Unduh daftar periksa ini (Excel)', hint: 'Gratis, tanpa daftar. Isi penanggung jawab dan tenggat tiap butir.',
    sheet: 'Daftar Periksa', how: 'Cara memakai',
    steps: ['Pilih status untuk tiap butir pada lembar Daftar Periksa.', 'Isi penanggung jawab dan tenggatnya.', 'Jumlah butir yang belum selesai dihitung di bagian atas.'],
    disclaimer: 'Informasi umum, bukan nasihat hukum atau medis. Aturan rumah sakit dan unit yang berwenang tetap diutamakan.',
    no: 'No.', section: 'Bagian', item: 'Yang diperiksa', basis: 'Dasar', ask: 'Pertanyaan',
    status: 'Status', owner: 'Penanggung jawab', due: 'Tenggat', memo: 'Catatan',
    options: ['Selesai', 'Sedang diproses', 'Tidak berlaku'], remaining: 'Butir belum selesai', checked: 'Isi diperiksa', source: 'Versi terbaru dan sumber', font: 'Calibri',
  },
  ru: {
    button: 'Скачать этот чек-лист (Excel)', hint: 'Бесплатно и без регистрации. Для каждого пункта можно указать ответственного и срок.',
    sheet: 'Чек-лист', how: 'Как пользоваться',
    steps: ['На листе «Чек-лист» выберите статус каждого пункта.', 'Укажите ответственного и срок.', 'Количество невыполненных пунктов считается вверху.'],
    disclaimer: 'Это общая информация, а не юридическая или медицинская консультация. Приоритет имеют локальные акты и ответственные службы вашей организации.',
    no: '№', section: 'Раздел', item: 'Что проверить', basis: 'Основание', ask: 'Вопрос для проверки',
    status: 'Статус', owner: 'Ответственный', due: 'Срок', memo: 'Примечания',
    options: ['Выполнено', 'В работе', 'Не применимо'], remaining: 'Осталось пунктов', checked: 'Содержание проверено', source: 'Актуальная версия и источники', font: 'Calibri',
  },
  ph: {
    button: 'I-download ang checklist na ito (Excel)', hint: 'Libre at walang rehistro. Ilagay ang responsable at takdang petsa sa bawat aytem.',
    sheet: 'Checklist', how: 'Paano gamitin',
    steps: ['Pumili ng katayuan para sa bawat aytem sa sheet na Checklist.', 'Ilagay kung sino ang responsable at kung kailan dapat matapos.', 'Ang bilang ng hindi pa tapos ay nakikita sa itaas.'],
    disclaimer: 'Pangkalahatang impormasyon ito, hindi payong legal o medikal. Mauuna ang patakaran ng inyong ospital at ang mga responsableng yunit.',
    no: 'Blg.', section: 'Bahagi', item: 'Susuriin', basis: 'Batayan', ask: 'Itatanong',
    status: 'Katayuan', owner: 'Responsable', due: 'Takdang petsa', memo: 'Tala',
    options: ['Tapos', 'Ginagawa', 'Hindi angkop'], remaining: 'Hindi pa tapos', checked: 'Sinuri ang nilalaman', source: 'Pinakabagong bersyon at mga pinagkunan', font: 'Calibri',
  },
  fr: {
    button: 'Télécharger cette liste (Excel)', hint: 'Gratuit, sans inscription. Indiquez un responsable et une échéance pour chaque point.',
    sheet: 'Liste', how: 'Mode d’emploi',
    steps: ['Sur la feuille « Liste », choisissez un statut pour chaque point.', 'Indiquez le responsable et l’échéance.', 'Le nombre de points restants est compté en haut.'],
    disclaimer: 'Information générale, sans valeur de conseil juridique ou médical. Les règles de votre établissement et les services compétents priment.',
    no: 'N°', section: 'Rubrique', item: 'Point à vérifier', basis: 'Fondement', ask: 'Question à poser',
    status: 'Statut', owner: 'Responsable', due: 'Échéance', memo: 'Notes',
    options: ['Fait', 'En cours', 'Sans objet'], remaining: 'Points restants', checked: 'Contenu vérifié le', source: 'Version à jour et sources', font: 'Calibri',
  },
};

import { deadlineForms } from '../data/deadline-forms';

export interface Sheet {
  url?: string; deadline?: string;
  lang: Lang; slug: string; title: string; checked?: string;
  third: 'basis' | 'ask' | null;
  rows: { section: string; item: string; third: string }[];
}

const pages = import.meta.glob('../pages/*/*-checklist.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const adoption = import.meta.glob('../data/*/content/checklist.json', { eager: true, import: 'default' }) as Record<string, any>;

function fromPage(path: string, src: string): Sheet | null {
  const [, lang, slug] = path.match(/pages\/(\w+)\/([\w-]+)\.astro$/)!;
  if (!(lang in UI)) return null;
  const a = src.indexOf('const groups');
  const b = src.indexOf('= [', a);
  const c = src.indexOf('const total', b);
  const title = src.match(/\nconst title = (['"])(.*?)\1;/);
  if (a < 0 || b < 0 || c < 0 || !title) throw new Error(`[checklist-xlsx] ${path}: groups 또는 title 을 읽지 못했습니다.`);
  // 우리 저장소의 소스에 적힌 배열을 그대로 읽는다(빌드 시점 전용).
  const groups = new Function(`return (${src.slice(b + 2, c).trim().replace(/;$/, '')});`)() as { head: string; items: { text: string; basis?: string; ask?: string }[] }[];
  const third = groups.some((g) => g.items.some((i) => i.basis)) ? 'basis' : groups.some((g) => g.items.some((i) => i.ask)) ? 'ask' : null;
  return {
    lang: lang as Lang, slug, title: title[2],
    checked: src.match(/\nconst CHECKED = '([^']+)'/)?.[1],
    third,
    rows: groups.flatMap((g) => g.items.map((i) => ({ section: g.head, item: i.text, third: (third && i[third]) || '' }))),
  };
}

function fromJson(path: string, data: any): Sheet | null {
  const lang = path.match(/data\/(\w+)\/content/)![1];
  if (!(lang in UI)) return null;
  return {
    lang: lang as Lang, slug: 'checklist', title: data.meta.pageTitle, third: null,
    rows: data.sections.flatMap((s: any) => (s.items ?? []).map((i: string) => ({ section: s.heading, item: i, third: '' }))),
  };
}

export const sheets: Sheet[] = [
  ...Object.entries(pages).map(([p, s]) => fromPage(p, s)),
  ...Object.entries(adoption).map(([p, d]) => fromJson(p, d)),
  ...deadlineForms.map((f): Sheet => ({
    lang: f.lang, slug: f.slug, title: f.title, checked: f.checked, third: 'basis', deadline: f.deadline,
    url: `https://hospital-ai-lab.com/${f.lang}/forms/${f.slug}/`,
    rows: f.tasks.map((t) => ({ section: t.when, item: t.what, third: t.basis })),
  })),
].filter((s): s is Sheet => !!s && s.rows.length > 0);

export const fileName = (lang: string, slug: string) => `${lang}-${slug}`;
export const sheetOf = (lang: string, slug: string) => {
  const s = sheets.find((x) => x.lang === lang && x.slug === slug);
  if (!s) throw new Error(`[checklist-xlsx] ${lang}/${slug} 점검표가 없습니다.`);
  return s;
};
const pageUrl = (s: Sheet) => s.url ?? `https://hospital-ai-lab.com/${s.lang}/${s.slug}/`;

// ── xlsx ────────────────────────────────────────────────
const esc = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

// 셀 모양 번호: 0 기본, 1 제목, 2 표 머리, 3 본문, 4 입력 칸, 5 흐린 안내, 6 굵은 값
const styles = (font: string) => {
  const f = (size: number, color: string, bold = false) => `<font>${bold ? '<b/>' : ''}<sz val="${size}"/><color rgb="FF${color}"/><name val="${font}"/></font>`;
  const fl = (c: string) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/></patternFill></fill>`;
  const side = (s: string) => `<${s} style="thin"><color rgb="FFB9CFE4"/></${s}>`;
  const xf = (fontId: number, fillId: number, borderId: number) =>
    `<xf numFmtId="0" fontId="${fontId}" fillId="${fillId}" borderId="${borderId}" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"${fontId === 4 ? ' horizontal="left"' : ''}/></xf>`;
  return `${XML}<styleSheet xmlns="${MAIN}">`
    + `<fonts count="5">${f(10, '122238')}${f(15, '0B5394', true)}${f(10, 'FFFFFF', true)}${f(9, '5B6675')}${f(11, '0B5394', true)}</fonts>`
    + `<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fl('0B5394')}${fl('FFF8DC')}</fills>`
    + `<borders count="2"><border/><border>${side('left')}${side('right')}${side('top')}${side('bottom')}</border></borders>`
    + '<cellStyleXfs count="1"><xf/></cellStyleXfs>'
    + `<cellXfs count="7">${xf(0, 0, 0)}${xf(1, 0, 0)}${xf(2, 2, 1)}${xf(0, 0, 1)}${xf(0, 3, 1)}${xf(3, 0, 0)}${xf(4, 0, 0)}</cellXfs>`
    + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
};

const COLS = 'ABCDEFGH';
type Cell = string | number | { f: string } | null;
const cell = (ref: string, v: Cell, s: number) =>
  v === null || v === '' ? `<c r="${ref}" s="${s}"/>`
    : typeof v === 'number' ? `<c r="${ref}" s="${s}"><v>${v}</v></c>`
      : typeof v === 'object' ? `<c r="${ref}" s="${s}"><f>${esc(v.f)}</f></c>`
        : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;

/** 글자 폭(한자·가나·한글 2, 나머지 1)으로 줄 수를 어림잡는다. */
const lines = (text: string, width: number) => Math.ceil([...text].reduce((n, c) => n + (c.codePointAt(0)! > 0x2e7f ? 2 : 1.05), 0) / (width - 2)) || 1;
const rowXml = (r: number, cells: [Cell, number][], height?: number) =>
  `<row r="${r}"${height ? ` ht="${height}" customHeight="1"` : ''}>${cells.map(([v, s], i) => cell(`${COLS[i]}${r}`, v, s)).join('')}</row>`;
const colsXml = (widths: number[]) => `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`;
const pageXml = (landscape: boolean) =>
  `<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.25" footer="0.3"/><pageSetup paperSize="9" orientation="${landscape ? 'landscape' : 'portrait'}" fitToHeight="0"/>`;
const sheetXml = (body: string) => `${XML}<worksheet xmlns="${MAIN}" xmlns:r="${REL}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>${body}</worksheet>`;

function guideXml(s: Sheet, ui: Ui) {
  const w = 96;
  const list: [string, number][] = [
    [s.title, 1],
    ...(s.deadline ? [[`${s.deadline}`, 6] as [string, number], [deadlineForms.find((f) => f.slug === s.slug)!.warning, 0] as [string, number]] : []),
    ...ui.steps.map((t, i): [string, number] => [`${i + 1}. ${t}`, 0]),
    [ui.disclaimer, 0],
    ...(s.checked ? [[`${ui.checked}: ${s.checked}`, 5] as [string, number]] : []),
    [`${ui.source}: ${pageUrl(s)}`, 5],
  ];
  const rows = list.map(([t, st], i) => rowXml(i + 1, [[t, st]], st === 1 ? 24 * lines(t, 70) + 6 : 15 * lines(t, w) + 6)).join('');
  return sheetXml(`<sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews>${colsXml([w])}<sheetData>${rows}</sheetData>${pageXml(false)}`);
}

function listXml(s: Sheet, ui: Ui) {
  const head = [ui.no, ui.section, ui.item, ...(s.third ? [ui[s.third]] : []), ui.status, ui.owner, ui.due, ui.memo];
  const widths = [6, 20, 62, ...(s.third ? [26] : []), 16, 16, 13, 22];
  const statusCol = COLS[s.third ? 4 : 3];
  const first = 4;
  const last = first + s.rows.length - 1;
  const [done, , na] = ui.options;
  const rows = [
    rowXml(1, [[s.title, 1]], 30),
    rowXml(2, [[ui.remaining, 6], ['', 6], [{ f: `${s.rows.length}-COUNTIF(${statusCol}${first}:${statusCol}${last},"${done}")-COUNTIF(${statusCol}${first}:${statusCol}${last},"${na}")` }, 6], ...(s.deadline ? [['', 0], [s.deadline, 6]] as [Cell, number][] : [])], 20),
    rowXml(3, head.map((h): [Cell, number] => [h, 2]), 26),
    ...s.rows.map((r, i) => {
      const n = Math.max(lines(r.item, 62), lines(r.section, 20), s.third ? lines(r.third, 26) : 1);
      return rowXml(first + i, [
        [i + 1, 3], [r.section, 3], [r.item, 3],
        ...(s.third ? [[r.third, 3] as [Cell, number]] : []),
        ['', 4], ['', 4], ['', 4], ['', 4],
      ], Math.max(24, n * 14 + 8));
    }),
  ].join('');
  return sheetXml(
    `<sheetViews><sheetView workbookViewId="0" showGridLines="0" tabSelected="1"><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    + `${colsXml(widths)}<sheetData>${rows}</sheetData>`
    + `<mergeCells count="${s.deadline ? 3 : 2}"><mergeCell ref="A1:${COLS[head.length - 1]}1"/><mergeCell ref="A2:B2"/>${s.deadline ? `<mergeCell ref="E2:${COLS[head.length - 1]}2"/>` : ''}</mergeCells>`
    + `<dataValidations count="1"><dataValidation type="list" allowBlank="1" sqref="${statusCol}${first}:${statusCol}${last}"><formula1>${esc(`"${ui.options.join(',')}"`)}</formula1></dataValidation></dataValidations>`
    + pageXml(true),
  );
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b: Uint8Array) => {
  let c = 0xffffffff;
  for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

/** 압축하지 않는 zip. 날짜는 고정해 같은 내용이면 같은 파일이 나온다. */
function zip(files: [string, string][]) {
  const u16 = (n: number) => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; };
  const u32 = (n: number) => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; };
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const [name, text] of files) {
    const n = Buffer.from(name);
    const d = Buffer.from(text, 'utf-8');
    const common = [u16(20), u16(0x0800), u16(0), u16(0), u16(0x5821), u32(crc32(d)), u32(d.length), u32(d.length), u16(n.length), u16(0)];
    const l = Buffer.concat([u32(0x04034b50), ...common, n, d]);
    central.push(Buffer.concat([u32(0x02014b50), u16(20), ...common, u16(0), u16(0), u16(0), u32(0), u32(offset), n]));
    local.push(l);
    offset += l.length;
  }
  const dir = Buffer.concat(central);
  return Buffer.concat([...local, dir, u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(dir.length), u32(offset), u16(0)]);
}

export function xlsxOf(s: Sheet) {
  const ui = UI[s.lang];
  const names = [ui.how, ui.sheet];
  const ct = (part: string, type: string) => `<Override PartName="/xl/${part}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${type}+xml"/>`;
  const rel = (id: string, type: string, target: string) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`;
  const rels = (body: string) => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${body}</Relationships>`;
  return zip([
    ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${ct('workbook.xml', 'sheet.main')}${ct('styles.xml', 'styles')}${ct('worksheets/sheet1.xml', 'worksheet')}${ct('worksheets/sheet2.xml', 'worksheet')}</Types>`],
    ['_rels/.rels', rels(rel('rId1', 'officeDocument', 'xl/workbook.xml'))],
    ['xl/workbook.xml', `${XML}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><bookViews><workbookView activeTab="1"/></bookViews><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="1">'${esc(ui.sheet)}'!$3:$3</definedName></definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels', rels(rel('rId1', 'worksheet', 'worksheets/sheet1.xml') + rel('rId2', 'worksheet', 'worksheets/sheet2.xml') + rel('rId3', 'styles', 'styles.xml'))],
    ['xl/styles.xml', styles(ui.font)],
    ['xl/worksheets/sheet1.xml', guideXml(s, ui)],
    ['xl/worksheets/sheet2.xml', listXml(s, ui)],
  ]);
}
