// Interface drawing for the Dawn Ferry: HUD, hotspot labels, dialogue box,
// inventory strip and the winch close-up. Text stays large and high-contrast
// so every screenshot reads at a glance, even shrunk.

import { W, H, drawLantern } from './art.js';
import { ITEMS, TITLE } from './story.js';

export const INV_Y = 636;
export const DLG_Y = 552;

function pill(ctx, x, y, w, h, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function drawHud(ctx, state) {
  ctx.save();
  pill(ctx, 18, 16, 332, 46, 'rgba(8,34,44,0.82)', 'rgba(255,217,138,0.65)');
  ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'left';
  ctx.font = '700 23px Georgia, serif';
  ctx.fillText(TITLE, 38, 47);
  const obj = state.objective;
  ctx.font = '600 19px system-ui, sans-serif';
  const w = Math.min(560, ctx.measureText(obj).width + 92);
  pill(ctx, W / 2 - w / 2, 16, w, 46, 'rgba(8,34,44,0.82)', 'rgba(127,212,201,0.7)');
  ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'left';
  ctx.fillText('Goal', W / 2 - w / 2 + 22, 46);
  ctx.fillStyle = '#f4fbfa';
  ctx.fillText(obj, W / 2 - w / 2 + 76, 46);
  pill(ctx, W - 212, 16, 88, 46, 'rgba(8,34,44,0.82)', 'rgba(255,255,255,0.35)');
  pill(ctx, W - 114, 16, 96, 46, 'rgba(8,34,44,0.82)', 'rgba(255,255,255,0.35)');
  ctx.fillStyle = '#f4fbfa'; ctx.textAlign = 'center'; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('Hint  H', W - 168, 46);
  ctx.fillText(state.muted ? 'Muted' : 'Mute  M', W - 66, 46);
  ctx.restore();
}

export function drawHotspots(ctx, state, hotspots, t) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const spot of hotspots) {
    const active = state.hover === spot.id || state.focused === spot.id;
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const pulse = 1 + Math.sin(t * 3.2 + cx) * 0.08;
    ctx.strokeStyle = active ? '#ffd166' : 'rgba(255,233,196,0.85)';
    ctx.lineWidth = active ? 4 : 2.6;
    ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.ellipse(cx, cy, (spot.w / 2) * pulse, (spot.h / 2) * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = active ? '#ffd166' : '#fff3cf';
    ctx.beginPath(); ctx.arc(cx, spot.y - 6, active ? 7 : 5.4, 0, Math.PI * 2); ctx.fill();
    if (active || state.showLabels) {
      ctx.font = '700 19px system-ui, sans-serif';
      const label = state.selectedItem ? `Use ${ITEMS[state.selectedItem].name} · ${spot.label.split('· ')[1] || spot.label}` : spot.label;
      const w = ctx.measureText(label).width + 34;
      const lx = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, cx));
      pill(ctx, lx - w / 2, spot.y - 48, w, 36, active ? 'rgba(90,52,8,0.94)' : 'rgba(8,34,44,0.88)', '#ffd98a');
      ctx.fillStyle = '#fff7e0';
      ctx.fillText(label, lx, spot.y - 23);
    }
  }
  ctx.restore();
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const { speaker, text, choices } = state.dialogue;
  ctx.save();
  const x = 26, y = DLG_Y, w = 1228, h = choices ? 148 : 84;
  const top = choices ? y - 72 : y;
  ctx.beginPath(); ctx.roundRect(x, top, w, h, 18);
  ctx.fillStyle = 'rgba(7,30,40,0.93)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.8)'; ctx.lineWidth = 2.4; ctx.stroke();
  // speaker portrait chip
  const colors = { 'Sinta': '#12808a', 'Pak Rawa': '#33477e', 'Ibu Laras': '#c2185b' };
  ctx.fillStyle = colors[speaker] || '#7c5228';
  ctx.beginPath(); ctx.arc(x + 44, top + 40, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#fff7e0'; ctx.textAlign = 'center';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText(speaker[0], x + 44, top + 49);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = '700 20px Georgia, serif';
  ctx.fillText(speaker, x + 86, top + 32);
  ctx.fillStyle = '#f7fbfb'; ctx.font = '500 22px system-ui, sans-serif';
  wrap(ctx, text, w - 120).slice(0, 2).forEach((line, i) => ctx.fillText(line, x + 86, top + 58 + i * 25));
  if (choices) {
    choices.forEach((choice, i) => {
      const cy = top + 96 + i * 0; // choices sit in a row under the line
      const cw = 384;
      const cx = x + 26 + i * (cw + 14);
      const active = state.hoverChoice === i;
      pill(ctx, cx, top + h - 46, cw, 36, active ? '#8a5a14' : 'rgba(255,255,255,0.12)', '#ffd98a');
      ctx.fillStyle = '#fff7e0'; ctx.textAlign = 'center';
      ctx.font = '600 16.5px system-ui, sans-serif';
      ctx.fillText(`${i + 1}. ${choice.text}`, cx + cw / 2, top + h - 22);
      void cy;
    });
  }
  ctx.restore();
}

