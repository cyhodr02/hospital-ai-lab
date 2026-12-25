// 검색 시험용: 글을 세 묶음으로 나눈다 (2026-12-25)
//   tune    = 엔진을 고칠 때 들여다보는 문제의 정답 글
//   confirm = 확인용(점수만 본다)
//   final   = 마지막 확인용(첫 버전과 마지막 버전에만 한 번씩 돌린다)
// 이름만으로 정하므로 글이 늘어도 이미 정해진 글의 묶음은 바뀌지 않는다.
export function groupOf(id) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  h ^= h >>> 13;
  const r = (h >>> 0) % 100;
  return r < 40 ? 'tune' : r < 75 ? 'confirm' : 'final';
}
