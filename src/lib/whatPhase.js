// What I Do choreography: phase 0..1 → avatar state. The section plays this by itself (time-based)
// once the visitor reaches it; see What.jsx.
// 0–5 %: the chair fades in behind him. 3–36 %: he turns toward the desk and sits while the
// desk + monitor slide in. 36 % and on: typing loop.
export const CHAIR_END = 0.05;
export const SIT_START = 0.03;
export const SIT_END = 0.36;

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function whatPhase(progress) {
  const p = clamp01(progress);
  const s = clamp01((p - SIT_START) / (SIT_END - SIT_START));
  return { chair: clamp01(p / CHAIR_END), turn: s, sit: s, desk: s, typing: p >= SIT_END };
}
