// Canvas art for the clockmaker's study: one dense room, drawn every frame.
export const W = 1280, H = 800;

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function box(c, x, y, w, h, fill, stroke, lw = 2, r = 6) {
  rr(c, x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
export function txt(c, s, x, y, size, color, align = 'center', weight = 'bold') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
export function sans(c, s, x, y, size, color, align = 'center', weight = 'bold') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

const BOOK_COLORS = ['#8c3b2e', '#2e5d8c', '#3f7a4a', '#b8862e', '#6b3f8c', '#a34a6b', '#2e7a7a', '#c25e33'];

export function drawRoom(c, s, t) {
  // Wall + wainscot + floor
  const wall = c.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, '#4a3626'); wall.addColorStop(0.6, '#5d4430'); wall.addColorStop(1, '#3d2c1e');
  c.fillStyle = wall; c.fillRect(0, 0, W, 624);
  c.fillStyle = 'rgba(255,214,150,0.05)';
  for (let x = 40; x < W; x += 90) c.fillRect(x, 0, 34, 500);
  c.fillStyle = '#2e2015'; c.fillRect(0, 498, W, 10);
  c.fillStyle = '#3a2a1b'; c.fillRect(0, 508, W, 116);
  for (let x = 24; x < W; x += 128) box(c, x, 520, 104, 92, null, 'rgba(0,0,0,0.35)', 2, 4);
  const floor = c.createLinearGradient(0, 624, 0, H);
  floor.addColorStop(0, '#6b4a2c'); floor.addColorStop(1, '#3f2a17');
  c.fillStyle = floor; c.fillRect(0, 624, W, H - 624);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(i * 140 - 60, 624); c.lineTo(i * 170 - 160, H); c.stroke(); }
  for (let y = 652; y < H; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }

  drawWindow(c, t);
  drawBookshelf(c, s);
  drawPainting(c, s);
  drawClock(c, s, t);
  drawSafe(c, s, t);
  drawDesk(c, s);
  drawDoor(c, s, t);
  drawRugAndPlant(c, s);
  drawLampGlow(c, t);
}

function drawWindow(c, t) {
  box(c, 452, 56, 168, 238, '#1b2a4a', '#241708', 8, 4);
  const sky = c.createLinearGradient(0, 56, 0, 294);
  sky.addColorStop(0, '#16264d'); sky.addColorStop(1, '#3a5a8c');
  c.fillStyle = sky; c.fillRect(460, 64, 152, 222);
  for (let i = 0; i < 26; i++) {
    const x = 468 + ((i * 53) % 140), y = 74 + ((i * 37) % 190);
    c.fillStyle = `rgba(255,255,230,${0.5 + 0.5 * Math.sin(t * 2 + i)})`;
    c.fillRect(x, y, 2.4, 2.4);
  }
  c.fillStyle = '#f4ead0'; c.beginPath(); c.arc(578, 104, 21, 0, 7); c.fill();
  c.fillStyle = '#22355e'; c.beginPath(); c.arc(568, 98, 18, 0, 7); c.fill();
  c.strokeStyle = '#241708'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(536, 60); c.lineTo(536, 290); c.moveTo(456, 176); c.lineTo(616, 176); c.stroke();
  // Curtains
  for (const x of [438, 606]) {
    c.fillStyle = '#7a2436';
    c.beginPath(); c.moveTo(x, 44); c.lineTo(x + 30, 44); c.lineTo(x + 20, 310); c.lineTo(x - 4, 310); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 3; i++) c.fillRect(x + 4 + i * 8, 48, 3, 256);
  }
  box(c, 444, 292, 184, 14, '#2e2015', '#170e05', 2, 3);
  txt(c, '☾', 536, 330, 22, '#cbb27a');
}

function drawBookshelf(c, s) {
  box(c, 36, 70, 252, 452, '#33220f', '#170e05', 5, 4);
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 96 + shelf * 106;
    box(c, 48, y + 78, 228, 12, '#241708', null, 0, 2);
    let x = 56;
    for (let i = 0; x < 252; i++) {
      const bw = 15 + ((i * 7 + shelf * 13) % 12);
      const bh = 58 + ((i * 11 + shelf * 5) % 18);
      if (!(shelf === 1 && i === 5 && s.flags.bookMoved)) {
        box(c, x, y + 78 - bh, bw, bh, BOOK_COLORS[(i + shelf * 3) % 8], 'rgba(0,0,0,0.4)', 1, 2);
        c.fillStyle = 'rgba(255,235,190,0.75)';
        c.fillRect(x + 3, y + 78 - bh + 8, bw - 6, 3);
        c.fillRect(x + 3, y + 78 - 14, bw - 6, 3);
      } else {
        box(c, x - 2, y + 30, bw + 6, 48, '#120b04', '#c9a44e', 2, 2);
        txt(c, '✦', x + bw / 2, y + 54, 20, '#ffd970');
      }
      x += bw + 3;
    }
  }
  // Symbol spines: sun / moon / star books glow faintly (dial clue, in plain sight)
  const syms = [['☀', 86], ['☾', 150], ['★', 214]];
  for (const [g, x] of syms) {
    c.fillStyle = 'rgba(255,205,90,0.20)'; c.beginPath(); c.arc(x, 150, 17, 0, 7); c.fill();
    txt(c, g, x, 150, 21, '#ffe9a8');
  }
  txt(c, '☀  ☾  ★', 162, 548, 20, '#e8cf96');
}

