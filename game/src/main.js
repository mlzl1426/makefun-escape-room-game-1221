// LOCKED IN THE CLOCKMAKER'S STUDY — a one-room escape game.
// Chain: rug → brass key → desk drawer (lock 1) → screwdriver → clock panel →
// gear; clock stopped at 7:25 + painting VII·XXV → keypad safe 0725 (lock 2) →
// gold key; shelf symbols ☀☾★ → door dial (lock 3) + gold key → escape.
import { W, H, drawRoom, box, txt, sans, drawKey, ITEM_ART } from './art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const SAFE_CODE = '0725';
const DIAL_SYMS = ['☀', '☾', '★', '◆', '●', '▲'];
const DIAL_ANSWER = ['☀', '☾', '★'];

function freshState() {
  return {
    mode: 'play', // play | keypad | dial | win
    startedAt: performance.now(),
    elapsed: 0,
    hintsUsed: 0,
    clicks: 0,
    inventory: [],
    selected: null,
    keypadInput: '',
    dial: ['◆', '◆', '◆'],
    dialPos: 0,
    message: 'Locked in! Click around the study — something here opens that door.',
    messageAt: 0,
    flags: {
      rugLifted: false, brassTaken: false, drawerOpen: false, driverTaken: false,
      bookMoved: false, paintingTilted: false, clockOpen: false, gearTaken: false,
      safeOpen: false, goldKeyTaken: false, dialSolved: false, doorOpen: false,
      gearPlaced: false,
    },
    hover: null,
    shake: 0,
    sparkles: [],
  };
}
let s = freshState();

function say(msg) {
  s.message = msg;
  s.messageAt = performance.now();
  statusEl.textContent = msg;
}
function give(item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
  burst(640, 690);
}
function has(item) { return s.inventory.includes(item); }
function locksDone() {
  return (s.flags.drawerOpen ? 1 : 0) + (s.flags.safeOpen ? 1 : 0) + (s.flags.dialSolved ? 1 : 0);
}
function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    s.sparkles.push({
      x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220 - 40,
      life: 0.9, glyph: ['✦', '★', '✧'][i % 3],
    });
  }
}

// Hotspots in logical 1280x800 coordinates.
const HOTSPOTS = [
  { id: 'books', x: 36, y: 70, w: 252, h: 452, label: 'Bookshelf — ☀ ☾ ★ spines' },
  { id: 'safe', x: 312, y: 384, w: 168, h: 168, label: 'Wall safe · keypad' },
  { id: 'window', x: 438, y: 44, w: 196, h: 262, label: 'Barred window' },
  { id: 'painting', x: 650, y: 66, w: 196, h: 148, label: 'Painting — VII · XXV' },
  { id: 'desk', x: 500, y: 396, w: 330, h: 168, label: 'Desk & drawer 🔒' },
  { id: 'clock', x: 872, y: 58, w: 118, h: 466, label: 'Grandfather clock — stopped 7:25' },
  { id: 'door', x: 1030, y: 84, w: 196, h: 540, label: 'Exit door — 3 locks' },
  { id: 'rug', x: 280, y: 640, w: 640, h: 128, label: 'Patterned rug' },
  { id: 'plant', x: 84, y: 520, w: 140, h: 140, label: 'Potted plant' },
];

