// Math, geometry and time-format helpers.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const dist2 = (ax, ay, bx, by) => (bx - ax) * (bx - ax) + (by - ay) * (by - ay);
export const angleTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
export const normAngle = (a) => {
  let r = a;
  while (r > Math.PI) r -= TAU;
  while (r < -Math.PI) r += TAU;
  return r;
};
export const angleDiff = (a, b) => Math.abs(normAngle(a - b));
export const moveToward = (v, target, step) => (v < target ? Math.min(target, v + step) : Math.max(target, v - step));

export function pointInRect(px, py, r, pad = 0) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function formatTime(seconds) {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  const whole = Math.floor(rem);
  const tenth = Math.floor((rem - whole) * 10 + 1e-6);
  return `${m}:${String(whole).padStart(2, '0')}.${tenth}`;
}

export function formatPar(seconds) {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  const whole = Math.floor(rem + 1e-6);
  const tenth = Math.round((rem - whole) * 10);
  const t = tenth === 10 ? whole + 1 : whole;
  const tt = tenth === 10 ? 0 : tenth;
  return `${m}:${String(t).padStart(2, '0')}.${tt}`;
}

export function formatCountdown(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const round1 = (v) => Math.round(v * 10) / 10;