function drawPainting(c, s) {
  box(c, 650, 66, 196, 148, '#8a6a2a', '#4a360f', 5, 3);
  const g = c.createLinearGradient(0, 74, 0, 206);
  g.addColorStop(0, '#7fa6c9'); g.addColorStop(0.55, '#c9d9b8'); g.addColorStop(1, '#5d7a44');
  c.fillStyle = g; c.fillRect(660, 76, 176, 128);
  c.fillStyle = '#f7e8b0'; c.beginPath(); c.arc(700, 104, 17, 0, 7); c.fill();
  c.fillStyle = '#49663a';
  c.beginPath(); c.moveTo(660, 204); c.lineTo(730, 128); c.lineTo(790, 204); c.closePath(); c.fill();
  c.fillStyle = '#5d7f4a';
  c.beginPath(); c.moveTo(740, 204); c.lineTo(806, 140); c.lineTo(836, 204); c.closePath(); c.fill();
  // Roman numerals hidden in the frame corners — plain sight clue
  box(c, 706, 116, 84, 30, 'rgba(242,230,200,0.88)', '#8a6a2a', 2, 6);
  txt(c, 'VII · XXV', 748, 132, 19, '#3a2a10');
  if (s.flags.paintingTilted) {
    c.save(); c.translate(748, 140); c.rotate(-0.06); c.restore();
    txt(c, 'behind: “the hour the clock keeps”', 748, 232, 15, '#e8cf96');
  }
}

function drawClock(c, s, t) {
  box(c, 872, 58, 118, 466, '#3d2812', '#170e05', 5, 8);
  box(c, 884, 70, 94, 150, '#2a1a0a', '#c9a44e', 3, 6);
  c.fillStyle = '#f2e6c8'; c.beginPath(); c.arc(931, 145, 58, 0, 7); c.fill();
  c.strokeStyle = '#8a6a2a'; c.lineWidth = 4; c.beginPath(); c.arc(931, 145, 58, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.strokeStyle = '#4a360f'; c.lineWidth = i % 3 === 0 ? 4 : 2;
    c.beginPath();
    c.moveTo(931 + Math.sin(a) * 48, 145 - Math.cos(a) * 48);
    c.lineTo(931 + Math.sin(a) * 55, 145 - Math.cos(a) * 55);
    c.stroke();
  }
  // Stopped at 7:25 — the safe code, hiding in plain sight
  const hourA = ((7 + 25 / 60) / 12) * Math.PI * 2;
  const minA = (25 / 60) * Math.PI * 2;
  c.strokeStyle = '#2a1a0a'; c.lineCap = 'round';
  c.lineWidth = 7; c.beginPath(); c.moveTo(931, 145); c.lineTo(931 + Math.sin(hourA) * 34, 145 - Math.cos(hourA) * 34); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(931, 145); c.lineTo(931 + Math.sin(minA) * 48, 145 - Math.cos(minA) * 48); c.stroke();
  c.fillStyle = '#8a6a2a'; c.beginPath(); c.arc(931, 145, 6, 0, 7); c.fill();
  txt(c, '7:25', 931, 232, 17, '#e8cf96');
  // Pendulum cabinet
  box(c, 892, 252, 78, 196, 'rgba(20,12,4,0.85)', '#c9a44e', 2, 4);
  const swing = Math.sin(t * 2.4) * 0.32;
  const px = 931 + Math.sin(swing) * 150, py = 262 + Math.cos(swing) * 150;
  c.strokeStyle = '#c9a44e'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(931, 262); c.lineTo(px, py); c.stroke();
  const pg = c.createRadialGradient(px - 6, py - 6, 3, px, py, 24);
  pg.addColorStop(0, '#ffe9a8'); pg.addColorStop(1, '#a87f2e');
  c.fillStyle = pg; c.beginPath(); c.arc(px, py, 23, 0, 7); c.fill();
  box(c, 892, 462, 78, 44, s.flags.clockOpen ? '#120b04' : '#2a1a0a', '#8a6a2a', 2, 4);
  if (s.flags.clockOpen && !s.flags.gearTaken) txt(c, '⚙', 931, 484, 30, '#ffd970');
  else txt(c, s.flags.clockOpen ? '· empty ·' : '⚙ panel', 931, 484, 14, '#cbb27a');
}

