// Painted scenes for Sinta and the Dawn Ferry. Everything is drawn with canvas
// paths and seeded brush strokes — no images, no network. Three scenes share
// one dawn palette: deep teal water, peach sky, magenta and gold market cloth.

export const W = 1280;
export const H = 720;
export const FLOOR = 548;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function brush(ctx, seed, count, x0, y0, x1, y1, colors, len, alpha) {
  const r = rng(seed);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const l = len * (0.4 + r());
    ctx.strokeStyle = colors[(r() * colors.length) | 0];
    ctx.globalAlpha = alpha * (0.4 + r() * 0.6);
    ctx.lineWidth = 2 + r() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + l, y + (r() - 0.5) * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function sky(ctx, top, mid, low, sunX, sunY, sunR) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 430);
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunR * 4.2);
  glow.addColorStop(0, 'rgba(255,214,150,0.85)');
  glow.addColorStop(0.35, 'rgba(255,170,110,0.35)');
  glow.addColorStop(1, 'rgba(255,170,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 460);
  ctx.fillStyle = '#ffe3ae';
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,220,0.9)';
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 0.72, 0, Math.PI * 2); ctx.fill();
  brush(ctx, 11, 90, 0, 30, W, 300, ['#ffffff', '#ffd9b8', '#f7a8a0'], 90, 0.16);
}

function hills(ctx, baseY, color, seed, amp) {
  const r = rng(seed);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, baseY);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, baseY - amp * (0.4 + r() * 0.9));
  ctx.lineTo(W, baseY + 60); ctx.lineTo(0, baseY + 60); ctx.closePath(); ctx.fill();
}

function birds(ctx, t, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 190 + t * (14 + i * 3)) % (W + 120)) - 60;
    const y = 70 + (i % 3) * 34 + Math.sin(t * 1.4 + i) * 5;
    const flap = Math.sin(t * 6 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap); ctx.quadraticCurveTo(x - 3, y - 5, x, y);
    ctx.quadraticCurveTo(x + 3, y - 5, x + 11, y + flap);
    ctx.stroke();
  }
}

function river(ctx, y0, t, deep, shine) {
  const g = ctx.createLinearGradient(0, y0, 0, 600);
  g.addColorStop(0, shine); g.addColorStop(0.25, deep); g.addColorStop(1, '#08222e');
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, 620 - y0);
  brush(ctx, 23, 130, 0, y0 + 8, W, 580, ['#ffd9a0', '#7fd4c9', '#ffffff'], 46, 0.20);
  ctx.save(); ctx.strokeStyle = 'rgba(255,220,170,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(t * 0.9 + i) * 14) % W;
    const y = y0 + 16 + ((i * 47) % 150);
    ctx.globalAlpha = 0.18 + 0.2 * Math.abs(Math.sin(t * 1.6 + i * 2.1));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + (i % 4) * 9, y); ctx.stroke();
  }
  ctx.restore();
}

function boat(ctx, x, y, s, hull, trim) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-95, 42, -40, 48);
  ctx.lineTo(70, 48); ctx.quadraticCurveTo(115, 40, 132, -14);
  ctx.lineTo(112, -8); ctx.quadraticCurveTo(60, 12, -60, 10);
  ctx.quadraticCurveTo(-105, 8, -120, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-118, 2); ctx.quadraticCurveTo(0, 20, 128, -12); ctx.stroke();
  ctx.fillStyle = 'rgba(255,190,120,0.25)';
  ctx.fillRect(-80, 52, 170, 7);
  ctx.restore();
}

function canopy(ctx, x, y, w, c1, c2) {
  ctx.save();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + (w / 8) * i, y);
    ctx.lineTo(x - w / 2 + (w / 8) * (i + 1), y);
    ctx.lineTo(x - w / 2 + (w / 8) * (i + 0.5), y - 52);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60,30,20,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - 52); ctx.lineTo(x + w / 2, y); ctx.stroke();
  ctx.restore();
}

