// 스도쿠 문제 만들기. 판은 길이 81 배열(0 빈칸). 답이 하나뿐인 문제만 낸다.
function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function canPut(g, i, n) {
  const r = Math.floor(i / 9);
  const c = i % 9;
  for (let k = 0; k < 9; k++) {
    const box = (r - (r % 3) + Math.floor(k / 3)) * 9 + c - (c % 3) + (k % 3);
    if (g[r * 9 + k] === n || g[k * 9 + c] === n || g[box] === n) return false;
  }
  return true;
}

// 후보가 가장 적은 빈칸부터 채워 본다
function pick(g) {
  let best = null;
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => canPut(g, i, n));
    if (!best || nums.length < best.nums.length) best = { i, nums };
    if (nums.length < 2) break;
  }
  return best;
}

/** 답의 개수를 limit까지만 센다 */
export function countSolutions(g, limit = 2) {
  const cell = pick(g);
  if (!cell) return 1;
  let found = 0;
  for (const n of cell.nums) {
    g[cell.i] = n;
    found += countSolutions(g, limit - found);
    g[cell.i] = 0;
    if (found >= limit) break;
  }
  return found;
}

function fill(g, random) {
  const cell = pick(g);
  if (!cell) return true;
  for (const n of shuffle(cell.nums, random)) {
    g[cell.i] = n;
    if (fill(g, random)) return true;
  }
  g[cell.i] = 0;
  return false;
}

export const GIVENS = { easy: 42, normal: 34, hard: 28 };

export function makePuzzle(level, random = Math.random) {
  const solution = Array(81).fill(0);
  fill(solution, random);
  const puzzle = solution.slice();
  let left = 81;
  for (const i of shuffle([...Array(81).keys()], random)) {
    if (left <= (GIVENS[level] ?? GIVENS.normal)) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle) === 1) left--;
    else puzzle[i] = keep;
  }
  return { puzzle, solution };
}