function drawSafe(c, s, t) {
  box(c, 312, 384, 168, 168, '#39424e', '#141a20', 6, 10);
  box(c, 326, 398, 140, 140, s.flags.safeOpen ? '#0d1116' : '#46525f', '#20272f', 3, 8);
  if (s.flags.safeOpen) {
    c.fillStyle = 'rgba(255,215,110,0.16)'; c.fillRect(330, 402, 132, 132);
    if (!s.flags.goldKeyTaken) drawKey(c, 396, 452, 1.5, '#ffd970');
    txt(c, 'SAFE OPEN', 396, 516, 17, '#9fe8a8');
  } else {
    // Keypad on the safe door
    box(c, 348, 410, 96, 30, '#0d2b1e', '#69d98c', 2, 4);
    sans(c, s.keypadInput.padEnd(4, '·').split('').join(' '), 396, 426, 20, '#8dffb0');
    for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
      const x = 352 + col * 32, y = 448 + r * 30;
      box(c, x, y, 26, 24, '#232c35', '#57636f', 1.5, 4);
      sans(c, String(r * 3 + col + 1), x + 13, y + 13, 15, '#e8eef4');
    }
    txt(c, '🔒', 448, 426, 22, '#ffd970');
  }
  txt(c, 'WALL SAFE · KEYPAD', 396, 572, 15, '#d8c49a');
}

export function drawKey(c, x, y, scale, color) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.strokeStyle = color; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.arc(-14, 0, 9, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(-5, 0); c.lineTo(24, 0); c.stroke();
  c.beginPath(); c.moveTo(16, 0); c.lineTo(16, 9); c.moveTo(24, 0); c.lineTo(24, 11); c.stroke();
  c.restore();
}

function drawDesk(c, s) {
  box(c, 500, 470, 330, 26, '#4a3018', '#241708', 3, 3);
  box(c, 514, 496, 302, 128, '#402a14', '#241708', 3, 3);
  box(c, 528, 574, 88, 38, '#33220f', '#8a6a2a', 2, 3);
  box(c, 714, 574, 88, 38, '#33220f', '#8a6a2a', 2, 3);
  txt(c, '⚙', 572, 594, 22, '#c9a44e');
  txt(c, '🗝', 758, 594, 20, '#c9a44e');
  // Drawer (lock 1)
  box(c, 556, 502, 216, 62, s.flags.drawerOpen ? '#1c1206' : '#54381c', '#c9a44e', 3, 4);
  if (s.flags.drawerOpen) {
    if (!s.flags.driverTaken) txt(c, '🪛 screwdriver', 664, 533, 19, '#ffe9a8');
    else txt(c, 'note: “dial = shelf order”', 664, 533, 16, '#e8cf96');
  } else {
    txt(c, '🔒 desk drawer', 664, 533, 19, '#e8cf96');
  }
  // Desk clutter: lamp, papers, mug, candle, gears, books
  c.fillStyle = '#2e4a3a';
  c.beginPath(); c.moveTo(540, 470); c.lineTo(562, 420); c.lineTo(606, 420); c.lineTo(622, 470); c.closePath(); c.fill();
  c.fillStyle = '#ffd970'; c.beginPath(); c.arc(581, 452, 13, 0, 7); c.fill();
  box(c, 572, 466, 20, 8, '#1c2e24', null, 0, 2);
  box(c, 640, 446, 92, 24, '#efe4c8', '#b8a67e', 1.5, 2);
  c.strokeStyle = '#8a7a5a'; c.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(650, 454 + i * 6); c.lineTo(722, 454 + i * 6); c.stroke(); }
  txt(c, '☕', 758, 452, 26, '#fff');
  txt(c, '⚙ ⚙', 700, 424, 24, '#c9a44e');
  box(c, 636, 414, 66, 14, '#8c3b2e', null, 0, 2);
  box(c, 642, 400, 56, 14, '#2e5d8c', null, 0, 2);
  txt(c, '🕯', 806, 448, 26, '#fff');
}

