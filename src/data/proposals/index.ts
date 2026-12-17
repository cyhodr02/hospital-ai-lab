// 신사업 기획안(번아웃 회복 검진) 다국어판 — 한국어 인포그래픽(public/burnout-recovery-proposal.html)을
// 읽어 그 판 언어로 바꿔 끼운다. 번역 사전은 i18n/*.ts, 한국어 문구 목록은 keys.json.
// 한 키라도 빠지거나 한국어가 남으면 빌드가 멈춘다(번역 누락이 조용히 나가지 않게).
import fs from 'node:fs';
import path from 'node:path';
import keys from './keys.json';
import * as en from './i18n/en';
import * as ja from './i18n/ja';
import * as ru from './i18n/ru';
import * as id from './i18n/id';
import * as tw from './i18n/tw';
import * as fr from './i18n/fr';
import * as ph from './i18n/ph';

export const SITE = 'https://hospital-ai-lab.com';
export const FILE = 'burnout-recovery-proposal.html';
export const LANGS = ['ja', 'ru', 'id', 'tw', 'en', 'in', 'sg', 'ph', 'ae', 'ie', 'fr'] as const;
export type Lang = (typeof LANGS)[number];

/** hreflang 코드(BaseLayout과 같은 값) */
export const HREFLANG: Record<'ko' | Lang, string> = {
  ko: 'ko', ja: 'ja', ru: 'ru', id: 'id', tw: 'zh-TW', en: 'en', in: 'en-IN', sg: 'en-SG', ph: 'fil-PH', ae: 'en-AE', ie: 'en-IE', fr: 'fr-FR',
};
const OG: Partial<Record<Lang, string>> = { en: 'en_US', in: 'en_IN', sg: 'en_SG', ae: 'en_AE', ie: 'en_IE' };
const PACK: Record<Lang, { dict: Record<string, string>; meta: any }> = {
  ja, ru, id, tw, fr, ph, en, in: en, sg: en, ae: en, ie: en,
} as any;

export const proposalPath = (l: 'ko' | Lang) => (l === 'ko' ? `/${FILE}` : `/${l}/${FILE}`);
export const hreflangBlock = (self: 'ko' | Lang) =>
  ['ko', ...LANGS]
    .map((l) => `<link rel="alternate" hreflang="${HREFLANG[l as 'ko' | Lang]}" href="${SITE}${proposalPath(l as 'ko' | Lang)}">`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE}${proposalPath('ko')}">`)
    .join('\n');

const koHtml = () =>
  fs.readFileSync(path.join(process.cwd(), 'public', FILE), 'utf8').replace(/\r\n/g, '\n');

export function renderProposal(lang: Lang): string {
  const { dict, meta } = PACK[lang];
  let html = koHtml();
  const code = HREFLANG[lang];
  const self = `${SITE}${proposalPath(lang)}`;
  const must = (cond: boolean, what: string) => {
    if (!cond) throw new Error(`기획안 번역 실패(${lang}): ${what}`);
  };

  // 1) 조회수 표시 스크립트(어순이 언어마다 달라 문구를 통째로 바꾼다)
  const swap = (from: string, to: string) => {
    must(html.includes(from), `자리 없음 ${from}`);
    html = html.split(from).join(to);
  };
  const viewLine = (needle: string, pre: string, post: string) => {
    let hit = false;
    html = html
      .split('\n')
      .map((ln) => {
        if (!ln.includes(needle)) return ln;
        hit = true;
        return ln
          .replace(/'(?:사이트 누적 )?조회 '\+/, `${JSON.stringify(pre)}+`)
          .replace("+'회';", `+${JSON.stringify(post)};`)
          .replace("toLocaleString('ko-KR')", `toLocaleString('${meta.numLocale}')`);
      })
      .join('\n');
    must(hit, `조회수 줄 없음 ${needle}`);
  };
  viewLine("getElementById('total-views')", meta.totalPre, meta.totalPost);
  viewLine("getElementById('views')", meta.viewsPre, meta.viewsPost);

  // 2) 문구 치환(긴 것부터 — 짧은 문구가 긴 문구 안을 먼저 갉아먹지 않게)
  const items = (keys as string[])
    .map((ko, i) => ({ ko, id: 'p' + String(i).padStart(3, '0') }))
    .filter((x) => x.id in dict || !['p269', 'p270', 'p271'].includes(x.id));
  for (const x of items) must(x.id in dict, `번역 누락 ${x.id} «${x.ko}»`);
  const usDate = ['in', 'sg', 'ae', 'ie'].includes(lang);
  items
    .sort((a, b) => b.ko.length - a.ko.length)
    .forEach((x) => {
      let t = dict[x.id];
      if (usDate) t = t.replace('December 16, 2026', '16 December 2026');
      if (/["']/.test(t)) throw new Error(`곧은 따옴표 금지: ${lang} ${x.id}`);
      html = html.split(x.ko).join(t);
    });
  if (lang === 'fr') html = html.replace(/« /g, '« ').replace(/ »/g, ' »');
  must(!/[가-힣]/.test(html), `한국어가 남음: ${(html.match(/.{0,30}[가-힣]+.{0,30}/) || [''])[0]}`);

  // 3) 주소·언어·메타
  swap('<html lang="ko">', `<html lang="${code}">`);
  swap(`<link rel="canonical" href="${SITE}/${FILE}">`, `<link rel="canonical" href="${self}">\n${hreflangBlock(lang)}`);
  swap(`<meta property="og:url" content="${SITE}/${FILE}">`, `<meta property="og:url" content="${self}">`);
  swap('<meta property="og:locale" content="ko_KR">', `<meta property="og:locale" content="${OG[lang] ?? meta.ogLocale}">`);
  swap('"inLanguage": "ko"', `"inLanguage": "${code}"`);
  swap(`"item":"${SITE}/"`, `"item":"${SITE}/${lang}/"`);
  swap(`"item":"${SITE}/proposals/"`, `"item":"${SITE}/${lang}/proposals/"`);
  swap(`"item":"${SITE}/${FILE}"`, `"item":"${self}"`);
  swap('href="/proposals/"', `href="/${lang}/proposals/"`);
  swap(`<a href="${SITE}/">hospital-ai-lab.com</a>`, `<a href="${SITE}/${lang}/">hospital-ai-lab.com</a>`);

  // 4) 글꼴·줄바꿈(한국어용 설정을 걷어낸다)
  swap('font-family:"Pretendard Variable",Pretendard,', `font-family:"Pretendard Variable",Pretendard,${meta.sans}`);
  swap('word-break:keep-all;', 'overflow-wrap:break-word;');
  swap('.hand{font-family:"Nanum Pen Script",cursive;', `.hand{font-family:${meta.handFont},cursive;`);
  swap('color:var(--coral);font-size:26px', `color:var(--coral);font-size:${meta.handSize}px`);
  swap('&family=Nanum+Pen+Script&display=swap', meta.handFontQuery ? `&family=${meta.handFontQuery}&display=swap` : '&display=swap');
  return html;
}