function interact(id) {
  const f = s.flags;
  if (id === 'rug') {
    if (!f.rugLifted) { f.rugLifted = true; say('Under the rug corner — a brass key, hiding in plain sight! Click it again to take it.'); burst(360, 672); }
    else if (!f.brassTaken) { f.brassTaken = true; give('brassKey'); say('🗝 Brass key added to inventory. Select it, then click the desk drawer.'); }
    else say('Just dust and a very smug rug pattern now.');
  } else if (id === 'desk') {
    if (!f.drawerOpen) {
      if (s.selected === 'brassKey' || has('brassKey')) {
        f.drawerOpen = true; s.selected = null; burst(664, 533);
        say('🔓 LOCK 1 OPEN! Inside the drawer: a screwdriver and a torn note.');
      } else say('🔒 Desk drawer is locked. A small brass key would fit…');
    } else if (!f.driverTaken) {
      f.driverTaken = true; give('screwdriver'); give('note');
      say('🪛 Screwdriver + 📜 note taken. Note: “the dial follows the shelf order.”');
    } else say('Drawer empty. The note said: dial = shelf order ☀ ☾ ★.');
  } else if (id === 'clock') {
    if (!f.clockOpen) {
      if (has('screwdriver')) {
        f.clockOpen = true; burst(931, 484);
        say('The screwdriver opens the clock panel — a brass gear inside!');
      } else say('The clock stopped at 7:25. Its base panel is screwed shut. 🪛 needed.');
    } else if (!f.gearTaken) {
      f.gearTaken = true; give('gear');
      say('⚙ Brass gear taken. It might fit the door mechanism… after the dial.');
    } else say('Tick… no. Still 7:25. Some hours matter more than others.');
  } else if (id === 'painting') {
    f.paintingTilted = true;
    say('The frame is carved VII · XXV — and behind it: “the hour the clock keeps.”');
  } else if (id === 'books') {
    if (!f.bookMoved) {
      f.bookMoved = true; burst(150, 220);
      say('One book slides back — three spines glow: ☀ then ☾ then ★. Remember the order!');
    } else say('Shelf order: ☀ sun, ☾ moon, ★ star. The door dial will want that.');
  } else if (id === 'safe') {
    if (!f.safeOpen) { s.mode = 'keypad'; say('Keypad safe. Four digits — the room itself is the clue.'); }
    else if (!f.goldKeyTaken) {
      f.goldKeyTaken = true; give('goldKey'); burst(396, 452);
      say('🔑 GOLD KEY taken! Now the door: dial first, then this key.');
    } else say('Safe empty. 0725 — the stopped hour, of course.');
  } else if (id === 'door') {
    if (!f.dialSolved) { s.mode = 'dial'; say('Door dial: set three symbols in shelf order, then TURN.'); }
    else if (!f.doorOpen) {
      if (has('goldKey') && has('gear')) {
        f.doorOpen = true; s.mode = 'win';
        s.elapsed = (performance.now() - s.startedAt) / 1000;
        burst(1128, 320);
        say('☀ YOU ESCAPED the clockmaker’s study!');
      } else if (!has('goldKey')) say('Dial solved, but the keyhole wants a 🔑 gold key (try the safe).');
      else say('The mechanism grinds — a ⚙ gear is missing (try the clock panel).');
    }
  } else if (id === 'window') {
    say('Barred, three floors up, moonlit. The door is the way out.');
  } else if (id === 'plant') {
    if (!has('candle')) { give('candle'); say('🕯 A candle was tucked in the plant pot. Cozy, if not useful.'); }
    else say('The plant judges you silently. Fair.');
  }
}

function hint() {
  s.hintsUsed++;
  const f = s.flags;
  if (!f.brassTaken) say('Hint: lift the rug corner — clockmakers hide keys in plain sight.');
  else if (!f.drawerOpen) say('Hint: select the brass key, click the desk drawer.');
  else if (!f.driverTaken) say('Hint: take the screwdriver from the open drawer.');
  else if (!f.clockOpen) say('Hint: the screwdriver opens the clock base panel.');
  else if (!f.safeOpen) say('Hint: clock 7:25 + painting VII·XXV → safe code 0725.');
  else if (!f.goldKeyTaken) say('Hint: take the gold key from the safe.');
  else if (!f.dialSolved) say('Hint: door dial = shelf order ☀ ☾ ★.');
  else say('Hint: click the door with gear + gold key in inventory.');
}