function drawDoor(c, s, t) {
  const open = s.flags.doorOpen;
  box(c, 1030, 84, 196, 540, '#241708', '#0f0903', 6, 4);
  if (open) {
    const g = c.createLinearGradient(1038, 0, 1218, 0);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#ffb84e');
    c.fillStyle = g; c.fillRect(1038, 92, 180, 524);
    txt(c, '☀', 1128, 240, 72, '#fff7dd');
    txt(c, 'FREEDOM', 1128, 340, 30, '#7a4a10');
    txt(c, 'the door stands open', 1128, 380, 17, '#7a4a10');
  } else {
    box(c, 1042, 96, 172, 516, '#5d3d1e', '#2e1c0a', 4, 3);
    for (const [x, y, w, h] of [[1062, 120, 56, 150], [1140, 120, 56, 150], [1062, 300, 56, 150], [1140, 300, 56, 150]]) {
      box(c, x, y, w, h, '#4c3116', '#7a5526', 3, 3);
    }
    // Three lock badges down the door
    const locks = [
      ['1 · DRAWER', s.flags.drawerOpen],
      ['2 · KEYPAD SAFE', s.flags.safeOpen],
      ['3 · DIAL + GOLD KEY', s.flags.dialSolved],
    ];
    locks.forEach(([label, done], i) => {
      const y = 492 + i * 40;
      box(c, 1052, y, 152, 32, done ? 'rgba(46,110,60,0.92)' : 'rgba(30,18,8,0.92)', done ? '#69d98c' : '#c9a44e', 2, 8);
      sans(c, `${done ? '✓' : '🔒'} ${label}`, 1128, y + 17, 13, done ? '#c9ffd4' : '#ffe9a8');
    });
    // Dial on the door
    c.fillStyle = '#2a1a0a'; c.beginPath(); c.arc(1128, 352, 46, 0, 7); c.fill();
    c.strokeStyle = '#c9a44e'; c.lineWidth = 4; c.beginPath(); c.arc(1128, 352, 46, 0, 7); c.stroke();
    const syms = ['☀', '☾', '★', '◆', '●', '▲'];
    syms.forEach((g, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      txt(c, g, 1128 + Math.cos(a) * 32, 352 + Math.sin(a) * 32, 17, '#e8cf96');
    });
    txt(c, s.dial[s.dialPos] || '☀', 1128, 352, 26, '#ffd970');
    c.fillStyle = '#c9a44e'; c.beginPath(); c.arc(1058, 352, 9, 0, 7); c.fill();
    txt(c, 'EXIT', 1128, 122, 20, '#ffe9a8');
  }
}

function drawRugAndPlant(c, s) {
  // Rug (brass key under the corner)
  c.fillStyle = '#7a2436';
  c.beginPath();
  c.moveTo(330, 648); c.lineTo(880, 648); c.lineTo(960, 764); c.lineTo(250, 764); c.closePath(); c.fill();
  c.strokeStyle = '#c9a44e'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = 'rgba(255,220,150,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(370, 664); c.lineTo(850, 664); c.lineTo(912, 748); c.lineTo(300, 748); c.closePath(); c.stroke();
  txt(c, '✦ ✦ ✦', 605, 706, 24, 'rgba(255,220,150,0.65)');
  if (s.flags.rugLifted && !s.flags.brassTaken) drawKey(c, 360, 672, 1.3, '#ffd970');
  if (s.flags.rugLifted) txt(c, 'rug corner lifted!', 430, 640, 15, '#ffe9a8');
  // Plant + stool + crate clutter
  box(c, 120, 596, 64, 52, '#8c4a2e', '#5d2e18', 3, 4);
  c.strokeStyle = '#3f7a4a'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    c.beginPath(); c.moveTo(152, 600);
    c.quadraticCurveTo(152 + Math.cos(a) * 44, 600 + Math.sin(a) * 52, 152 + Math.cos(a) * 66, 600 + Math.sin(a) * 78);
    c.stroke();
  }
  txt(c, '🪴', 152, 578, 30, '#fff');
  box(c, 906, 640, 92, 74, '#6b4a2c', '#3a2512', 3, 4);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(906, 640); c.lineTo(998, 714); c.moveTo(998, 640); c.lineTo(906, 714); c.stroke();
  txt(c, '⚙', 952, 678, 34, '#c9a44e');
}

function drawLampGlow(c, t) {
  const flick = 0.10 + Math.sin(t * 7) * 0.012;
  const g = c.createRadialGradient(581, 452, 10, 581, 452, 340);
  g.addColorStop(0, `rgba(255,205,110,${flick + 0.10})`);
  g.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = g; c.fillRect(200, 80, 800, 720);
  const v = c.createRadialGradient(640, 400, 420, 640, 400, 900);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}

export const ITEM_ART = {
  brassKey: ['🗝', 'Brass key'],
  screwdriver: ['🪛', 'Screwdriver'],
  gear: ['⚙', 'Brass gear'],
  goldKey: ['🔑', 'Gold key'],
  note: ['📜', 'Torn note'],
  candle: ['🕯', 'Candle'],
};
