// room.js — paints the whole archive in one frame: lamplight, ledgers,
// a stopped clock, a plaque, a safe, and the door with its three locks.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const BOOK_COLORS = ["#7a3b2e", "#2e5a4c", "#31456e", "#8a6a2f", "#5d2f4e", "#74604a", "#274156", "#6e2f35", "#3f5a2a", "#93703c"];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function woodPanel(ctx, x, y, w, h, base, dark) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, base);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function drawBookcase(ctx, x, y, w, h, seed) {
  const rand = seeded(seed);
  woodPanel(ctx, x, y, w, h, "#4c3420", "#2c1d10");
  const shelves = 5;
  const shelfH = (h - 24) / shelves;
  for (let s = 0; s < shelves; s += 1) {
    const sy = y + 12 + s * shelfH;
    ctx.fillStyle = "#1d1208";
    ctx.fillRect(x + 10, sy, w - 20, shelfH - 8);
    let bx = x + 16;
    while (bx < x + w - 34) {
      const bw = 13 + rand() * 16;
      const bh = shelfH - 20 - rand() * 14;
      const by = sy + shelfH - 10 - bh;
      ctx.fillStyle = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = "rgba(255,220,150,.55)";
      ctx.fillRect(bx + 2, by + 7, bw - 4, 2);
      ctx.fillRect(bx + 2, by + bh - 12, bw - 4, 2);
      if (rand() < 0.12) { // a leaning ledger
        ctx.save();
        ctx.translate(bx + bw, by + bh);
        ctx.rotate(-0.16);
        ctx.fillStyle = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
        ctx.fillRect(0, -bh, bw * 0.8, bh);
        ctx.restore();
        bx += bw * 1.7;
      } else {
        bx += bw + 2.5;
      }
    }
    ctx.fillStyle = "#5d4026";
    ctx.fillRect(x + 8, sy + shelfH - 10, w - 16, 7);
  }
  ctx.fillStyle = "#6e4f2d";
  ctx.fillRect(x - 4, y - 8, w + 8, 14);
}

function drawClock(ctx, cx, cy, r, t) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.6)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = "#3c2814";
  ctx.beginPath(); ctx.arc(cx, cy, r + 13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const face = ctx.createRadialGradient(cx - 18, cy - 22, 10, cx, cy, r);
  face.addColorStop(0, "#f7ead0");
  face.addColorStop(1, "#d9c096");
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#3a2a16";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 19), cy + Math.sin(a) * (r - 19));
  });
  // Stopped at 11:47 — the archive's sleeping hour.
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#241708"; ctx.lineCap = "round";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * r * 0.78, cy + Math.sin(minA) * r * 0.78); ctx.stroke();
  ctx.fillStyle = "#8a6a2f";
  ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
  // pendulum case below, still as a held breath
  woodPanel(ctx, cx - 26, cy + r + 10, 52, 92, "#4c3420", "#2c1d10");
  ctx.fillStyle = "rgba(190,220,235,.16)";
  ctx.fillRect(cx - 18, cy + r + 18, 36, 76);
  ctx.strokeStyle = "#c9a24f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + r + 20); ctx.lineTo(cx + Math.sin(t * 0.0004) * 1.5, cy + r + 78); ctx.stroke();
  ctx.fillStyle = "#d9a94f";
  ctx.beginPath(); ctx.arc(cx + Math.sin(t * 0.0004) * 1.5, cy + r + 84, 11, 0, Math.PI * 2); ctx.fill();
}

