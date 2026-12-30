// 외국어판 메뉴 묶음 (2026-12-18, 오너 지시: 한국어판과 같은 '묶음 + 하위 항목' 형태로).
// 항목의 표시·비표시는 이전처럼 각 판의 nav.json(관리 화면)이 정한다. 여기서는 '어느 묶음에 넣을지'만 정한다.
// 묶음 이름은 각 판 i18n json의 `navGroups`에 있다.
export interface NavItem { href: string; key: string; label: string }
export type NavEntry =
  | { type: 'link'; item: NavItem }
  | { type: 'group'; id: string; label: string; children: NavItem[] };

const TOP_FIRST = ['home', 'about'];
const TOP_LAST = ['proposals'];

// 묶음 순서 = 표시 순서. 안에서의 순서도 이 배열을 따른다.
const GROUPS: [string, string[]][] = [
  ['read', ['blog', 'books', 'series', 'tips', 'research', 'aiDigest']],
  ['news', ['news', 'events', 'videos', 'updates']],
  ['learn', ['guide', 'glossary', 'faq']],
  // 판마다 다른 제도·현장 자료(일본 보조금·마이넘버, 대만 건보카드, 인도네시아 RME 등)는 모두 여기로 모인다.
  ['practice', ['practice', 'patients', 'govSupport', 'subsidies', 'dxRoadmap', 'calendar', 'templates', 'forms',
    'mynumberReception', 'nhiCardReception', 'documentsChecklist', 'dataChecklist', 'rmeChecklist', 'cyberChecklist']],
  ['tools', ['prompts', 'aiTools', 'checklist', 'aiJudge']],
  ['game', ['reversi', 'sudoku']],
];

export function buildNavEntries(items: NavItem[], groupLabels: Record<string, string>): NavEntry[] {
  const byKey = new Map(items.map((i) => [i.key, i]));
  const used = new Set<string>();
  const out: NavEntry[] = [];
  const take = (k: string) => { const i = byKey.get(k); if (i) used.add(k); return i; };
  for (const k of TOP_FIRST) { const i = take(k); if (i) out.push({ type: 'link', item: i }); }
  const groups = GROUPS.map(([id, keys]) => ({ id, keys: [...keys] }));
  // 어느 묶음에도 없는 항목은 잃지 않도록 '실무·제도' 묶음 끝에 붙인다.
  const known = new Set([...TOP_FIRST, ...TOP_LAST, ...GROUPS.flatMap(([, k]) => k)]);
  for (const i of items) if (!known.has(i.key)) groups[3].keys.push(i.key);
  for (const g of groups) {
    const children = g.keys.map(take).filter(Boolean) as NavItem[];
    if (children.length) out.push({ type: 'group', id: g.id, label: groupLabels[g.id] ?? g.id, children });
  }
  for (const k of TOP_LAST) { const i = take(k); if (i) out.push({ type: 'link', item: i }); }
  return out;
}
