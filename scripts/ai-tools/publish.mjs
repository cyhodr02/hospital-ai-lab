// 수집 결과(scripts/ai-tools/data.js·readme.js)를 다듬어 public/ai-tools/ 에 씁니다.
//  · 키처럼 보이는 문자열 삭제 (남의 README에 적힌 키를 우리 사이트가 다시 퍼뜨리지 않게)
//  · '공식 사이트' 링크는 http(s)만 허용
//  · '보안·레드팀' 분류 제외 (오너 결정 2026-12-17)
//  · 수집이 반쯤 실패한 자료는 올리지 않고 실패로 끝냄
// 사용법: node scripts/ai-tools/publish.mjs [원본 폴더]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = process.argv[2] || here;
const out = join(here, '..', '..', 'public', 'ai-tools');
const KEY = /(sk-[A-Za-z0-9_-]{16,}|sk_live_[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|hf_[A-Za-z0-9]{20,}|gsk_[A-Za-z0-9]{20,}|AIza[\w-]{30,}|AKIA[0-9A-Z]{16}|xox[abp]-[\w-]{10,})/gi;
const load = (file, name) => {
  const s = readFileSync(join(src, file), 'utf8');
  return JSON.parse(s.slice(s.indexOf('{', s.indexOf(`window.${name}`)), s.lastIndexOf('}') + 1));
};
const safeUrl = (h) => {
  h = String(h || '').trim();
  if (/^https?:\/\/\S+$/i.test(h)) return h;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(h)) return `https://${h}`;
  return '';
};

const D = load('data.js', 'PORTAL_DATA');
const R = load('readme.js', 'PORTAL_README');
const removed = new Set();
D.items = D.items.filter((i) => !(i.goals || []).includes('security') || !removed.add(i.id));
D.auto = D.auto.filter((a) => !(a[12] || []).includes('security') || !removed.add(a[0]));
delete D.goals.security;
D.items.forEach((i) => { i.homepage = safeUrl(i.homepage); });
D.auto.forEach((a) => { a[10] = safeUrl(a[10]); });
removed.forEach((id) => delete R[id]);

const total = D.items.length + D.auto.length;
const readmes = Object.keys(R).length;
if (D.items.length < 100 || D.auto.length < 3500 || readmes < total * 0.7) {
  throw new Error(`자료가 너무 적어 반영하지 않음: 큐레이션 ${D.items.length}, 자동 ${D.auto.length}, 소개글 ${readmes}`);
}
const js = (name, obj) => `// 자동 생성 파일 — scripts/ai-tools/publish.mjs\nwindow.${name} = ${JSON.stringify(obj).replace(KEY, '[키 삭제]')};\n`;
writeFileSync(join(out, 'data.js'), js('PORTAL_DATA', D));
writeFileSync(join(out, 'readme.js'), js('PORTAL_README', R));
console.log(`반영: 큐레이션 ${D.items.length} + 자동 ${D.auto.length}, 제외 ${removed.size}, 소개글 ${readmes}`);