function drawWindow(ctx, x, y, w, h) {
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, "#16233d");
  sky.addColorStop(1, "#2c4468");
  ctx.fillStyle = sky;
  roundRect(ctx, x, y, w, h, 60); ctx.fill();
  const rand = seeded(77);
  ctx.fillStyle = "rgba(255,246,220,.9)";
  for (let i = 0; i < 42; i += 1) {
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.fillRect(x + 12 + rand() * (w - 24), y + 12 + rand() * (h - 24), 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#f4e9c8";
  ctx.beginPath(); ctx.arc(x + w - 42, y + 46, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d2c49";
  ctx.beginPath(); ctx.arc(x + w - 32, y + 40, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3c2814"; ctx.lineWidth = 9;
  roundRect(ctx, x, y, w, h, 60); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y + h * 0.52); ctx.lineTo(x + w - 6, y + h * 0.52); ctx.stroke();
  // moonlight spill
  const spill = ctx.createLinearGradient(x, y + h, x + 190, y + h + 260);
  spill.addColorStop(0, "rgba(170,200,240,.20)");
  spill.addColorStop(1, "rgba(170,200,240,0)");
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h); ctx.lineTo(x + w - 10, y + h);
  ctx.lineTo(x + w + 150, y + h + 270); ctx.lineTo(x - 40, y + h + 270);
  ctx.closePath(); ctx.fill();
}

function drawDesk(ctx, state, t) {
  // desk body
  woodPanel(ctx, 340, 452, 430, 26, "#6e4a28", "#4a3018");
  woodPanel(ctx, 356, 478, 120, 128, "#54381e", "#38240f");
  woodPanel(ctx, 636, 478, 118, 128, "#54381e", "#38240f");
  // left drawers
  for (let i = 0; i < 3; i += 1) {
    woodPanel(ctx, 368, 490 + i * 38, 96, 30, "#63431f", "#452b12");
    ctx.fillStyle = "#d9a94f";
    ctx.beginPath(); ctx.arc(416, 505 + i * 38, 5, 0, Math.PI * 2); ctx.fill();
  }
  // the keypad drawer (right pedestal)
  const open = state.drawerOpen;
  woodPanel(ctx, 648, 490, 94, 52, open ? "#2a1a0c" : "#63431f", open ? "#1d1208" : "#452b12");
  if (open) {
    ctx.fillStyle = "#f3e5cf";
    ctx.fillRect(660, 512, 70, 22);
    ctx.fillStyle = "#7a3b2e";
    ctx.font = "11px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("catalogue", 695, 527);
    ctx.strokeStyle = "#d9a94f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(648, 542); ctx.lineTo(742, 542); ctx.stroke();
  } else {
    ctx.fillStyle = "#17100a";
    roundRect(ctx, 672, 500, 46, 30, 5); ctx.fill();
    ctx.fillStyle = "#ffd98a";
    for (let r = 0; r < 2; r += 1) for (let c = 0; c < 3; c += 1) {
      ctx.beginPath(); ctx.arc(682 + c * 13, 509 + r * 12, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = "#d9a94f";
  ctx.beginPath(); ctx.arc(695, 560, 6, 0, Math.PI * 2); ctx.fill();
  // papers, ink, stacked ledgers on top
  ctx.save();
  ctx.translate(560, 448); ctx.rotate(-0.05);
  ctx.fillStyle = "#efe3c8"; ctx.fillRect(-52, -8, 104, 16);
  ctx.strokeStyle = "rgba(90,70,40,.6)"; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(-44, -3 + i * 5); ctx.lineTo(40, -3 + i * 5); ctx.stroke(); }
  ctx.restore();
  const ledgerCols = ["#31456e", "#7a3b2e", "#2e5a4c"];
  ledgerCols.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(688 + i * 3, 428 - i * 15, 74, 15);
    ctx.fillStyle = "rgba(255,220,150,.7)";
    ctx.fillRect(694 + i * 3, 434 - i * 15, 40, 2);
  });
  // lamp with breathing glow
  const flicker = 0.92 + Math.sin(t * 0.011) * 0.04 + Math.sin(t * 0.037) * 0.03;
  const glow = ctx.createRadialGradient(438, 392, 8, 438, 392, 250 * flicker);
  glow.addColorStop(0, "rgba(255,205,110,.55)");
  glow.addColorStop(0.45, "rgba(255,175,80,.20)");
  glow.addColorStop(1, "rgba(255,160,60,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(438, 392, 250 * flicker, 0, Math.PI * 2); ctx.fill();
  // warm pool of light spilling across the desk under the shade
  const pool = ctx.createRadialGradient(438, 462, 6, 438, 462, 150 * flicker);
  pool.addColorStop(0, "rgba(255,214,130,.34)");
  pool.addColorStop(0.6, "rgba(255,180,90,.13)");
  pool.addColorStop(1, "rgba(255,165,70,0)");
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(438, 462, 150 * flicker, 30 * flicker, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c1d10";
  ctx.fillRect(432, 404, 12, 48);
  ctx.beginPath(); ctx.ellipse(438, 454, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  const shade = ctx.createLinearGradient(398, 356, 478, 356);
  shade.addColorStop(0, "#1f5a46"); shade.addColorStop(0.5, "#2e7d5f"); shade.addColorStop(1, "#174233");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(404, 404); ctx.lineTo(420, 356); ctx.lineTo(456, 356); ctx.lineTo(472, 404);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,230,170,.95)";
  ctx.beginPath(); ctx.ellipse(438, 404, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
}

function drawSafe(ctx, state) {
  const x = 806, y = 392, w = 176, h = 196;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.65)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, "#3d4a4a"); body.addColorStop(0.5, "#27332f"); body.addColorStop(1, "#18211e");
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#b98a45"; ctx.lineWidth = 3;
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 12); ctx.stroke();
  if (state.safeOpen) {
    ctx.fillStyle = "#0d120f";
    roundRect(ctx, x + 22, y + 22, w - 44, h - 44, 10); ctx.fill();
    ctx.fillStyle = "#d9c096";
    ctx.fillRect(x + 44, y + 120, 88, 10);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "15px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("empty now", x + w / 2, y + 84);
    // door swung to the side
    ctx.fillStyle = "#2c3833";
    roundRect(ctx, x + w - 16, y + 14, 34, h - 28, 10); ctx.fill();
    ctx.strokeStyle = "#b98a45"; ctx.lineWidth = 2;
    roundRect(ctx, x + w - 16, y + 14, 34, h - 28, 10); ctx.stroke();
  } else {
    // dial
    const cx = x + w / 2, cy = y + 82;
    ctx.fillStyle = "#10160f";
    ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d9a94f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#e8d9b8"; ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(i), cx + Math.cos(a) * 40, cy + Math.sin(a) * 40);
    }
    ctx.fillStyle = "#b98a45";
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5d4026"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 26, cy - 20); ctx.stroke();
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 66); ctx.lineTo(cx - 8, cy - 80); ctx.lineTo(cx + 8, cy - 80);
    ctx.closePath(); ctx.fill();
    // handle wheel
    ctx.strokeStyle = "#c9a24f"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, y + 158, 24, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(cx, y + 158);
      ctx.lineTo(cx + Math.cos(a) * 24, y + 158 + Math.sin(a) * 24); ctx.stroke();
    }
  }
  ctx.fillStyle = "#0f0b07";
  ctx.fillRect(x + 18, y + h, 26, 14);
  ctx.fillRect(x + w - 44, y + h, 26, 14);
}