// ---------- rendering ----------
function fmtTime(sec) {
  const m = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function drawHUD(t) {
  box(ctx, 0, 0, W, 54, 'rgba(16,10,5,0.92)', '#c9a44e', 2, 0);
  txt(ctx, "🔒 LOCKED IN THE CLOCKMAKER'S STUDY", 18, 28, 21, '#ffe9a8', 'left');
  const elapsed = s.mode === 'win' ? s.elapsed : (performance.now() - s.startedAt) / 1000;
  sans(ctx, `⏱ ${fmtTime(elapsed)}`, 806, 28, 20, '#e8eef4');
  // Lock progress pips
  for (let i = 0; i < 3; i++) {
    const done = i < locksDone();
    box(ctx, 884 + i * 92, 10, 84, 34, done ? '#2e6e3c' : '#3a2a1b', done ? '#69d98c' : '#c9a44e', 2, 8);
    sans(ctx, `${done ? '✓' : '🔒'} LOCK ${i + 1}`, 926 + i * 92, 28, 15, done ? '#c9ffd4' : '#ffe9a8');
  }
  box(ctx, 1172, 10, 92, 34, '#54381c', '#c9a44e', 2, 8);
  sans(ctx, '💡 HINT', 1218, 28, 16, '#ffe9a8');
}

function drawInventory() {
  box(ctx, 0, 712, W, 88, 'rgba(16,10,5,0.94)', '#c9a44e', 2, 0);
  txt(ctx, '🎒 INVENTORY', 92, 750, 19, '#ffe9a8');
  sans(ctx, 'click item → click target', 92, 774, 12, '#cbb27a');
  sans(ctx, 'keys 1-6 · H hint', 92, 791, 12, '#cbb27a');
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 196 + i * 108, y = 722;
    const item = s.inventory[i];
    const sel = item && s.selected === item;
    box(ctx, x, y, 98, 68, sel ? '#6b4a14' : '#2a1d10', sel ? '#ffd970' : '#8a6a2a', sel ? 3.5 : 2, 10);
    if (item) {
      const [glyph, name] = ITEM_ART[item];
      txt(ctx, glyph, x + 49, y + 26, 30, '#fff');
      sans(ctx, name, x + 49, y + 55, 13, sel ? '#ffe9a8' : '#e8cf96');
      sans(ctx, String(i + 1), x + 12, y + 13, 12, '#cbb27a');
    } else {
      txt(ctx, '·', x + 49, y + 34, 26, 'rgba(203,178,122,0.4)');
    }
  }
  // Objective tracker, right side
  const f = s.flags;
  const goals = [
    ['Drawer', f.drawerOpen], ['Keypad safe', f.safeOpen], ['Dial + escape', f.doorOpen],
  ];
  goals.forEach(([label, done], i) => {
    sans(ctx, `${done ? '✓' : '○'} ${label}`, 1188, 736 + i * 22, 15, done ? '#9fe8a8' : '#e8cf96', 'right');
  });
}

function drawMessage() {
  box(ctx, 190, 60, 900, 44, 'rgba(20,13,6,0.90)', '#c9a44e', 2, 12);
  sans(ctx, s.message, 640, 83, 18.5, '#fff3d6');
}

function drawHover() {
  if (!s.hover || s.mode !== 'play') return;
  const h = HOTSPOTS.find((x) => x.id === s.hover);
  if (!h) return;
  ctx.strokeStyle = 'rgba(255,217,112,0.9)'; ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.strokeRect(h.x + 3, h.y + 3, h.w - 6, h.h - 6);
  ctx.setLineDash([]);
  const w = ctx.measureText(h.label).width + 90;
  box(ctx, Math.min(h.x + h.w / 2 - w / 2, W - w - 8), Math.max(112, h.y - 40), w, 32, 'rgba(20,13,6,0.94)', '#ffd970', 2, 9);
  sans(ctx, `👆 ${h.label}`, Math.min(h.x + h.w / 2, W - w / 2 - 8), Math.max(129, h.y - 23), 16, '#ffe9a8');
}

function drawKeypad() {
  ctx.fillStyle = 'rgba(8,5,2,0.62)'; ctx.fillRect(0, 0, W, H);
  box(ctx, 400, 120, 480, 520, '#232c35', '#8a97a5', 5, 18);
  txt(ctx, '🔐 WALL SAFE — KEYPAD', 640, 168, 30, '#ffe9a8');
  sans(ctx, 'clue hidden in plain sight: the stopped clock + the painting', 640, 202, 16, '#c8d4de');
  box(ctx, 480, 226, 320, 64, '#0d2b1e', '#69d98c', 3, 10);
  sans(ctx, s.keypadInput.padEnd(4, '·').split('').join('   '), 640, 260, 38, '#8dffb0');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '⏎'];
  keys.forEach((k, i) => {
    const x = 490 + (i % 3) * 106, y = 312 + Math.floor(i / 3) * 72;
    const enter = k === '⏎';
    box(ctx, x, y, 94, 60, enter ? '#2e6e3c' : '#39424e', enter ? '#69d98c' : '#8a97a5', 2.5, 12);
    sans(ctx, k, x + 47, y + 31, 27, '#f2f6fa');
  });
  sans(ctx, 'type digits on your keyboard too · Esc to step back', 640, 612, 15, '#c8d4de');
}

