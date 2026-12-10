import * as THREE from 'three';
import { SEED_MESSAGES } from '../data/messages';

const INK = '#141414';
const GRAPHITE = '#8a8780';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(canvas, flip = false) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (flip) {
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    t.offset.x = 1;
  }
  return t;
}

function paper(ctx, w, h, tint = '#fdfdfb') {
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, w, h);
  // faint fibres
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.025})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, Math.random() * 2 + 0.5, Math.random() * 2 + 0.5);
  }
}

const SKY = '#3d9fd6';
const SUN_WASH = 'rgba(255, 211, 110, 0.55)';

// A hand-drawn sparkle with a watercolour wash (the yearbook's little emblem).
function sparkle(ctx, cx, cy, r, lw = 3) {
  ctx.save();
  ctx.fillStyle = 'rgba(191, 228, 246, 0.5)';
  ctx.beginPath();
  ctx.arc(cx + r * 0.06, cy + r * 0.05, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
  const star = (x, y, R, k) => {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a0 = (i * Math.PI) / 2 - Math.PI / 2;
      const a1 = a0 + Math.PI / 4;
      ctx.lineTo(x + Math.cos(a0) * R, y + Math.sin(a0) * R);
      ctx.quadraticCurveTo(x, y, x + Math.cos(a1 + Math.PI / 4) * R, y + Math.sin(a1 + Math.PI / 4) * R);
    }
    ctx.closePath();
    ctx.lineWidth = lw * k;
    ctx.lineJoin = 'round';
    ctx.stroke();
  };
  ctx.strokeStyle = SKY;
  star(cx, cy, r, 1);
  ctx.strokeStyle = INK;
  star(cx + r * 0.78, cy - r * 0.62, r * 0.26, 0.8);
  star(cx - r * 0.8, cy + r * 0.55, r * 0.18, 0.7);
  ctx.restore();
}

function hand(ctx, text, x, y, size, rot = 0, font = 'Caveat', color = INK, maxW = 9999) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.font = `${size}px '${font}', cursive`;
  // simple word wrap
  const words = text.split(' ');
  let line = '';
  let yy = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, 0, yy);
      line = w;
      yy += size * 1.12;
    } else line = test;
  }
  ctx.fillText(line, 0, yy);
  ctx.restore();
  return yy + size;
}

function swoosh(ctx, x, y, w, seed = 1) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 1; i <= 30; i++) {
    const t = i / 30;
    ctx.lineTo(x + t * w, y + Math.sin(t * Math.PI * (2 + seed)) * 9 * (1 - t * 0.6) - t * 8);
  }
  ctx.stroke();
  ctx.restore();
}

export function coverTexture() {
  const W = 1024;
  const H = 1365;
  const [c, ctx] = makeCanvas(W, H);
  paper(ctx, W, H, '#ffffff');

  // debossed frame
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  ctx.strokeStyle = 'rgba(0,0,0,0.05)';
  ctx.strokeRect(68, 68, W - 136, H - 136);

  ctx.fillStyle = GRAPHITE;
  ctx.font = "500 26px 'JetBrains Mono', monospace";
  ctx.textAlign = 'center';
  ctx.fillText('THE  YEARBOOK  ·  SEMESTER  END', W / 2, 150);

  sparkle(ctx, W / 2, 400, 150, 4);

  ctx.fillStyle = INK;
  ctx.font = "italic 400 110px 'Playfair Display', serif";
  ctx.fillText('Sign Before', W / 2, 700);
  ctx.font = "400 150px 'Playfair Display', serif";
  ctx.fillText('You Go', W / 2, 840);

  ctx.font = "500 24px 'JetBrains Mono', monospace";
  ctx.fillStyle = GRAPHITE;
  ctx.fillText('CLASS OF 2026  ·  AUG TO DEC', W / 2, 920);
  ctx.textAlign = 'left';

  // people already signed the cover
  hand(ctx, 'miss u all ♥', 120, 1060, 54, -0.12, 'Caveat', '#e5636b');
  hand(ctx, 'Aanya', 640, 1050, 62, 0.08, 'La Belle Aurore');
  swoosh(ctx, 630, 1075, 220, 1);
  hand(ctx, 'same bench next sem?', 150, 1190, 40, -0.04, 'Nothing You Could Do');
  hand(ctx, "Rohan '26", 700, 1210, 52, -0.1, 'Reenie Beanie');
  return toTexture(c);
}

export function coverInsideTexture() {
  const W = 1024;
  const H = 1365;
  const [c, ctx] = makeCanvas(W, H);
  paper(ctx, W, H, '#fbfaf6');
  ctx.fillStyle = INK;
  ctx.font = "italic 400 64px 'Playfair Display', serif";
  ctx.fillText('this book belongs to', 110, 220);
  ctx.fillText('all of us.', 110, 300);
  hand(ctx, 'property of the class of 2026. do not return to sender', 110, 420, 48, -0.03, 'Caveat', GRAPHITE, 780);
  sparkle(ctx, 760, 1080, 110, 3);
  return toTexture(c);
}

export function pageTexture(index, back = false) {
  const W = 1024;
  const H = 1365;
  const [c, ctx] = makeCanvas(W, H);
  paper(ctx, W, H, '#fdfdfa');

  // ruled lines
  ctx.strokeStyle = 'rgba(0,0,0,0.045)';
  ctx.lineWidth = 2;
  for (let y = 180; y < H - 60; y += 64) {
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(W - 60, y);
    ctx.stroke();
  }

  ctx.fillStyle = GRAPHITE;
  ctx.font = "500 22px 'JetBrains Mono', monospace";
  ctx.fillText(`p. ${String(index * 2 + (back ? 2 : 1)).padStart(2, '0')}`, back ? 70 : W - 140, H - 60);

  const pick = (k) => SEED_MESSAGES[(index * 4 + k + (back ? 2 : 0)) % SEED_MESSAGES.length];
  const a = pick(0);
  const b = pick(1);
  let y = 230;
  y += hand(ctx, a.message, 90, y, 50, -0.02, a.font, INK, 820);
  hand(ctx, `- ${a.name}`, 560, y + 30, 58, -0.06, 'La Belle Aurore');
  swoosh(ctx, 550, y + 60, 240, index % 3);
  y += 220;
  y += hand(ctx, b.message, 110, y, 48, 0.02, b.font, INK, 780);
  ctx.fillStyle = SUN_WASH;
  ctx.fillRect(126, y + 2, 230, 34);
  hand(ctx, `xo, ${b.name}`, 140, y + 40, 58, 0.05, 'Reenie Beanie');
  if (index % 2 === 0) sparkle(ctx, W - 180, 160, 60, 2.5);
  return toTexture(c, back);
}

export function edgeTexture() {
  const [c, ctx] = makeCanvas(64, 512);
  ctx.fillStyle = '#f7f6f1';
  ctx.fillRect(0, 0, 64, 512);
  for (let x = 0; x < 64; x += 2) {
    ctx.fillStyle = `rgba(0,0,0,${0.03 + Math.random() * 0.05})`;
    ctx.fillRect(x, 0, 1, 512);
  }
  const t = toTexture(c);
  return t;
}
