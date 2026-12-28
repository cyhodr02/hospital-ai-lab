// 비행기 지도(/flights/)가 쓰는 고정 자료 만들기. 가끔(노선이 많이 바뀌었을 때) 손으로 실행한다:
//   node scripts/build-flight-data.mjs
// 노선·공항: vradarserver/standing-data (CC0 1.0) — 국내 공항이 들어간 편명만 추린다.
// 지형: Natural Earth 1:10m land·minor islands (퍼블릭 도메인) — 국경선 없이 땅 모양만 쓴다.
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { FLIGHT_CITIES, MAP, project } from '../src/data/flight-map.mjs';

const tmp = await mkdtemp(path.join(tmpdir(), 'flight-data-'));
const repo = path.join(tmp, 'sd');
const git = (...args) => execFileSync('git', args, { stdio: 'inherit' });
git('clone', '-q', '--depth', '1', '--filter=blob:none', '--sparse', 'https://github.com/vradarserver/standing-data.git', repo);
git('-C', repo, 'sparse-checkout', 'set', 'routes', 'airports');

async function csvRows(dir) {
  const rows = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) for (const r of await csvRows(p)) rows.push(r);
    else if (e.name.endsWith('.csv')) {
      const [head, ...lines] = (await readFile(p, 'utf8')).replace(/^﻿/, '').split(/\r?\n/);
      const keys = head.split(',');
      for (const line of lines) {
        if (!line) continue;
        // 따옴표로 감싼 칸(공항 이름의 쉼표)까지 나눈다.
        const cells = [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) =>
          m[1].startsWith('"') ? m[1].slice(1, -1).replace(/""/g, '"') : m[1],
        );
        rows.push(Object.fromEntries(keys.map((k, i) => [k, cells[i] ?? ''])));
      }
    }
  }
  return rows;
}

const korean = new Set(FLIGHT_CITIES.flatMap((c) => c.airports));
const routes = {};
for (const r of await csvRows(path.join(repo, 'routes'))) {
  if (r.AirportCodes?.split('-').some((c) => korean.has(c))) routes[r.Callsign] = r.AirportCodes;
}
const used = new Set([...korean, ...Object.values(routes).flatMap((v) => v.split('-'))]);
const airports = {};
for (const a of await csvRows(path.join(repo, 'airports'))) {
  const code = used.has(a.ICAO) ? a.ICAO : used.has(a.Code) ? a.Code : null;
  if (code) airports[code] = [Number(a.Latitude), Number(a.Longitude), a.Name];
}
for (const code of korean) if (!airports[code]) throw new Error(`국내 공항 좌표가 없습니다: ${code}`);

await mkdir('public/flights', { recursive: true });
const today = new Date().toISOString().slice(0, 10);
await writeFile('public/flights/routes.json', JSON.stringify({ updated: today, routes, airports }));

// ── 지형 ────────────────────────────────────────────────
// 지도 범위 밖은 잘라 내고(Sutherland–Hodgman), 눈에 안 띄는 잔점은 덜어 낸다(Douglas–Peucker).
function clip(ring) {
  const edges = [
    [0, MAP.west, 1], [0, MAP.east, -1], [1, MAP.south, 1], [1, MAP.north, -1],
  ];
  let pts = ring;
  for (const [axis, limit, sign] of edges) {
    const inside = (p) => (p[axis] - limit) * sign >= 0;
    const cut = (a, b) => {
      const t = (limit - a[axis]) / (b[axis] - a[axis]);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
    const out = [];
    pts.forEach((b, i) => {
      const a = pts[(i + pts.length - 1) % pts.length];
      if (inside(b)) {
        if (!inside(a)) out.push(cut(a, b));
        out.push(b);
      } else if (inside(a)) out.push(cut(a, b));
    });
    pts = out;
    if (!pts.length) break;
  }
  return pts;
}
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy);
  let max = 0;
  let at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = len
      ? Math.abs(dy * (pts[i][0] - a[0]) - dx * (pts[i][1] - a[1])) / len
      : Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]);
    if (d > max) [max, at] = [d, i];
  }
  if (max <= tol) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}

let d = '';
for (const name of ['ne_10m_land', 'ne_10m_minor_islands']) {
  const res = await fetch(`https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/${name}.geojson`);
  if (!res.ok) throw new Error(`${name} ${res.status}`);
  for (const f of (await res.json()).features) {
    const g = f.geometry;
    for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
      for (const ring of poly) {
        const pts = simplify(clip(ring), 0.008);
        if (pts.length < 3) continue;
        d += 'M' + pts.map(([lon, lat]) => project(lat, lon).map((n) => Math.round(n * 10) / 10).join(' ')).join('L') + 'Z';
      }
    }
  }
}
await writeFile('src/data/flight-map-land.json', JSON.stringify({ d }));
await rm(tmp, { recursive: true, force: true });
console.log(`노선 ${Object.keys(routes).length}개, 공항 ${Object.keys(airports).length}곳, 지형 ${Math.round(d.length / 1024)}KB`);
