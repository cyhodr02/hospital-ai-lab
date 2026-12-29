// 리버시 규칙과 컴퓨터 수 읽기. 판은 길이 64 배열(0 빈칸, 1 검은 돌, 2 흰 돌).
const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

export function newBoard() {
  const b = Array(64).fill(0);
  b[27] = b[36] = 2;
  b[28] = b[35] = 1;
  return b;
}

/** 그 칸에 두면 뒤집히는 칸들. 빈 배열이면 둘 수 없는 자리. */
export function flips(board, i, me) {
  if (board[i] !== 0) return [];
  const r = Math.floor(i / 8);
  const c = i % 8;
  const out = [];
  for (const [dr, dc] of DIRS) {
    const line = [];
    let y = r + dr;
    let x = c + dc;
    while (y >= 0 && y < 8 && x >= 0 && x < 8 && board[y * 8 + x] === 3 - me) {
      line.push(y * 8 + x);
      y += dr;
      x += dc;
    }
    if (line.length && y >= 0 && y < 8 && x >= 0 && x < 8 && board[y * 8 + x] === me) out.push(...line);
  }
  return out;
}

export const moves = (board, me) => board.map((_, i) => i).filter((i) => flips(board, i, me).length);

export function play(board, i, me) {
  const next = board.slice();
  for (const j of flips(board, i, me)) next[j] = me;
  next[i] = me;
  return next;
}

export const count = (board, who) => board.filter((v) => v === who).length;

// 귀는 높게, 귀 바로 옆은 낮게 매긴 자리 점수
const WEIGHT = [
  100, -20, 10, 5, 5, 10, -20, 100,
  -20, -40, -2, -2, -2, -2, -40, -20,
  10, -2, 3, 1, 1, 3, -2, 10,
  5, -2, 1, 1, 1, 1, -2, 5,
  5, -2, 1, 1, 1, 1, -2, 5,
  10, -2, 3, 1, 1, 3, -2, 10,
  -20, -40, -2, -2, -2, -2, -40, -20,
  100, -20, 10, 5, 5, 10, -20, 100,
];

function score(board, me) {
  let s = 0;
  for (let i = 0; i < 64; i++) if (board[i]) s += board[i] === me ? WEIGHT[i] : -WEIGHT[i];
  return s + 5 * (moves(board, me).length - moves(board, 3 - me).length);
}

function search(board, me, depth, alpha, beta) {
  const list = moves(board, me);
  if (!list.length) {
    if (!moves(board, 3 - me).length) return 1000 * (count(board, me) - count(board, 3 - me));
    return depth <= 0 ? score(board, me) : -search(board, 3 - me, depth - 1, -beta, -alpha);
  }
  if (depth <= 0) return score(board, me);
  for (const m of list) {
    const v = -search(play(board, m, me), 3 - me, depth - 1, -beta, -alpha);
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

/** level: easy(아무 데나) · normal(2수) · hard(4수) */
export function bestMove(board, me, level, random = Math.random) {
  const list = moves(board, me);
  if (!list.length) return -1;
  if (level === 'easy') return list[Math.floor(random() * list.length)];
  const depth = level === 'hard' ? 4 : 2;
  let best = list[0];
  let bestValue = -Infinity;
  for (const m of list) {
    const v = -search(play(board, m, me), 3 - me, depth - 1, -Infinity, -bestValue);
    if (v > bestValue) {
      bestValue = v;
      best = m;
    }
  }
  return best;
}
