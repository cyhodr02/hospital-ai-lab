// AI 도구 검색 다국어 자료를 한곳에서 꺼내는 모듈.
import keys from './keys.json';
import * as ko from './i18n/ko';
import * as en from './i18n/en';
import * as ja from './i18n/ja';
import * as ru from './i18n/ru';
import * as id from './i18n/id';
import * as tw from './i18n/tw';
import * as fr from './i18n/fr';
import * as ph from './i18n/ph';

export type Loc = 'ko' | 'ja' | 'ru' | 'id' | 'tw' | 'en' | 'in' | 'sg' | 'ph' | 'ae' | 'ie' | 'fr';
export const LOCS: Loc[] = ['ko', 'ja', 'ru', 'id', 'tw', 'en', 'in', 'sg', 'ph', 'ae', 'ie', 'fr'];

const PACK: Record<string, { dict?: Record<string, string>; page: typeof ko.page }> = {
  ko: ko as any, ja: ja as any, ru: ru as any, id: id as any, tw: tw as any, fr: fr as any, ph: ph as any,
  en: en as any, in: en as any, sg: en as any, ae: en as any, ie: en as any,
};
// 영어 계열은 locale(숫자·날짜 표기)만 판마다 다르다.
const LOCALE_OVERRIDE: Partial<Record<Loc, string>> = { in: 'en-IN', sg: 'en-SG', ae: 'en-AE', ie: 'en-IE' };

/** 한국어 문구 → 그 판 번역. 빠진 번역이 있으면 빌드를 멈춰서 한국어가 섞여 나가지 않게 한다. */
export function getAiTools(loc: Loc) {
  const pack = PACK[loc];
  const page = { ...pack.page, locale: LOCALE_OVERRIDE[loc] ?? pack.page.locale };
  const map = new Map<string, string>();
  if (loc !== 'ko') {
    const d = pack.dict!;
    (keys as string[]).forEach((k, i) => {
      const id = 'k' + String(i).padStart(3, '0');
      if (!(id in d) || !String(d[id]).trim()) throw new Error(`AI 도구 번역 누락: ${loc} ${id} (${k})`);
      map.set(k, d[id]);
    });
  }
  return { page, map };
}