function drawDoor(ctx, state, t) {
  const x = 1032, y = 96, w = 196, h = 492;
  // frame + arch
  ctx.fillStyle = "#2c1d10";
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h); ctx.lineTo(x - 14, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w + 14, y + 70);
  ctx.lineTo(x + w + 14, y + h); ctx.closePath(); ctx.fill();
  if (state.escaped) {
    const dawn = ctx.createLinearGradient(x, y, x, y + h);
    dawn.addColorStop(0, "#ffe9b0"); dawn.addColorStop(0.6, "#ffc978"); dawn.addColorStop(1, "#e89a4e");
    ctx.fillStyle = dawn;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
    ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,240,.85)";
    ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 42, 0, Math.PI * 2); ctx.fill();
    // door swung open toward viewer-left
    ctx.save();
    ctx.translate(x, y + 40); ctx.transform(0.34, 0.06, 0, 1, 0, 0);
    woodPanel(ctx, 0, 0, w, h - 40, "#5d4026", "#3a2812");
    ctx.restore();
    const spill = ctx.createLinearGradient(x, y + h, x - 260, 720);
    spill.addColorStop(0, "rgba(255,205,120,.4)"); spill.addColorStop(1, "rgba(255,205,120,0)");
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - 60, 720); ctx.lineTo(x - 300, 720);
    ctx.closePath(); ctx.fill();
    return;
  }
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, "#5d4026"); doorGrad.addColorStop(0.5, "#6e4c2c"); doorGrad.addColorStop(1, "#463014");
  ctx.fillStyle = doorGrad;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  // planks + panels
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y + 60); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
  }
  woodPanel(ctx, x + 26, y + 120, w - 52, 130, "rgba(0,0,0,.14)", "rgba(0,0,0,.3)");
  woodPanel(ctx, x + 26, y + 290, w - 52, 150, "rgba(0,0,0,.14)", "rgba(0,0,0,.3)");
  // iron bands
  ctx.fillStyle = "#23262b";
  ctx.fillRect(x, y + 104, w, 16);
  ctx.fillRect(x, y + 452, w, 16);
  ctx.fillStyle = "#4a5058";
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath(); ctx.arc(x + 22 + i * 31, y + 112, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 22 + i * 31, y + 460, 4, 0, Math.PI * 2); ctx.fill();
  }
  // the great bolt
  const boltX = state.boltOpen ? x + 96 : x + 30;
  ctx.fillStyle = "#2b2f36";
  roundRect(ctx, x + 16, y + 238, 118, 30, 8); ctx.fill();
  const boltGrad = ctx.createLinearGradient(0, y + 242, 0, y + 264);
  boltGrad.addColorStop(0, state.boltOiled ? "#9aa4ae" : "#6e5638");
  boltGrad.addColorStop(1, state.boltOiled ? "#525b64" : "#4a3820");
  ctx.fillStyle = boltGrad;
  roundRect(ctx, boltX, y + 243, 92, 20, 9); ctx.fill();
  ctx.fillStyle = "#171a1f";
  ctx.beginPath(); ctx.arc(boltX + 78, y + 253, 9, 0, Math.PI * 2); ctx.fill();
  if (!state.boltOiled) { // rust freckles
    const rand = seeded(9);
    ctx.fillStyle = "rgba(150,80,40,.8)";
    for (let i = 0; i < 26; i += 1) ctx.fillRect(boltX + rand() * 88, y + 244 + rand() * 17, 3, 3);
  }
  // keyholes: brass above, iron below
  const keyhole = (ky, color, turned) => {
    ctx.fillStyle = color;
    roundRect(ctx, x + w - 58, ky - 26, 36, 52, 10); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 2;
    roundRect(ctx, x + w - 58, ky - 26, 36, 52, 10); ctx.stroke();
    ctx.fillStyle = turned ? "#ffe9a8" : "#120c06";
    ctx.beginPath(); ctx.arc(x + w - 40, ky - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w - 44, ky - 4, 8, 17);
    if (turned) {
      ctx.fillStyle = "#fff2c8"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("✓", x + w - 40, ky + 40);
    }
  };
  keyhole(y + 196, "#b98a45", state.upperTurned);
  keyhole(y + 386, "#3c4249", state.lowerTurned);
  // ring handle
  ctx.strokeStyle = "#c9a24f"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 44, y + 330 + Math.sin(t * 0.001) * 1.2, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#8a6a2f";
  ctx.beginPath(); ctx.arc(x + 44, y + 308, 8, 0, Math.PI * 2); ctx.fill();
}