export function drawLantern(ctx, x, y, s, t, lit = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) {
    const flicker = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 86 * flicker);
    g.addColorStop(0, 'rgba(255,205,110,0.75)');
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 86 * flicker, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, -30); ctx.stroke();
  ctx.fillStyle = '#8a5a24';
  ctx.beginPath(); ctx.moveTo(-22, -30); ctx.lineTo(22, -30); ctx.lineTo(14, -16); ctx.lineTo(-14, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? '#ffd98a' : '#9db8b4';
  ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(16, -16); ctx.lineTo(20, 26); ctx.lineTo(-20, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? '#fff3cf' : '#c4d6d2';
  ctx.beginPath(); ctx.ellipse(0, 5, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6e451c'; ctx.lineWidth = 3.4;
  ctx.strokeRect(-19, -16, 38, 42);
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 26); ctx.stroke();
  ctx.fillStyle = '#8a5a24'; ctx.fillRect(-22, 26, 44, 8);
  ctx.restore();
}

function chiliBasket(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#a9743a';
  ctx.beginPath(); ctx.moveTo(-62, 0); ctx.lineTo(62, 0); ctx.lineTo(44, 52); ctx.lineTo(-44, 52); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,48,18,0.6)'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 24, 2); ctx.lineTo(i * 17, 50); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-56, 20); ctx.lineTo(56, 20); ctx.moveTo(-50, 38); ctx.lineTo(50, 38); ctx.stroke();
  const r = rng(77);
  for (let i = 0; i < 34; i++) {
    const cx = -52 + r() * 104, cy = -6 - r() * 22;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(r() * 2.4 - 1.2);
    ctx.fillStyle = ['#d92b20', '#ef4b24', '#b81d18'][i % 3];
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.quadraticCurveTo(19, -5, 22, -9); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function signPost(ctx, x, y, lines, accent) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#5d3d20'; ctx.fillRect(-7, -10, 14, 150);
  ctx.fillStyle = '#7c5228';
  ctx.beginPath(); ctx.roundRect(-84, -96, 168, 92, 10); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-84, -96, 168, 92, 10); ctx.stroke();
  ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center';
  ctx.font = '700 19px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, 0, -58 + i * 27));
  ctx.restore();
}

