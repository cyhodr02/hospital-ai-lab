// 비행기 지도(/flights/)의 도시 목록과 지도 좌표 계산. 페이지와 scripts/build-flight-data.mjs가 함께 쓴다.

/** 도시 이름 → 그 도시 공항(ICAO 코드). aliases는 입력칸에서 같은 도시로 알아듣는 말. */
export const FLIGHT_CITIES = [
  { name: '서울·인천', airports: ['RKSI', 'RKSS'], aliases: ['서울', '인천', '김포'] },
  { name: '부산', airports: ['RKPK'], aliases: ['김해'] },
  { name: '제주', airports: ['RKPC'], aliases: [] },
  { name: '대구', airports: ['RKTN'], aliases: [] },
  { name: '청주', airports: ['RKTU'], aliases: [] },
  { name: '광주', airports: ['RKJJ'], aliases: [] },
  { name: '무안', airports: ['RKJB'], aliases: ['목포'] },
  { name: '여수', airports: ['RKJY'], aliases: ['순천'] },
  { name: '울산', airports: ['RKPU'], aliases: [] },
  { name: '포항·경주', airports: ['RKTH'], aliases: ['포항', '경주'] },
  { name: '사천', airports: ['RKPS'], aliases: ['진주'] },
  { name: '원주', airports: ['RKNW'], aliases: ['횡성'] },
  { name: '양양', airports: ['RKNY'], aliases: ['속초', '강릉'] },
  { name: '군산', airports: ['RKJK'], aliases: [] },
];

/** 지도 범위(도). 중계 함수가 받아 오는 반경(36°N 128°E에서 약 460km)을 덮는다. */
export const MAP = { west: 121.5, east: 134, south: 31.5, north: 40.5, scale: 100 };
const COS = Math.cos((36 * Math.PI) / 180);
export const MAP_WIDTH = Math.round((MAP.east - MAP.west) * COS * MAP.scale);
export const MAP_HEIGHT = Math.round((MAP.north - MAP.south) * MAP.scale);

export function project(lat, lon) {
  return [(lon - MAP.west) * COS * MAP.scale, (MAP.north - lat) * MAP.scale];
}
