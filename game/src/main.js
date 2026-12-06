// Sinta and the Dawn Ferry — a complete point-and-click adventure.
// Click hotspots to look, talk and use; walk with mouse or arrow keys; solve
// the winch puzzle from the story (light for chilies, a knife for the net),
// pay the heron token, cross, and plant the seed jar before sunrise.

import { W, H, FLOOR, paintScene, drawSinta } from './art.js';
import { HOTSPOTS, LINES, CHOICES, OBJECTIVES, HINTS, ITEMS } from './story.js';
import { drawHud, drawHotspots, drawDialogue, drawInventory, drawWinchCloseup, drawEnding, inventorySlots, knotPositions } from './ui.js';
import { ensureAudio, toggleMute, isMuted, clickSound, talkSound, successSound, splashSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W; canvas.height = H;

function freshState() {
  return {
    scene: 'dock',
    x: 470, targetX: null, facing: 1, walkPhase: 0, walking: false,
    inventory: ['seed', 'token'],
    selectedItem: null,
    hover: null, focused: null, hoverItem: null, hoverChoice: -1,
    showLabels: true,
    objective: OBJECTIVES.start,
    dialogue: { speaker: LINES.opening[0], text: LINES.opening[1] },
    flags: {
      askedLantern: false, lanternTaken: false, lanternGiven: false,
      hasKnife: false, knotsCut: 0, netCut: false, paid: false, planted: false,
      offeredToken: false, knifeReturned: false,
    },
    closeup: false, ended: false, muted: false,
    hintsUsed: 0, hintIndex: 0, startedAt: performance.now(), elapsed: 0,
    pending: null,
  };
}

let state = freshState();
const params = new URLSearchParams(location.search);
applyShot(params.get('shot'));

function say(line, choices = null) {
  state.dialogue = { speaker: line[0], text: line[1], choices };
  statusEl.textContent = `${line[0]}: ${line[1]}`;
  talkSound();
}

function setObjective(key) { state.objective = OBJECTIVES[key]; }

function give(item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

function take(item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

function walkTo(x, pending) {
  state.targetX = Math.max(90, Math.min(1190, x));
  state.pending = pending || null;
}

function currentHotspots() {
  return (HOTSPOTS[state.scene] || []).filter((spot) => {
    if (spot.id === 'lantern' && state.flags.lanternTaken) return false;
    return true;
  });
}

function interact(id) {
  const f = state.flags;
  const item = state.selectedItem;
  state.selectedItem = null;
  if (state.ended) return;

  if (id === 'pak') {
    if (item === 'token') return payFare();
    if (f.netCut && !f.paid) { say(LINES.pakFare); return payFare(); }
    if (f.lanternTaken && !f.askedLantern && !f.lanternGiven) say(LINES.pakTookLantern, CHOICES.pak);
    else if (f.askedLantern && f.lanternGiven) say(LINES.pakRemembersKind, CHOICES.pak);
    else say(LINES.opening, CHOICES.pak);
    return;
  }
  if (id === 'winch') {
    if (f.netCut) { say(['Sinta', 'The rope runs smooth now. Pak Rawa is pretending not to smile.']); return; }
    if (item === 'knife' || f.hasKnife) {
      state.closeup = true;
      say(LINES.winchCut);
      return;
    }
    say(f.knotsCut ? LINES.winchNoKnife : LINES.winchLook);
    setObjective('jammed');
    return;
  }
  if (id === 'lantern') {
    f.lanternTaken = true;
    give('lantern');
    say(LINES.lanternTake);
    clickSound();
    if (!f.lanternGiven) setObjective('dark');
    return;
  }
  if (id === 'basket') { say(LINES.basketLook); return; }
  if (id === 'sign') { say(LINES.signRead); return; }
  if (id === 'market') {
    state.scene = 'market'; state.x = 180; state.targetX = null; state.facing = 1;
    say(LINES.larasDark);
    if (!f.lanternGiven && !f.hasKnife) setObjective('dark');
    splashSound();
    return;
  }
  if (id === 'dock') {
    state.scene = 'dock'; state.x = 1120; state.targetX = null; state.facing = -1;
    say(f.netCut ? ['Pak Rawa', 'Rope is free. Token, then we cross.'] : LINES.opening);
    return;
  }
  if (id === 'laras') {
    if (item === 'lantern' || (f.lanternTaken && !f.lanternGiven)) return giveLantern();
    if (item === 'knife' && f.netCut && !f.knifeReturned) {
      f.knifeReturned = true; take('knife'); say(LINES.larasKnifeBack); successSound(); return;
    }
    if (!f.lanternGiven) say(LINES.larasDark, CHOICES.laras);
    else say(['Ibu Laras', 'Cut that net, Sinta. The river is waiting and so is breakfast.'], CHOICES.laras);
    return;
  }
  if (id === 'stall') {
    if (item === 'lantern') return giveLantern();
    say(LINES.stallLook);
    return;
  }
  if (id === 'garden-sign') { say(LINES.gardenSign); return; }
  if (id === 'pak2') { say(LINES.crossingLine); return; }
  if (id === 'garden') {
    if (f.planted) { say(LINES.ending); return; }
    f.planted = true;
    take('seed');
    state.ended = true;
    state.elapsed = (performance.now() - state.startedAt) / 1000;
    setObjective('done');
    say(LINES.deliver);
    successSound(); splashSound();
    return;
  }
}

function giveLantern() {
  const f = state.flags;
  f.lanternGiven = true;
  take('lantern');
  f.hasKnife = true;
  give('knife');
  setObjective('knife');
  say(LINES.larasLit);
  successSound();
}

function payFare() {
  const f = state.flags;
  if (!f.netCut) { say(LINES.pakFareEarly); return; }
  if (f.paid) return;
  f.paid = true;
  take('token');
  state.scene = 'crossing';
  state.x = 560; state.targetX = null; state.facing = 1;
  setObjective('deliver');
  say(LINES.crossingLine);
  splashSound(); successSound();
}

function choose(choice) {
  const f = state.flags;
  clickSound();
  if (choice.id === 'ask-lantern') {
    f.askedLantern = true;
    say(LINES.pakAskLantern);
  } else if (choice.id === 'ask-winch') {
    say(LINES.pakNoKnife);
    setObjective('jammed');
  } else if (choice.id === 'pay') {
    payFare();
  } else if (choice.id === 'offer-token') {
    f.offeredToken = true;
    say(LINES.larasToken);
  } else if (choice.id === 'ask-need') {
    say(LINES.larasDark);
    setObjective('dark');
  } else if (choice.id === 'chat') {
    say(['Ibu Laras', 'Fierce chilies, sleepy seller. Light would fix one of those.']);
  }
}

function useHint() {
  const f = state.flags;
  let idx = 0;
  if (f.planted) idx = 5;
  else if (f.paid) idx = 5;
  else if (f.netCut) idx = 4;
  else if (f.hasKnife) idx = 3;
  else if (f.lanternTaken) idx = 2;
  else if (state.scene === 'market') idx = 2;
  else idx = Math.min(state.hintIndex, 1);
  state.hintIndex = idx + 1;
  state.hintsUsed++;
  say(['Hint', HINTS[idx]]);
}

function applyShot(shot) {
  if (!shot) return;
  state.showLabels = true;
  if (shot === 'market') {
    state.scene = 'market'; state.x = 400;
    state.flags.lanternTaken = true;
    give('lantern');
    setObjective('dark');
    state.dialogue = { speaker: LINES.larasDark[0], text: LINES.larasDark[1], choices: CHOICES.laras };
  } else if (shot === 'winch') {
    state.x = 560;
    state.flags.lanternTaken = true; state.flags.lanternGiven = true; state.flags.hasKnife = true;
    state.flags.knotsCut = 1;
    give('knife');
    state.closeup = true;
    setObjective('knife');
    state.dialogue = { speaker: LINES.winchCut[0], text: LINES.winchCut[1] };
  } else if (shot === 'end') {
    state.scene = 'crossing'; state.x = 560;
    state.flags.netCut = true; state.flags.paid = true; state.flags.planted = true;
    state.flags.lanternTaken = true; state.flags.lanternGiven = true;
    take('token'); take('seed'); give('knife');
    state.ended = true; state.elapsed = 214;
    setObjective('done');
    state.dialogue = { speaker: LINES.ending[0], text: LINES.ending[1] };
  } else {
    state.x = 345;
    state.hover = 'winch';
  }
}

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

function choiceAt(p) {
  if (!state.dialogue || !state.dialogue.choices) return -1;
  const top = 552 - 72;
  for (let i = 0; i < state.dialogue.choices.length; i++) {
    const cx = 26 + 26 + i * (384 + 14);
    const cy = top + 148 - 46;
    if (p.x >= cx && p.x <= cx + 384 && p.y >= cy && p.y <= cy + 36) return i;
  }
  return -1;
}

function hotspotAt(p) {
  const spots = currentHotspots();
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) return s;
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  const spot = hotspotAt(p);
  state.hover = spot ? spot.id : null;
  state.hoverChoice = choiceAt(p);
  const slot = inventorySlots(state).find((s) => p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h);
  state.hoverItem = slot ? slot.id : null;
  canvas.style.cursor = spot || slot || state.hoverChoice >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  canvas.focus();
  const p = toGame(event);
  if (state.ended) {
    if (p.x >= W / 2 - 130 && p.x <= W / 2 + 130 && p.y >= 292 && p.y <= 340) restart();
    return;
  }
  if (state.closeup) {
    const cx = W / 2, cy = 92 + 248;
    const knots = knotPositions();
    for (let i = 0; i < knots.length; i++) {
      if (state.flags.knotsCut > i) continue;
      const dx = p.x - (cx + knots[i][0]);
      const dy = p.y - (cy + knots[i][1]);
      if (dx * dx + dy * dy < 34 * 34) {
        state.flags.knotsCut = Math.max(state.flags.knotsCut, i + 1);
        clickSound();
        if (state.flags.knotsCut >= 3) {
          state.flags.netCut = true;
          state.closeup = false;
          setObjective('fare');
          say(['Sinta', 'The net falls away. The winch turns like it remembers how.']);
          successSound();
        } else {
          say(['Sinta', `Knot ${state.flags.knotsCut} cut. ${3 - state.flags.knotsCut} to go.`]);
        }
        return;
      }
    }
    if (p.y > 92 + 430 - 70) state.closeup = false;
    return;
  }
  if (p.y < 62 && p.x > W - 200) {
    if (p.x < W - 108) useHint();
    else { state.muted = toggleMute(); }
    return;
  }
  const choice = choiceAt(p);
  if (choice >= 0) { choose(state.dialogue.choices[choice]); return; }
  const slot = inventorySlots(state).find((s) => p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h);
  if (slot) {
    if (state.selectedItem === slot.id) {
      state.selectedItem = null;
      say(['Sinta', ITEMS[slot.id].blurb]);
    } else {
      state.selectedItem = slot.id;
      say(['Sinta', `${ITEMS[slot.id].name} selected. Click where to use it.`]);
    }
    clickSound();
    return;
  }
  const spot = hotspotAt(p);
  if (spot) {
    clickSound();
    if (Math.abs(state.x - spot.walkX) > 26 && state.scene !== 'crossing') {
      walkTo(spot.walkX, () => interact(spot.id));
    } else {
      state.facing = spot.x + spot.w / 2 >= state.x ? 1 : -1;
      interact(spot.id);
    }
    return;
  }
  if (p.y > 90 && p.y < 552) walkTo(p.x, null);
});

function restart() {
  state = freshState();
  say(LINES.opening);
}

const keys = new Set();
window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key.toLowerCase();
  if (key === 'tab') {
    event.preventDefault();
    const spots = currentHotspots();
    const idx = spots.findIndex((s) => s.id === state.focused);
    state.focused = spots[(idx + 1) % spots.length].id;
    return;
  }
  if ((key === 'enter' || key === ' ') && state.focused && !state.closeup) {
    event.preventDefault();
    const spot = currentHotspots().find((s) => s.id === state.focused);
    if (spot) walkTo(spot.walkX, () => interact(spot.id));
    return;
  }
  if (key === 'escape') { state.closeup = false; state.selectedItem = null; return; }
  if (key === 'h') { useHint(); return; }
  if (key === 'm') { state.muted = toggleMute(); return; }
  if (key === 'r' && state.ended) { restart(); return; }
  if (['1', '2', '3'].includes(key) && state.dialogue && state.dialogue.choices) {
    const choice = state.dialogue.choices[Number(key) - 1];
    if (choice) choose(choice);
    return;
  }
  keys.add(key);
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  let move = 0;
  if (keys.has('arrowleft') || keys.has('a')) move -= 1;
  if (keys.has('arrowright') || keys.has('d')) move += 1;
  if (move && !state.closeup && !state.ended) {
    state.targetX = null; state.pending = null;
    state.x = Math.max(90, Math.min(1190, state.x + move * 260 * dt));
    state.facing = move;
    state.walking = true;
    state.walkPhase += dt * 11;
  } else if (state.targetX !== null) {
    const dx = state.targetX - state.x;
    if (Math.abs(dx) < 6) {
      state.x = state.targetX; state.targetX = null; state.walking = false;
      const pending = state.pending; state.pending = null;
      if (pending) pending();
    } else {
      state.facing = dx > 0 ? 1 : -1;
      state.x += Math.sign(dx) * Math.min(Math.abs(dx), 320 * dt);
      state.walking = true;
      state.walkPhase += dt * 12;
    }
  } else {
    state.walking = false;
  }

  // letterbox fit
  const scale = Math.min(canvas.clientWidth / W, canvas.clientHeight / H) || 1;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(canvas.clientWidth * dpr);
  const bh = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#0a2530';
  ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  ctx.translate((canvas.clientWidth - W * scale) / 2, (canvas.clientHeight - H * scale) / 2);
  ctx.scale(scale, scale);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();

  paintScene(ctx, state, t);
  const feetY = state.scene === 'crossing' ? 520 + Math.sin(t * 1.3) * 4 : FLOOR;
  const charScale = state.scene === 'crossing' ? 0.92 : 1.12;
  drawSinta(ctx, state.x, feetY, charScale, state.walking ? state.walkPhase : 0, state.facing);
  if (!state.closeup && !state.ended) drawHotspots(ctx, state, currentHotspots(), t);
  drawHud(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state, t);
  if (state.closeup) drawWinchCloseup(ctx, state, t);
  if (state.ended) drawEnding(ctx, state);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void isMuted;