function drawGlobe(ctx, state) {
  const cx = 238, cy = 492, r = 56;
  ctx.fillStyle = "#2c1d10";
  ctx.fillRect(cx - 6, cy + r - 4, 12, 44);
  ctx.beginPath(); ctx.ellipse(cx, cy + r + 42, 44, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b98a45"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, Math.PI * 0.15, Math.PI * 1.25); ctx.stroke();
  const sea = ctx.createRadialGradient(cx - 20, cy - 24, 8, cx, cy, r);
  sea.addColorStop(0, "#7fb0b8"); sea.addColorStop(1, "#2e5a66");
  ctx.fillStyle = sea;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = "#c9a86a";
  const lands = [[-34, -26, 34, 22], [2, -38, 30, 18], [16, 2, 26, 30], [-30, 14, 22, 26], [-4, 34, 30, 14]];
  lands.forEach(([dx, dy, w, h]) => {
    ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, w / 2, h / 2, 0.4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(i) * 18 + 6, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r, cy + i * 20); ctx.lineTo(cx + r, cy + i * 20); ctx.stroke();
  }
  ctx.restore();
  if (state.inventory.includes("oilCan")) {
    ctx.fillStyle = "rgba(255,233,189,.9)";
    ctx.font = "italic 14px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("(hollow)", cx, cy + r + 66);
  }
}

function drawPlantAndRug(ctx) {
  // rug
  ctx.save();
  ctx.translate(640, 648);
  ctx.transform(1, 0, -0.08, 0.42, 0, 0);
  ctx.fillStyle = "#6e2f35";
  roundRect(ctx, -330, -110, 660, 220, 26); ctx.fill();
  ctx.strokeStyle = "#d9a94f"; ctx.lineWidth = 7;
  roundRect(ctx, -306, -88, 612, 176, 20); ctx.stroke();
  ctx.strokeStyle = "rgba(217,169,79,.55)"; ctx.lineWidth = 3;
  roundRect(ctx, -262, -58, 524, 116, 16); ctx.stroke();
  ctx.fillStyle = "rgba(255,220,150,.75)";
  for (let i = -4; i <= 4; i += 1) {
    ctx.save(); ctx.translate(i * 62, 0); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-13, -13, 26, 26); ctx.restore();
  }
  ctx.restore();
  // plant by the door
  const px = 992, py = 588;
  ctx.fillStyle = "#7a4630";
  ctx.beginPath();
  ctx.moveTo(px - 30, py); ctx.lineTo(px + 30, py); ctx.lineTo(px + 21, py + 52); ctx.lineTo(px - 21, py + 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8f5638"; ctx.fillRect(px - 34, py - 10, 68, 14);
  const rand = seeded(31);
  for (let i = 0; i < 17; i += 1) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.7;
    const len = 52 + rand() * 62;
    ctx.strokeStyle = i % 3 ? "#2e5a3a" : "#3f7a4a";
    ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px, py - 6);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.6, py - 6 + Math.sin(a) * len * 0.75,
      px + Math.cos(a) * len, py - 6 + Math.sin(a) * len);
    ctx.stroke();
  }
}

