// Small WebAudio synth for bell, footstep and toss cues. No external assets.
let ctx = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function playBell() {
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  for (const [freq, gain] of [[392, 0.06], [588, 0.035], [784, 0.02]]) {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 1.5);
  }
}

export function playStep(sneaking) {
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(sneaking ? 90 : 130, now);
  g.gain.setValueAtTime(sneaking ? 0.012 : 0.025, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  osc.connect(g).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

export function playToss() {
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
  g.gain.setValueAtTime(0.02, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  osc.connect(g).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}