function drawDial() {
  ctx.fillStyle = 'rgba(8,5,2,0.62)'; ctx.fillRect(0, 0, W, H);
  box(ctx, 340, 130, 600, 500, '#3a2812', '#c9a44e', 5, 18);
  txt(ctx, '⚙ DOOR DIAL — THREE SYMBOLS', 640, 182, 30, '#ffe9a8');
  sans(ctx, 'the bookshelf spines remember the order: ☀ ☾ ★', 640, 216, 17, '#e8cf96');
  s.dial.forEach((sym, i) => {
    const x = 470 + i * 170, y = 330;
    ctx.fillStyle = i === s.dialPos ? '#54381c' : '#2a1a0a';
    ctx.beginPath(); ctx.arc(x, y, 66, 0, 7); ctx.fill();
    ctx.strokeStyle = i === s.dialPos ? '#ffd970' : '#c9a44e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 66, 0, 7); ctx.stroke();
    txt(ctx, sym, x, y, 52, '#ffe9a8');
    sans(ctx, '▲ click ▲', x, y + 92, 15, '#cbb27a');
    sans(ctx, ['FIRST', 'SECOND', 'THIRD'][i], x, y - 92, 15, '#cbb27a');
  });
  box(ctx, 520, 486, 240, 62, '#2e6e3c', '#69d98c', 3, 14);
  sans(ctx, '⚙ TURN THE DIAL', 640, 518, 22, '#eaffea');
  sans(ctx, 'click a wheel to spin it · Esc to step back', 640, 592, 15, '#cbb27a');
}

function drawWin(t) {
  ctx.fillStyle = 'rgba(30,18,4,0.45)'; ctx.fillRect(0, 0, W, H);
  box(ctx, 330, 170, 620, 420, 'rgba(28,18,7,0.96)', '#ffd970', 4, 20);
  txt(ctx, '☀ YOU ESCAPED! ☀', 640, 238, 48, '#ffd970');
  txt(ctx, "out of the clockmaker's study", 640, 286, 22, '#e8cf96');
  const score = Math.max(100, 3000 - Math.floor(s.elapsed) * 5 - s.hintsUsed * 150 - s.clicks * 2);
  sans(ctx, `⏱ time  ${fmtTime(s.elapsed)}      💡 hints  ${s.hintsUsed}      👆 clicks  ${s.clicks}`, 640, 348, 21, '#fff3d6');
  sans(ctx, `🏆 SCORE  ${score}`, 640, 402, 36, '#9fe8a8');
  sans(ctx, '🔓 drawer   🔓 keypad safe 0725   🔓 dial ☀☾★ + gold key', 640, 452, 18, '#e8cf96');
  box(ctx, 510, 488, 260, 58, '#2e6e3c', '#69d98c', 3, 14);
  sans(ctx, '↻ PLAY AGAIN', 640, 518, 23, '#eaffea');
}

function drawSparkles(dt) {
  s.sparkles = s.sparkles.filter((p) => p.life > 0);
  for (const p of s.sparkles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    txt(ctx, p.glyph, p.x, p.y, 22, '#ffd970');
  }
  ctx.globalAlpha = 1;
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const t = now / 1000;
  ctx.save();
  if (s.shake > 0) {
    s.shake -= dt;
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
  }
  drawRoom(ctx, s, t);
  drawHover();
  drawSparkles(dt);
  drawMessage();
  drawHUD(t);
  drawInventory();
  if (s.mode === 'keypad') drawKeypad();
  if (s.mode === 'dial') drawDial();
  if (s.mode === 'win') drawWin(t);
  ctx.restore();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toLogical(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
}
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
}
addEventListener('resize', resize);
resize();