export function drawRoom(ctx, state, t, hoverId) {
  const W = 1280, H = 720;
  // back wall with damask stripes
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, "#43301e"); wall.addColorStop(0.7, "#37260f"); wall.addColorStop(1, "#2a1c0d");
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 545);
  ctx.fillStyle = "rgba(255,220,160,.045)";
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 30, 545);
  ctx.fillStyle = "rgba(217,169,79,.10)";
  for (let x = 32; x < W; x += 64) for (let y = 36; y < 520; y += 72) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  }
  // wainscot + skirting
  woodPanel(ctx, 0, 500, W, 45, "#3c2814", "#271809");
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 545, 0, H);
  floor.addColorStop(0, "#4a3018"); floor.addColorStop(1, "#241608");
  ctx.fillStyle = floor; ctx.fillRect(0, 545, W, H - 545);
  ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i += 1) {
    ctx.beginPath(); ctx.moveTo(i * 118 - 60, H); ctx.lineTo(640 + (i - 6) * 74, 545); ctx.stroke();
  }
  for (let i = 0; i < 4; i += 1) {
    const y = 566 + i * 42 + i * i * 6;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  drawBookcase(ctx, 28, 64, 272, 486, 1234);
  drawWindow(ctx, 336, 66, 148, 232);
  // plaque, hidden in plain sight
  woodPanel(ctx, 742, 96, 196, 86, "#5d4026", "#3a2812");
  ctx.strokeStyle = "#d9a94f"; ctx.lineWidth = 3;
  ctx.strokeRect(754, 108, 172, 62);
  ctx.fillStyle = "#ffd98a"; ctx.textAlign = "center";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("· ARSIP ·", 840, 126);
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("EST. 1893", 840, 157);
  // painting of the old archivist
  woodPanel(ctx, 742, 206, 196, 148, "#6e4f2d", "#463014");
  const portrait = ctx.createLinearGradient(0, 218, 0, 342);
  portrait.addColorStop(0, "#31456e"); portrait.addColorStop(1, "#1c2438");
  ctx.fillStyle = portrait; ctx.fillRect(756, 220, 168, 120);
  ctx.fillStyle = "#e8c9a0";
  ctx.beginPath(); ctx.arc(840, 266, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d8d2c4"; // hair swept back, and a pointed archivist's beard
  ctx.beginPath(); ctx.arc(840, 252, 26, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(818, 278); ctx.quadraticCurveTo(840, 322, 862, 278);
  ctx.quadraticCurveTo(840, 292, 818, 278); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#22262e";
  ctx.beginPath();
  ctx.moveTo(796, 340); ctx.quadraticCurveTo(840, 296, 884, 340); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1c130c";
  ctx.beginPath(); ctx.arc(830, 264, 3.4, 0, Math.PI * 2); ctx.arc(850, 264, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a4a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(840, 278, 9, 0.25, Math.PI - 0.25); ctx.stroke();

  drawClock(ctx, 612, 150, 74, t);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  drawGlobe(ctx, state);
  drawPlantAndRug(ctx);
  drawDoor(ctx, state, t);

  // dust motes in the lamplight
  const rand = seeded(555);
  ctx.fillStyle = "rgba(255,230,180,.5)";
  for (let i = 0; i < 46; i += 1) {
    const dx = 330 + rand() * 620;
    const dy = 120 + ((rand() * 460 + t * 0.008 * (0.4 + rand())) % 460);
    ctx.globalAlpha = 0.12 + rand() * 0.3;
    ctx.beginPath(); ctx.arc(dx + Math.sin(t * 0.0006 + i) * 9, dy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // vignette
  const vig = ctx.createRadialGradient(640, 360, 330, 640, 360, 860);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(5,3,1,.55)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

  if (hoverId && HOTSPOT_RECTS[hoverId]) {
    const r = HOTSPOT_RECTS[hoverId];
    ctx.save();
    ctx.strokeStyle = "rgba(255,217,138,.95)";
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -t * 0.03;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,205,110,.10)";
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill();
    ctx.restore();
  }
}

export const HOTSPOT_RECTS = {
  bookcase: { x: 28, y: 64, w: 272, h: 486 },
  window: { x: 336, y: 66, w: 148, h: 232 },
  clock: { x: 528, y: 62, w: 168, h: 250 },
  plaque: { x: 742, y: 96, w: 196, h: 86 },
  painting: { x: 742, y: 206, w: 196, h: 148 },
  desk: { x: 340, y: 340, w: 430, h: 270 },
  drawer: { x: 636, y: 478, w: 118, h: 128 },
  globe: { x: 168, y: 424, w: 142, h: 176 },
  safe: { x: 806, y: 392, w: 196, h: 210 },
  plant: { x: 946, y: 470, w: 96, h: 176 },
  rug: { x: 360, y: 612, w: 560, h: 92 },
  door: { x: 1018, y: 52, w: 224, h: 536 },
};
