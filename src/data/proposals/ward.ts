// 병동 의료장비 위치·차용 매칭 기획안의 11개 언어판(2026-12-21). 한국어 원본(public/)의 글 조각을
// ward-keys.json 순서대로 바꿔 끼운다. 번역이 빠지거나 한국어가 남으면 빌드가 멈춘다.
import fs from 'node:fs';
import path from 'node:path';
import keys from './ward-keys.json';
import en from './ward/en';
import ja from './ward/ja';
import ru from './ward/ru';
import id from './ward/id';
import tw from './ward/tw';
import fr from './ward/fr';
import ph from './ward/ph';
import { SITE, LANGS, HREFLANG, type Lang } from './index';

export const WARD_FILE = 'ward-equipment-matching-proposal.html';
export const WARD: Record<Lang, typeof en> = { ja, ru, id, tw, fr, ph, en, in: en, sg: en, ae: en, ie: en };
export const wardPath = (l: 'ko' | Lang) => (l === 'ko' ? `/${WARD_FILE}` : `/${l}/${WARD_FILE}`);

// [사이트 누적 앞말, 이 글 앞말, 숫자 형식]
const VIEWS: Record<string, [string, string, string]> = {
  en: ['Total site views: ', 'Views: ', 'en-US'],
  ja: ['サイト累計閲覧 ', '閲覧 ', 'ja-JP'],
  ru: ['Всего просмотров сайта: ', 'Просмотров: ', 'ru-RU'],
  id: ['Total tayangan situs: ', 'Dilihat: ', 'id-ID'],
  tw: ['網站累計瀏覽 ', '瀏覽 ', 'zh-TW'],
  fr: ['Vues du site : ', 'Vues : ', 'fr-FR'],
  ph: ['Kabuuang views ng site: ', 'Views: ', 'fil-PH'],
};
const OG: Record<Lang, string> = {
  ja: 'ja_JP', ru: 'ru_RU', id: 'id_ID', tw: 'zh_TW', en: 'en_US', in: 'en_IN', sg: 'en_SG', ph: 'fil_PH', ae: 'en_AE', ie: 'en_IE', fr: 'fr_FR',
};

export function renderWard(lang: Lang): string {
  const d = WARD[lang];
  const must = (ok: boolean, what: string) => {
    if (!ok) throw new Error(`장비 기획안 번역 실패(${lang}): ${what}`);
  };
  must(d.t.length === keys.length, `글 조각 ${d.t.length}개, 원본 ${keys.length}개`);
  let html = fs.readFileSync(path.join(process.cwd(), 'public', WARD_FILE), 'utf8').replace(/\r\n/g, '\n');
  const swap = (from: string | RegExp, to: string) => {
    const next = html.replace(from, () => to);
    must(next !== html, `바꿀 곳 없음 ${from}`);
    html = next;
  };
  const self = `${SITE}${wardPath(lang)}`;
  const home = `${SITE}/${lang}/`;
  const usDate = ['in', 'sg', 'ae', 'ie'].includes(lang);

  // 1) 화면 글: 태그·스타일·스크립트를 뺀 글 조각만 바꾼다(앞뒤 공백은 번역이 직접 정하거나 원본 유지)
  html = html
    .split(/(<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]*>)/)
    .map((part, i) => {
      if (i % 2) return part;
      const k = (keys as string[]).indexOf(part.trim());
      if (k < 0) return part;
      let t = d.t[k];
      if (usDate) t = t.replace('December 21, 2026', '21 December 2026').replace('December 18, 2026', '18 December 2026');
      const lead = t.startsWith(' ') ? '' : part.match(/^\s*/)![0];
      const tail = t.endsWith(' ') ? '' : part.match(/\s*$/)![0];
      return lead + t + tail;
    })
    .join('');

  // 2) 조회수 문구
  const [total, views, numLocale] = VIEWS[['in', 'sg', 'ae', 'ie'].includes(lang) ? 'en' : lang];
  swap("'사이트 누적 조회 '+n.toLocaleString('ko-KR')+'회'", `${JSON.stringify(total)}+n.toLocaleString('${numLocale}')`);
  swap(/'조회 '\+(Number\(.*?\))\.toLocaleString\('ko-KR'\)\+'회'/, '__VIEWS__');
  html = html.replace('__VIEWS__', `${JSON.stringify(views)}+Number(String(d.count||0).replace(/\\D/g,'')).toLocaleString('${numLocale}')`);

  // 3) 머리말·주소
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [['Hospital AI Lab', home], [d.t[2], `${home}proposals/`], [d.crumb, self]]
          .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
      { '@type': 'Article', headline: d.itemTitle, description: d.desc, inLanguage: HREFLANG[lang], datePublished: '2026-12-21',
        author: { '@type': 'Person', name: 'CAi', honorificSuffix: 'Ph.D.' }, publisher: { '@type': 'Organization', name: 'Hospital AI Lab', url: home } },
    ],
  });
  const alternates = ['ko', ...LANGS]
    .map((l) => `<link rel="alternate" hreflang="${HREFLANG[l as 'ko' | Lang]}" href="${SITE}${wardPath(l as 'ko' | Lang)}">`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE}${wardPath('ko')}">`)
    .join('\n');
  html = html.replace(/<link rel="alternate"[^>]*>\n/g, '');
  swap('<html lang="ko">', `<html lang="${HREFLANG[lang]}">`);
  swap(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${d.desc}">`);
  swap(/<meta name="author" content="[^"]*">/, '<meta name="author" content="CAi, Ph.D.">');
  swap(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${self}">\n${alternates}`);
  swap(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${d.title}">`);
  swap(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${d.desc}">`);
  swap(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${self}">`);
  swap('<meta property="og:locale" content="ko_KR">', `<meta property="og:locale" content="${OG[lang]}">`);
  swap(/<meta property="og:site_name" content="[^"]*">/, '<meta property="og:site_name" content="Hospital AI Lab">');
  swap(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${ld}</script>`);
  swap('href="/proposals/"', `href="/${lang}/proposals/"`);

  // 4) 글꼴·줄바꿈
  const font = lang === 'ja' ? 'Noto Sans JP' : lang === 'tw' ? 'Noto Sans TC' : 'Noto Sans';
  html = html.split('Noto+Sans+KR').join(font.replace(/ /g, '+')).split('Noto Sans KR').join(font);
  swap('word-break:keep-all', 'overflow-wrap:break-word;hyphens:auto');

  must(!/[가-힣]/.test(html), `한국어가 남음: ${(html.match(/.{0,40}[가-힣]+.{0,40}/) || [''])[0]}`);
  return html;
}
