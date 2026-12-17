// Canvas drawing helpers: plates, text, ornaments and clipping.
import { COLORS } from '../config.js';

export function roundRectPath(ctx, x, y, w, h, r = 3) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function plate(ctx, x, y, w, h, opts = {}) {
  const fill = opts.fill ?? COLORS.panel;
  const border = opts.border ?? COLORS.border;
  const r = opts.r ?? 3;
  const lw = opts.lw ?? 1;
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (opts.shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fill();
    ctx.restore();
  }
  ctx.lineWidth = lw;
  ctx.strokeStyle = border;
  ctx.stroke();
  // inner hairline highlight at the top edge
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r + 1, y + 1.5);
  ctx.lineTo(x + w - r - 1, y + 1.5);
  ctx.strokeStyle = opts.highlight ?? 'rgba(232,217,174,0.10)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function setFont(ctx, size, opts = {}) {
  const family = opts.serif ? 'Georgia, "Times New Roman", serif' : 'Arial, "Helvetica Neue", Helvetica, sans-serif';
  const weight = opts.weight ?? 'normal';
  const style = opts.italic ? 'italic ' : '';
  ctx.font = `${style}${weight} ${size}px ${family}`;
}

export function label(ctx, str, x, y, opts = {}) {
  ctx.save();
  setFont(ctx, opts.size ?? 11, opts);
  ctx.fillStyle = opts.color ?? COLORS.cream;
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
  if (opts.spacing != null && 'letterSpacing' in ctx) ctx.letterSpacing = `${opts.spacing}px`;
  if (opts.shadow) {
    ctx.shadowColor = opts.shadow;
    ctx.shadowBlur = opts.shadowBlur ?? 3;
  }
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function caps(ctx, str, x, y, opts = {}) {
  label(ctx, str, x, y, { ...opts, size: opts.size ?? 9, spacing: opts.spacing ?? 1 });
}

export function measure(ctx, str, opts = {}) {
  ctx.save();
  setFont(ctx, opts.size ?? 11, opts);
  if (opts.spacing != null && 'letterSpacing' in ctx) ctx.letterSpacing = `${opts.spacing}px`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

export function wrapLines(ctx, str, maxW, opts = {}) {
  ctx.save();
  setFont(ctx, opts.size ?? 11, opts);
  const words = String(str).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  ctx.restore();
  return lines;
}

export function diamond(ctx, cx, cy, r, color = COLORS.gold) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function circle(ctx, cx, cy, r, fill, stroke, lw = 1) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color, lw = 1, dash = null) {
  ctx.save();
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
}