function leaves(ctx, seed) {
  const r = rng(seed);
  ctx.save(); ctx.fillStyle = 'rgba(10,52,44,0.92)';
  for (let i = 0; i < 16; i++) {
    const left = i < 8;
    const x = left ? -30 + r() * 170 : W + 30 - r() * 170;
    const y = -24 + r() * 90;
    ctx.save(); ctx.translate(x, y); ctx.rotate((left ? 0.7 : -0.7) + (r() - 0.5) * 0.7);
    ctx.beginPath(); ctx.ellipse(0, 62, 17, 74, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawSinta(ctx, x, feetY, s, walk, facing) {
  const bob = walk ? Math.abs(Math.sin(walk)) * 5 : Math.sin(performance.now() / 700) * 1.6;
  ctx.save(); ctx.translate(x, feetY - bob); ctx.scale(s * facing, s);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, bob + 4, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  const swing = walk ? Math.sin(walk) * 20 : 4;
  ctx.strokeStyle = '#243447'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -72); ctx.lineTo(-8 - swing * 0.6, -34); ctx.lineTo(-10 - swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -72); ctx.lineTo(12 + swing * 0.6, -34); ctx.lineTo(14 + swing, -2); ctx.stroke();
  ctx.fillStyle = '#7a3b22';
  ctx.beginPath(); ctx.ellipse(-8 - swing, -2, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16 + swing, -2, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  // teal jacket, flared like a river coat
  const coat = ctx.createLinearGradient(0, -150, 0, -60);
  coat.addColorStop(0, '#12808a'); coat.addColorStop(1, '#0a5560');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -148); ctx.quadraticCurveTo(0, -160, 26, -148);
  ctx.quadraticCurveTo(34, -100, 30, -62); ctx.quadraticCurveTo(0, -50, -32, -62);
  ctx.quadraticCurveTo(-32, -104, -24, -148); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4c95d'; ctx.fillRect(-30, -86, 60, 9);
  // satchel with the seed jar peeking out
  ctx.fillStyle = '#9c5a2e';
  ctx.beginPath(); ctx.roundRect(14, -104, 34, 40, 7); ctx.fill();
  ctx.fillStyle = '#c47a3d'; ctx.fillRect(14, -104, 34, 13);
  ctx.fillStyle = '#bfe3d8'; ctx.beginPath(); ctx.arc(31, -112, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d8a4a'; ctx.beginPath(); ctx.arc(27, -110, 3.4, 0, Math.PI * 2); ctx.arc(35, -108, 3, 0, Math.PI * 2); ctx.fill();
  // arm
  ctx.strokeStyle = '#0d6b74'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(20, -138); ctx.quadraticCurveTo(40, -112, 36, -84 + (walk ? Math.sin(walk) * 8 : 0)); ctx.stroke();
  ctx.fillStyle = '#c98a5e'; ctx.beginPath(); ctx.arc(36, -82 + (walk ? Math.sin(walk) * 8 : 0), 8, 0, Math.PI * 2); ctx.fill();
  // head, bun, orange scarf
  ctx.fillStyle = '#d69a68'; ctx.beginPath(); ctx.arc(2, -172, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1c16';
  ctx.beginPath(); ctx.arc(-2, -186, 24, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-19, -197, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2762e';
  ctx.beginPath(); ctx.ellipse(2, -148, 25, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -146); ctx.quadraticCurveTo(-52, -128 + Math.sin(performance.now() / 420) * 5, -66, -96);
  ctx.quadraticCurveTo(-40, -104, -24, -124); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b1c16';
  ctx.beginPath(); ctx.arc(13, -172, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5636'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(12, -160, 7, 0.15, Math.PI * 0.75); ctx.stroke();
  ctx.restore();
}

export function drawPak(ctx, x, feetY, s, t) {
  ctx.save(); ctx.translate(x, feetY); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 4, 36, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -78); ctx.lineTo(-14, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -78); ctx.lineTo(20, -2); ctx.stroke();
  const shirt = ctx.createLinearGradient(0, -160, 0, -70);
  shirt.addColorStop(0, '#33477e'); shirt.addColorStop(1, '#22325c');
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.moveTo(-28, -156); ctx.quadraticCurveTo(0, -168, 30, -156);
  ctx.quadraticCurveTo(36, -108, 28, -70); ctx.quadraticCurveTo(0, -60, -30, -70);
  ctx.quadraticCurveTo(-34, -112, -28, -156); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc2'; ctx.fillRect(-29, -92, 58, 8);
  // ferry pole in hand
  ctx.strokeStyle = '#7c5228'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(52, -196); ctx.lineTo(66, 6); ctx.stroke();
  ctx.strokeStyle = '#2b3d6e'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(24, -144); ctx.quadraticCurveTo(48, -128, 54, -104); ctx.stroke();
  ctx.fillStyle = '#b57e52'; ctx.beginPath(); ctx.arc(55, -102, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-24, -144); ctx.quadraticCurveTo(-44, -116, -38, -88); ctx.stroke();
  // head, grey beard, straw hat
  ctx.fillStyle = '#c08a5c'; ctx.beginPath(); ctx.arc(0, -180, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d8d2';
  ctx.beginPath(); ctx.moveTo(-17, -168); ctx.quadraticCurveTo(0, -128, 17, -168);
  ctx.quadraticCurveTo(8, -158, 0, -158); ctx.quadraticCurveTo(-8, -158, -17, -168); ctx.fill();
  ctx.fillStyle = '#e3b959';
  ctx.beginPath(); ctx.ellipse(0, -198, 52, 13, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-27, -198); ctx.quadraticCurveTo(0, -238, 27, -198); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b98a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -198, 52, 13, -0.05, 0, Math.PI); ctx.stroke();
  ctx.fillStyle = '#2b1c16';
  ctx.beginPath(); ctx.arc(-9, -182, 3, 0, Math.PI * 2); ctx.arc(10, -182, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawLaras(ctx, x, feetY, s, t) {
  ctx.save(); ctx.translate(x, feetY); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 4, 38, 8, 0, 0, Math.PI * 2); ctx.fill();
  const dress = ctx.createLinearGradient(0, -150, 0, 0);
  dress.addColorStop(0, '#c2185b'); dress.addColorStop(1, '#7e1040');
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-25, -146); ctx.quadraticCurveTo(0, -158, 27, -146);
  ctx.quadraticCurveTo(38, -70, 44, -4); ctx.quadraticCurveTo(0, 8, -44, -4);
  ctx.quadraticCurveTo(-36, -72, -25, -146); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4c95d';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-24 + i * 12, -34 - (i % 2) * 16, 3.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-27, -98, 56, 9);
  ctx.strokeStyle = '#a81550'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  const wave = Math.sin(t * 2.2) * 7;
  ctx.beginPath(); ctx.moveTo(22, -136); ctx.quadraticCurveTo(48, -122 + wave, 56, -146 + wave); ctx.stroke();
  ctx.fillStyle = '#d69a68'; ctx.beginPath(); ctx.arc(57, -148 + wave, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a81550';
  ctx.beginPath(); ctx.moveTo(-22, -136); ctx.quadraticCurveTo(-42, -108, -34, -80); ctx.stroke();
  ctx.fillStyle = '#d69a68'; ctx.beginPath(); ctx.arc(0, -172, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241612';
  ctx.beginPath(); ctx.arc(-2, -186, 24, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -196, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(20, -196, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1c16';
  ctx.beginPath(); ctx.arc(-9, -172, 3.1, 0, Math.PI * 2); ctx.arc(10, -172, 3.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9c3d54'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1, -160, 8, 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.restore();
}

function winch(ctx, x, y, netCut, knotsCut, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#4c3420';
  ctx.fillRect(-58, 26, 16, 78); ctx.fillRect(42, 26, 16, 78);
  ctx.fillStyle = '#6e4a26';
  ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5f30';
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d3d20'; ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (netCut ? 0.4 : 0);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); ctx.stroke();
  }
  // wound rope
  ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 7;
  for (let r = 16; r <= 34; r += 9) { ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.75); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(30, -22); ctx.quadraticCurveTo(190, -70, 330, -38); ctx.stroke();
  if (!netCut) {
    // tangled fishing net over the drum, knots glow faintly
    ctx.strokeStyle = 'rgba(190,230,220,0.85)'; ctx.lineWidth = 2.4;
    const r = rng(41);
    for (let i = 0; i < 22; i++) {
      ctx.beginPath();
      ctx.moveTo(-52 + r() * 104, -48 + r() * 96);
      ctx.quadraticCurveTo((r() - 0.5) * 90, (r() - 0.5) * 90, -52 + r() * 104, -48 + r() * 96);
      ctx.stroke();
    }
    [[-30, -26], [26, -34], [8, 30]].forEach(([kx, ky], i) => {
      if (knotsCut > i) return;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(kx, ky, 7 + Math.sin(t * 4 + i) * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b98a34'; ctx.lineWidth = 2.4; ctx.stroke();
    });
  }
  ctx.fillStyle = '#3c2a18'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintDock(ctx, state, t) {
  sky(ctx, '#3d6e8c', '#e88ca0', '#ffc98a', 855, 305, 52);
  hills(ctx, 352, 'rgba(74,64,110,0.75)', 5, 74);
  hills(ctx, 392, 'rgba(38,74,84,0.9)', 9, 46);
  birds(ctx, t, 'rgba(30,40,60,0.8)');
  river(ctx, 398, t, '#14505e', '#e8956d');
  boat(ctx, 240, 438, 0.55, '#274b5c', '#e8a34c');
  boat(ctx, 1140, 452, 0.8, '#5c2e3e', '#ffd166');
  // ferry boat waiting right, rope to the winch
  boat(ctx, 1055, 500, 1.25, '#6e3b26', '#f4c95d');
  canopy(ctx, 1055, 478, 210, '#0e7c86', '#f6e3c5');
  // dock planks
  const dock = ctx.createLinearGradient(0, 470, 0, 600);
  dock.addColorStop(0, '#8a5f36'); dock.addColorStop(1, '#5d3d20');
  ctx.fillStyle = dock;
  ctx.beginPath(); ctx.moveTo(0, 600); ctx.lineTo(0, 512); ctx.lineTo(880, 486); ctx.lineTo(1280, 540); ctx.lineTo(1280, 600); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(50,30,14,0.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 15; i++) {
    ctx.beginPath(); ctx.moveTo(i * 92 - 40, 600); ctx.lineTo(i * 82 + 30, 492 + (i > 10 ? 22 : 0)); ctx.stroke();
  }
  brush(ctx, 31, 70, 0, 490, W, 595, ['#c98d54', '#7c5228', '#e8b878'], 60, 0.22);
  // posts + lantern (gone once taken)
  ctx.fillStyle = '#4c3420'; ctx.fillRect(196, 330, 15, 190);
  ctx.fillRect(196, 330, 74, 13);
  if (!state.flags.lanternTaken) drawLantern(ctx, 203, 392, 1.15, t, true);
  else { ctx.strokeStyle = '#4c3420'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(203, 352, 9, 0, Math.PI); ctx.stroke(); }
  chiliBasket(ctx, 435, 492, 1.05);
  chiliBasket(ctx, 520, 512, 0.8);
  // crates, a coiled rope and a drying net: a working dock, not a stage flat
  ctx.fillStyle = '#7c5228'; ctx.fillRect(56, 500, 74, 54);
  ctx.fillStyle = '#8a5f36'; ctx.fillRect(72, 462, 60, 42);
  ctx.strokeStyle = 'rgba(50,30,14,0.65)'; ctx.lineWidth = 3;
  ctx.strokeRect(56, 500, 74, 54); ctx.strokeRect(72, 462, 60, 42);
  ctx.beginPath(); ctx.moveTo(56, 500); ctx.lineTo(130, 554); ctx.moveTo(130, 500); ctx.lineTo(56, 554); ctx.stroke();
  ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 6;
  for (let r = 10; r <= 30; r += 10) { ctx.beginPath(); ctx.ellipse(612, 540, r + 12, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(190,230,220,0.55)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(252 + i * 16, 356);
    ctx.quadraticCurveTo(258 + i * 16, 404, 252 + i * 16, 452); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(250, 368 + i * 13);
    ctx.quadraticCurveTo(302, 376 + i * 13, 354, 368 + i * 13); ctx.stroke();
  }
  signPost(ctx, 1150, 408, ['DAWN', 'FERRY', '1 token'], '#f4c95d');
  winch(ctx, 715, 448, state.flags.netCut, state.flags.knotsCut, t);
  drawPak(ctx, 978, FLOOR, 1.02, t);
  leaves(ctx, 3);
}

export function paintMarket(ctx, state, t) {
  sky(ctx, '#4a7fa5', '#f2a49a', '#ffd9a0', 300, 300, 48);
  hills(ctx, 360, 'rgba(74,64,110,0.65)', 15, 62);
  birds(ctx, t, 'rgba(30,40,60,0.75)');
  river(ctx, 392, t, '#17586a', '#f0a878');
  // neighbour boats
  boat(ctx, 210, 470, 1.0, '#274b5c', '#e8a34c');
  canopy(ctx, 210, 442, 240, '#c2185b', '#f6e3c5');
  boat(ctx, 1120, 478, 1.05, '#3e5c2e', '#ffd166');
  canopy(ctx, 1120, 450, 250, '#e8871e', '#f6e3c5');
  // Laras's boat, centre stage
  boat(ctx, 720, 512, 1.7, '#6e2438', '#ffd166');
  canopy(ctx, 720, 462, 430, '#0e7c86', '#ffe9c4');
  ctx.fillStyle = '#4c3420'; ctx.fillRect(516, 462, 12, 74); ctx.fillRect(912, 462, 12, 74);
  if (state.flags.lanternGiven) drawLantern(ctx, 905, 492, 1.0, t, true);
  // stall counter with produce
  ctx.fillStyle = '#7c5228'; ctx.fillRect(560, 496, 330, 20);
  chiliBasket(ctx, 640, 462, 0.95);
  chiliBasket(ctx, 790, 466, 0.85);
  const r = rng(91);
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = ['#e8871e', '#f4c95d', '#7fb069'][i % 3];
    ctx.beginPath(); ctx.arc(700 + r() * 70, 486 - r() * 18, 8 + r() * 5, 0, Math.PI * 2); ctx.fill();
  }
  // string of small lanterns
  ctx.strokeStyle = 'rgba(60,40,20,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(60, 210); ctx.quadraticCurveTo(640, 300, 1220, 200); ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const x = 110 + i * 106;
    const y = 232 + Math.sin((i / 10) * Math.PI) * 34 - i * 1.4;
    drawLantern(ctx, x, y, 0.52, t + i, true);
  }
  signPost(ctx, 195, 420, ['FLOATING', 'GARDEN', '→ plant'], '#7fd4c9');
  drawLaras(ctx, 655, 500, 0.98, t);
  // boardwalk foreground
  const walk = ctx.createLinearGradient(0, 520, 0, 600);
  walk.addColorStop(0, '#8a5f36'); walk.addColorStop(1, '#54371c');
  ctx.fillStyle = walk; ctx.fillRect(0, 538, W, 72);
  ctx.strokeStyle = 'rgba(50,30,14,0.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(i * 86, 600); ctx.lineTo(i * 86 + 26, 538); ctx.stroke(); }
  leaves(ctx, 7);
}

export function paintCrossing(ctx, state, t) {
  sky(ctx, '#5b93b8', '#f7b8a0', '#ffe0ae', 640, 250, 62);
  hills(ctx, 350, 'rgba(74,64,110,0.55)', 21, 58);
  birds(ctx, t, 'rgba(30,40,60,0.7)');
  river(ctx, 386, t, '#1a6374', '#ffc98a');
  // floating garden raft, right
  ctx.save(); ctx.translate(1035, 492);
  ctx.fillStyle = '#5d4023';
  ctx.beginPath(); ctx.moveTo(-190, 26); ctx.lineTo(210, 26); ctx.lineTo(176, 66); ctx.lineTo(-156, 66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3e5c2e'; ctx.fillRect(-178, 8, 376, 24);
  const r = rng(55);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 9; i++) {
      const x = -160 + i * 40 + (row % 2) * 18;
      const y = 6 - row * 22;
      ctx.strokeStyle = '#4e9a3d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.quadraticCurveTo(x - 8, y - 8, x - 15, y - 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.quadraticCurveTo(x + 8, y - 10, x + 16, y - 16); ctx.stroke();
      ctx.fillStyle = row === 0 ? '#8fd45e' : '#5da244';
      ctx.beginPath(); ctx.ellipse(x - 14, y - 14, 11, 6, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 15, y - 16, 11, 6, 0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.flags.planted) {
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 14; i++) {
      const x = -150 + r() * 320, y = -46 + r() * 40;
      ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i));
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  signPost(ctx, 1180, 430, ['FLOATING', 'GARDEN'], '#8fd45e');
  // the ferry, centre, with both aboard
  const bobY = Math.sin(t * 1.3) * 4;
  boat(ctx, 470, 512 + bobY, 1.9, '#6e3b26', '#f4c95d');
  canopy(ctx, 470, 452 + bobY, 330, '#0e7c86', '#f6e3c5');
  drawPak(ctx, 375, 512 + bobY, 0.92, t);
  leaves(ctx, 13);
}

export function paintScene(ctx, state, t) {
  if (state.scene === 'market') paintMarket(ctx, state, t);
  else if (state.scene === 'crossing') paintCrossing(ctx, state, t);
  else paintDock(ctx, state, t);
}