function pressKeypad(k) {
  if (k === '⌫') s.keypadInput = s.keypadInput.slice(0, -1);
  else if (k === '⏎') {
    if (s.keypadInput === SAFE_CODE) {
      s.flags.safeOpen = true; s.mode = 'play'; burst(396, 452);
      say('🔓 LOCK 2 OPEN! 0725 — the hour the clock keeps. A gold key glints inside!');
    } else {
      s.shake = 0.35; s.keypadInput = '';
      say('✗ Wrong code. Look at the clock… and the painting frame.');
    }
  } else if (/^[0-9]$/.test(k) && s.keypadInput.length < 4) s.keypadInput += k;
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toLogical(ev);
  const h = HOTSPOTS.find((x) => p.x >= x.x && p.x <= x.x + x.w && p.y >= x.y && p.y <= x.y + x.h);
  s.hover = h ? h.id : null;
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toLogical(ev);
  s.clicks++;
  if (s.mode === 'win') {
    if (p.x >= 510 && p.x <= 770 && p.y >= 488 && p.y <= 546) { s = freshState(); say('Locked in again! The clock still says 7:25…'); }
    return;
  }
  if (s.mode === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '⏎'];
    keys.forEach((k, i) => {
      const x = 490 + (i % 3) * 106, y = 312 + Math.floor(i / 3) * 72;
      if (p.x >= x && p.x <= x + 94 && p.y >= y && p.y <= y + 60) pressKeypad(k);
    });
    if (p.x < 400 || p.x > 880 || p.y < 120 || p.y > 640) s.mode = 'play';
    return;
  }
  if (s.mode === 'dial') {
    s.dial.forEach((sym, i) => {
      const x = 470 + i * 170, y = 330;
      if (Math.hypot(p.x - x, p.y - y) < 78) {
        s.dialPos = i;
        s.dial[i] = DIAL_SYMS[(DIAL_SYMS.indexOf(s.dial[i]) + 1) % DIAL_SYMS.length];
      }
    });
    if (p.x >= 520 && p.x <= 760 && p.y >= 486 && p.y <= 548) {
      if (s.dial.join('') === DIAL_ANSWER.join('')) {
        s.flags.dialSolved = true; s.mode = 'play'; burst(1128, 352);
        say('🔓 LOCK 3 — dial solved ☀☾★! Now click the door with gear + gold key.');
      } else {
        s.shake = 0.35;
        say('✗ The dial grinds and resets. Shelf order: ☀ ☾ ★.');
      }
    }
    if (p.x < 340 || p.x > 940 || p.y < 130 || p.y > 630) s.mode = 'play';
    return;
  }
  // HUD hint button
  if (p.x >= 1172 && p.x <= 1264 && p.y >= 10 && p.y <= 44) { hint(); return; }
  // Inventory slots
  if (p.y >= 712) {
    for (let i = 0; i < 6; i++) {
      const x = 196 + i * 108;
      if (p.x >= x && p.x <= x + 98 && s.inventory[i]) {
        s.selected = s.selected === s.inventory[i] ? null : s.inventory[i];
        say(s.selected ? `${ITEM_ART[s.selected][0]} ${ITEM_ART[s.selected][1]} selected — click where to use it.` : 'Item put away.');
        return;
      }
    }
    return;
  }
  const h = [...HOTSPOTS].reverse().find((x) => p.x >= x.x && p.x <= x.x + x.w && p.y >= x.y && p.y <= x.y + x.h);
  if (h) interact(h.id);
});

addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { if (s.mode !== 'win') s.mode = 'play'; return; }
  if (s.mode === 'keypad') {
    if (/^[0-9]$/.test(ev.key)) pressKeypad(ev.key);
    else if (ev.key === 'Backspace') pressKeypad('⌫');
    else if (ev.key === 'Enter') pressKeypad('⏎');
    return;
  }
  if (ev.key === 'h' || ev.key === 'H') hint();
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= 6 && s.inventory[n - 1]) {
    s.selected = s.inventory[n - 1];
    say(`${ITEM_ART[s.selected][0]} ${ITEM_ART[s.selected][1]} selected.`);
  }
  if (s.mode === 'win' && (ev.key === 'r' || ev.key === 'R')) s = freshState();
});

// Screenshot presets (?shot=cover|keypad|dial|win) — real states, mid-escape.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover' || shot === 'keypad' || shot === 'dial' || shot === 'win') {
  s.flags.rugLifted = true; s.flags.brassTaken = true;
  s.flags.drawerOpen = true; s.flags.driverTaken = true;
  s.flags.bookMoved = true; s.flags.paintingTilted = true;
  s.flags.clockOpen = true; s.flags.gearTaken = true;
  s.inventory = ['brassKey', 'screwdriver', 'gear', 'note', 'candle'];
  s.selected = 'gear';
  s.startedAt = performance.now() - 154000;
  s.clicks = 23;
  if (shot === 'cover') {
    s.keypadInput = '072';
    say('🔓 Lock 1 open! Clock stopped at 7:25, painting VII·XXV — the safe code is hiding in plain sight…');
    burst(664, 500); burst(931, 484);
  }
  if (shot === 'keypad') {
    s.mode = 'keypad'; s.keypadInput = '0725';
    say('Keypad safe: four digits — the stopped clock (7:25) is the clue.');
  }
  if (shot === 'dial' || shot === 'win') {
    s.flags.safeOpen = true; s.flags.goldKeyTaken = true;
    s.inventory.push('goldKey'); s.selected = 'goldKey';
    s.dial = ['☀', '☾', '★'];
    if (shot === 'dial') {
      s.mode = 'dial';
      say('🔓 Locks 1+2 open! Door dial in shelf order ☀ ☾ ★ — turn it!');
    } else {
      s.flags.dialSolved = true; s.flags.doorOpen = true;
      s.mode = 'win'; s.elapsed = 214; s.hintsUsed = 1;
      say('☀ YOU ESCAPED the clockmaker’s study!');
      burst(1128, 320); burst(640, 300);
    }
  }
}

say(s.message);
requestAnimationFrame(frame);