export function drawItemIcon(ctx, id, cx, cy, s, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  if (id === 'seed') {
    ctx.fillStyle = '#bfe3d8';
    ctx.beginPath(); ctx.roundRect(-17, -14, 34, 38, 9); ctx.fill();
    ctx.fillStyle = '#8a5a24'; ctx.fillRect(-13, -24, 26, 11);
    ctx.fillStyle = '#5d8a4a';
    [[-7, 4], [6, 0], [0, 13], [9, 14], [-9, 15]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.ellipse(x, y, 6, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-10, 16); ctx.stroke();
  } else if (id === 'token') {
    const g = ctx.createRadialGradient(-6, -8, 4, 0, 0, 26);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#c98f2e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5f14'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#7c5228'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-9, 12); ctx.quadraticCurveTo(-2, -6, 8, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -13); ctx.lineTo(16, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 2); ctx.quadraticCurveTo(-14, -2, -15, -11); ctx.stroke();
  } else if (id === 'lantern') {
    drawLantern(ctx, 0, 2, 0.72, t, true);
  } else if (id === 'knife') {
    ctx.rotate(-0.7);
    ctx.fillStyle = '#f2e7f5';
    ctx.beginPath(); ctx.moveTo(-24, 6); ctx.quadraticCurveTo(8, -13, 30, -4);
    ctx.quadraticCurveTo(8, 7, -18, 11); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9a8d8'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#7e1040';
    ctx.beginPath(); ctx.roundRect(-40, 1, 20, 11, 5); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(-30, 6.5, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function inventorySlots(state) {
  return state.inventory.map((id, i) => ({ id, x: 330 + i * 128, y: INV_Y + 8, w: 116, h: 68 }));
}

export function drawInventory(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,26,36,0.96)';
  ctx.fillRect(0, INV_Y, W, H - INV_Y);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(0, INV_Y, W, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9c4'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText('Inventory', 30, INV_Y + 38);
  ctx.fillStyle = '#9fd8d2'; ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText(state.selectedItem ? `Using: ${ITEMS[state.selectedItem].name} — click a hotspot` : 'Click an object, then a hotspot', 30, INV_Y + 62);
  for (const slot of inventorySlots(state)) {
    const selected = state.selectedItem === slot.id;
    const hover = state.hoverItem === slot.id;
    ctx.beginPath(); ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 14);
    ctx.fillStyle = selected ? 'rgba(138,90,20,0.95)' : hover ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd166' : 'rgba(255,217,138,0.55)';
    ctx.lineWidth = selected ? 3.4 : 2; ctx.stroke();
    drawItemIcon(ctx, slot.id, slot.x + 34, slot.y + 34, 0.92, t);
    ctx.fillStyle = '#fff7e0'; ctx.textAlign = 'left';
    ctx.font = '700 16.5px system-ui, sans-serif';
    const name = ITEMS[slot.id].name.split(' ');
    name.forEach((word, i) => ctx.fillText(word, slot.x + 62, slot.y + 30 + i * 19));
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8d2'; ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText('← → walk · Tab hotspot · Enter use · H hint', W - 28, INV_Y + 44);
  ctx.restore();
}

export function drawWinchCloseup(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,22,30,0.72)'; ctx.fillRect(0, 0, W, H);
  const x = 340, y = 92, w = 600, h = 430;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 24);
  ctx.fillStyle = '#173d4a'; ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('The Tangled Winch', W / 2, y + 48);
  ctx.font = '500 20px system-ui, sans-serif'; ctx.fillStyle = '#cfeeea';
  ctx.fillText(`Cut the three glowing knots with the shell knife  ·  ${state.flags.knotsCut}/3 cut`, W / 2, y + 80);
  // big drum
  ctx.save(); ctx.translate(W / 2, y + 248);
  ctx.fillStyle = '#6e4a26'; ctx.beginPath(); ctx.arc(0, 0, 128, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5f30'; ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d3d20'; ctx.lineWidth = 9;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 122, Math.sin(a) * 122); ctx.stroke();
  }
  ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 13;
  for (let r = 34; r <= 78; r += 21) { ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.75); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(190,230,220,0.9)'; ctx.lineWidth = 3.4;
  let seed = 41;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    ctx.moveTo(-118 + rand() * 236, -110 + rand() * 220);
    ctx.quadraticCurveTo((rand() - 0.5) * 190, (rand() - 0.5) * 190, -118 + rand() * 236, -110 + rand() * 220);
    ctx.stroke();
  }
  knotPositions().forEach(([kx, ky], i) => {
    if (state.flags.knotsCut > i) {
      ctx.strokeStyle = '#8fd45e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(kx - 13, ky); ctx.lineTo(kx - 3, ky + 11); ctx.lineTo(kx + 15, ky - 13); ctx.stroke();
      return;
    }
    const pulse = 17 + Math.sin(t * 4 + i * 2) * 3;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(kx, ky, pulse, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.fillStyle = '#5a3a08'; ctx.font = '700 19px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), kx, ky + 7);
  });
  ctx.fillStyle = '#3c2a18'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  pill(ctx, W / 2 - 90, y + h - 58, 180, 42, 'rgba(255,255,255,0.12)', '#ffd98a');
  ctx.fillStyle = '#fff7e0'; ctx.font = '700 19px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Step back  Esc', W / 2, y + h - 30);
  ctx.restore();
}

export function knotPositions() {
  return [[-72, -58], [64, -76], [18, 72]];
}

export function drawEnding(ctx, state) {
  ctx.save();
  const x = 350, y = 96, w = 580, h = 262;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 26);
  ctx.fillStyle = 'rgba(7,34,44,0.94)'; ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9c4'; ctx.font = '700 40px Georgia, serif';
  ctx.fillText('Planted Before Sunrise', W / 2, y + 60);
  ctx.fillStyle = '#cfeeea'; ctx.font = '500 22px system-ui, sans-serif';
  ctx.fillText('Sinta crossed the river, freed the ferry,', W / 2, y + 104);
  ctx.fillText('and delivered the season on time.', W / 2, y + 132);
  const mins = Math.floor(state.elapsed / 60);
  const secs = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  ctx.fillStyle = '#ffd98a'; ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(`Time ${mins}:${secs}   ·   Hints used ${state.hintsUsed}   ·   Kindness remembered`, W / 2, y + 174);
  pill(ctx, W / 2 - 130, y + 196, 260, 48, '#8a5a14', '#ffd166');
  ctx.fillStyle = '#fff7e0'; ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Play again  R', W / 2, y + 227);
  ctx.restore();
}
