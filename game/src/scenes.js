// Painted backgrounds: every scene is drawn with canvas shapes,
// layered gradients and a little seeded grain so it reads as paint,
// not as flat vector blocks. No image files anywhere.

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
}

function grain(ctx, seed, count, colour, alpha) {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  ctx.fillStyle = colour;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) ctx.fillRect(rnd() * 1280, rnd() * 560, 3, 2);
  ctx.globalAlpha = 1;
}

function fogBank(ctx, y, height, alpha, drift) {
  ctx.fillStyle = "rgba(214,224,240," + alpha + ")";
  for (let i = 0; i < 7; i++) {
    const x = ((i * 230 + drift) % 1500) - 120;
    ctx.beginPath();
    ctx.ellipse(x, y + (i % 3) * 14, 190, height, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sea(ctx, top, colour, t) {
  ctx.fillStyle = colour;
  ctx.fillRect(0, top, 1280, 560 - top);
  ctx.strokeStyle = "rgba(190,220,255,0.35)";
  ctx.lineWidth = 2;
  for (let r = 0; r < 6; r++) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const y = top + 16 + r * 22 + Math.sin(x / 70 + t * 1.4 + r) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function plankDock(ctx) {
  ctx.fillStyle = "#4a3524";
  ctx.fillRect(0, 520, 1280, 44);
  ctx.fillStyle = "#5d4430";
  for (let x = 0; x < 1280; x += 86) ctx.fillRect(x + 3, 524, 80, 36);
  ctx.fillStyle = "#33241a";
  for (let x = 40; x < 1280; x += 170) ctx.fillRect(x, 520, 16, 44);
}

export function drawHarbour(ctx, state, t) {
  skyGradient(ctx, [[0, "#2c3a6e"], [0.45, "#7d7fae"], [0.75, "#e8a56b"], [1, "#f4c47e"]]);
  ctx.fillStyle = "#ffe3a3";
  ctx.beginPath(); ctx.arc(1080, 150, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,227,163,0.25)";
  ctx.beginPath(); ctx.arc(1080, 150, 84, 0, Math.PI * 2); ctx.fill();
  // distant headland + lighthouse silhouette, the focal point
  ctx.fillStyle = "#39406e";
  ctx.beginPath();
  ctx.moveTo(0, 430); ctx.lineTo(210, 300); ctx.lineTo(430, 420); ctx.lineTo(430, 470); ctx.lineTo(0, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8e2d4";
  ctx.fillRect(150, 150, 44, 170);
  ctx.fillStyle = "#b84a3c";
  ctx.fillRect(150, 190, 44, 26); ctx.fillRect(150, 248, 44, 26);
  ctx.fillStyle = "#2c2c3c";
  ctx.fillRect(142, 122, 60, 30);
  if (state.flags.greatLampLit) {
    const beam = ctx.createLinearGradient(172, 137, 900, 300);
    beam.addColorStop(0, "rgba(255,240,180,0.55)");
    beam.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(172, 130); ctx.lineTo(980, 240); ctx.lineTo(980, 380); ctx.lineTo(172, 146);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.arc(172, 137, 13, 0, Math.PI * 2); ctx.fill();
  }
  sea(ctx, 440, "#33507e", t);
  fogBank(ctx, 430, 26, 0.30, (t * 14) % 1500);
  // cottages row
  const roofs = ["#6e3b3b", "#54426e", "#3b5a6e", "#6e5a3b"];
  for (let i = 0; i < 4; i++) {
    const x = 470 + i * 118;
    ctx.fillStyle = ["#d8c9a8", "#c9b8d8", "#b8cdd8", "#d8c9a8"][i];
    ctx.fillRect(x, 360, 104, 110);
    ctx.fillStyle = roofs[i];
    ctx.beginPath();
    ctx.moveTo(x - 8, 362); ctx.lineTo(x + 52, 306); ctx.lineTo(x + 112, 362);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd977";
    ctx.fillRect(x + 16, 392, 24, 30); ctx.fillRect(x + 62, 392, 24, 30);
    ctx.strokeStyle = "#4a3a28"; ctx.lineWidth = 3;
    ctx.strokeRect(x + 16, 392, 24, 30); ctx.strokeRect(x + 62, 392, 24, 30);
  }
  plankDock(ctx);
  // tide board
  ctx.fillStyle = "#5d4430"; ctx.fillRect(572, 410, 14, 120);
  ctx.fillStyle = "#e8dcc0"; ctx.fillRect(520, 300, 130, 118);
  ctx.strokeStyle = "#4a3524"; ctx.lineWidth = 5; ctx.strokeRect(520, 300, 130, 118);
  ctx.fillStyle = "#33507e";
  ctx.font = "bold 19px Georgia"; ctx.fillText("TIDES", 552, 330);
  ctx.font = "16px Georgia";
  ctx.fillText("low  18:40", 540, 360);
  ctx.fillText("reef SAFE", 540, 386);
  ctx.strokeStyle = "#7d9ec4"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= 104; x += 8) {
    const y = 402 + Math.sin(x / 16) * 5;
    if (x === 0) ctx.moveTo(532 + x, y); else ctx.lineTo(532 + x, y);
  }
  ctx.stroke();
  // fish crate with rope
  ctx.fillStyle = "#7a5a38"; ctx.fillRect(300, 452, 150, 82);
  ctx.strokeStyle = "#4a3524"; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) ctx.strokeRect(300, 452 + i * 28, 150, 28);
  if (!state.flags.tookRope) {
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(375, 448, 46, 17, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(375, 440, 34, 13, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // lantern hook post
  ctx.fillStyle = "#33241a"; ctx.fillRect(150, 260, 14, 272);
  ctx.fillRect(150, 260, 66, 12);
  if (!state.flags.tookLantern) drawLantern(ctx, 196, 300, false, t);
  else if (state.flags.lanternHung) drawLantern(ctx, 196, 300, true, t);
  drawBoat(ctx, state, t);
  grain(ctx, 12345, 500, "#ffffff", 0.05);
}

export function drawLantern(ctx, x, y, lit, t) {
  ctx.strokeStyle = "#2c2c3c"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 8); ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y + 26, 4, x, y + 26, 92);
    glow.addColorStop(0, "rgba(255,214,110,0.85)");
    glow.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y + 26, 92, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#8a6a2f";
  ctx.fillRect(x - 24, y - 10, 48, 12);
  ctx.fillRect(x - 24, y + 52, 48, 12);
  ctx.fillStyle = lit ? "#ffd977" : "#9fb2c8";
  ctx.fillRect(x - 18, y + 2, 36, 50);
  if (lit) {
    ctx.fillStyle = "#fff3b0";
    const flick = Math.sin(t * 9) * 2;
    ctx.beginPath();
    ctx.ellipse(x + flick, y + 30, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#5d4a20"; ctx.lineWidth = 3;
  ctx.strokeRect(x - 18, y + 2, 36, 50);
}

function drawBoat(ctx, state, t) {
  const bob = Math.sin(t * 1.6) * 4;
  const x = 950, y = 452 + bob;
  ctx.fillStyle = "#6e3b2e";
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + 300, y); ctx.lineTo(x + 262, y + 66);
  ctx.lineTo(x + 44, y + 66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5240"; ctx.fillRect(x, y - 12, 300, 16);
  ctx.fillStyle = "#f4ead2"; ctx.font = "bold 22px Georgia";
  ctx.fillText("PETREL", x + 96, y + 42);
  ctx.strokeStyle = "#4a3524"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 150, y - 8); ctx.lineTo(x + 150, y - 168); ctx.stroke();
  ctx.fillStyle = state.flags.sailTied ? "#f7f0dc" : "#d8cdb2";
  ctx.beginPath();
  if (state.flags.sailTied) {
    ctx.moveTo(x + 158, y - 164); ctx.lineTo(x + 158, y - 20); ctx.lineTo(x + 252, y - 20);
  } else {
    ctx.moveTo(x + 158, y - 164); ctx.lineTo(x + 196, y - 60); ctx.lineTo(x + 158, y - 20);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#b8a888"; ctx.lineWidth = 2; ctx.stroke();
  // mail sacks
  ctx.fillStyle = "#a88a5a";
  ctx.beginPath(); ctx.ellipse(x + 70, y - 24, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 226, y - 24, 30, 20, 0, 0, Math.PI * 2); ctx.fill();
  if (state.flags.lanternOnBoat) drawLantern(ctx, x + 18, y - 84, true, t);
}

export function drawLighthouse(ctx, state, t) {
  skyGradient(ctx, [[0, "#3a2e4a"], [1, "#6e4a3b"]]);
  ctx.fillStyle = "#54402e"; ctx.fillRect(0, 500, 1280, 64);
  ctx.fillStyle = "#6e563e";
  for (let x = 0; x < 1280; x += 110) ctx.fillRect(x + 4, 506, 102, 52);
  // stone wall blocks
  ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 3;
  for (let y = 40; y < 500; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  for (let x = 60; x < 1280; x += 150) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 500); ctx.stroke(); }
  // fog window with harbour glow
  ctx.fillStyle = "#aebfd8"; ctx.fillRect(1020, 180, 180, 220);
  ctx.fillStyle = "#e8a56b"; ctx.fillRect(1020, 320, 180, 80);
  ctx.fillStyle = "#39406e";
  ctx.beginPath(); ctx.moveTo(1020, 400); ctx.lineTo(1090, 300); ctx.lineTo(1200, 400); ctx.closePath(); ctx.fill();
  fogBank(ctx, 260, 20, 0.5, (t * 10) % 1500);
  ctx.strokeStyle = "#33241a"; ctx.lineWidth = 10; ctx.strokeRect(1020, 180, 180, 220);
  ctx.beginPath(); ctx.moveTo(1110, 180); ctx.lineTo(1110, 400); ctx.stroke();
  // oil shelf
  ctx.fillStyle = "#4a3524";
  ctx.fillRect(180, 330, 260, 16); ctx.fillRect(180, 430, 260, 16);
  const bottleCols = ["#7d9e5a", "#5a7d9e", "#9e5a5a", "#c9a86a"];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = bottleCols[i];
    ctx.fillRect(204 + i * 58, 272, 34, 58);
    ctx.fillRect(214 + i * 58, 254, 14, 20);
  }
  if (!state.flags.tookOil) {
    ctx.fillStyle = "#b84a3c";
    ctx.beginPath(); ctx.ellipse(310, 402, 40, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(338, 372, 34, 10);
    ctx.fillStyle = "#f4ead2"; ctx.font = "bold 15px Georgia";
    ctx.fillText("OIL", 296, 408);
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(210 + i * 70, 392, 44, 38);
    ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 2; ctx.strokeRect(210 + i * 70, 392, 44, 38);
  }
  // logbook desk
  ctx.fillStyle = "#5d4430"; ctx.fillRect(540, 452, 220, 20); ctx.fillRect(560, 472, 18, 62); ctx.fillRect(722, 472, 18, 62);
  ctx.fillStyle = "#f7f0dc"; ctx.fillRect(576, 398, 132, 56);
  ctx.strokeStyle = "#8a7a5a"; ctx.strokeRect(576, 398, 132, 56);
  ctx.beginPath(); ctx.moveTo(642, 398); ctx.lineTo(642, 454); ctx.stroke();
  ctx.strokeStyle = "#5a6e8a"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(586, 412 + i * 11); ctx.lineTo(632, 412 + i * 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(652, 412 + i * 11); ctx.lineTo(698, 412 + i * 11); ctx.stroke();
  }
  // stove with fire
  ctx.fillStyle = "#2c2c34"; ctx.fillRect(820, 360, 170, 174);
  ctx.fillRect(884, 250, 42, 116);
  ctx.fillStyle = "#1c1c22"; ctx.fillRect(846, 396, 118, 96);
  const flick = Math.sin(t * 7) * 4;
  ctx.fillStyle = "#e87a3c";
  ctx.beginPath(); ctx.ellipse(905, 462 + flick / 2, 34, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd977";
  ctx.beginPath(); ctx.ellipse(905, 468, 18, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a8a96"; ctx.beginPath(); ctx.ellipse(905, 348, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
  // stairs right, door left
  ctx.fillStyle = "#6e563e";
  for (let i = 0; i < 6; i++) ctx.fillRect(1160 + i * 4, 500 - i * 52, 120 - i * 4, 22);
  ctx.fillStyle = "#3b5a6e"; ctx.fillRect(16, 260, 84, 274);
  ctx.strokeStyle = "#243a46"; ctx.lineWidth = 5; ctx.strokeRect(16, 260, 84, 274);
  ctx.fillStyle = "#ffd977"; ctx.beginPath(); ctx.arc(84, 400, 7, 0, Math.PI * 2); ctx.fill();
  grain(ctx, 777, 400, "#ffd9a0", 0.05);
}

export function drawCliff(ctx, state, t) {
  skyGradient(ctx, [[0, "#232c52"], [0.55, "#6e6ea8"], [1, "#e8a56b"]]);
  ctx.fillStyle = "#ffe3a3";
  ctx.beginPath(); ctx.arc(220, 120, 34, 0, Math.PI * 2); ctx.fill();
  sea(ctx, 400, "#2c4470", t);
  fogBank(ctx, 420, 34, 0.42, (t * 18) % 1500);
  fogBank(ctx, 470, 26, 0.34, (t * 11 + 600) % 1500);
  // gallery floor + railing
  ctx.fillStyle = "#3c3c48"; ctx.fillRect(0, 512, 1280, 52);
  ctx.strokeStyle = "#22222c"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(1280, 470); ctx.stroke();
  for (let x = 30; x < 1280; x += 90) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x, 516); ctx.stroke(); }
  // great lamp housing
  ctx.fillStyle = "#2c2c3c"; ctx.fillRect(500, 118, 280, 34);
  ctx.beginPath(); ctx.moveTo(486, 120); ctx.lineTo(640, 58); ctx.lineTo(794, 120); ctx.closePath(); ctx.fill();
  ctx.fillStyle = state.flags.greatLampLit ? "#ffe9a8" : "#8fa4bc";
  ctx.fillRect(532, 152, 216, 240);
  if (state.flags.greatLampLit) {
    const beam = ctx.createLinearGradient(640, 270, 1280, 380);
    beam.addColorStop(0, "rgba(255,240,180,0.5)");
    beam.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(748, 230); ctx.lineTo(1280, 320); ctx.lineTo(1280, 460); ctx.lineTo(748, 320);
    ctx.closePath(); ctx.fill();
  }
  // fresnel rings
  ctx.strokeStyle = "rgba(90,110,140,0.8)"; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 272, 44 + i * 20, 118 - i * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#2c2c3c"; ctx.lineWidth = 8; ctx.strokeRect(532, 152, 216, 240);
  ctx.fillStyle = "#2c2c3c"; ctx.fillRect(500, 392, 280, 120);
  // gull nest
  ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(285, 478 - i * 7, 78 - i * 8, 20, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = "#f7f4ea";
  ctx.beginPath(); ctx.ellipse(262, 452, 17, 23, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(304, 452, 17, 23, 0.3, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.tookChart) {
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(330, 428, 52, 38);
    ctx.strokeStyle = "#33507e"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(336, 452); ctx.quadraticCurveTo(356, 434, 376, 450); ctx.stroke();
  }
  // gull on railing
  ctx.fillStyle = "#f7f4ea";
  ctx.beginPath(); ctx.ellipse(430, 452, 30, 17, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(456, 436, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8a53c";
  ctx.beginPath(); ctx.moveTo(466, 436); ctx.lineTo(486, 441); ctx.lineTo(466, 445); ctx.closePath(); ctx.fill();
  // signal mirror + fog bell
  ctx.strokeStyle = "#4a3524"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(990, 490); ctx.lineTo(990, 380); ctx.stroke();
  ctx.fillStyle = "#cfe0f2";
  ctx.beginPath(); ctx.ellipse(990, 348, 52, 62, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = "#8a6a2f";
  ctx.beginPath();
  ctx.moveTo(1112, 400); ctx.quadraticCurveTo(1112, 300, 1145, 268);
  ctx.quadraticCurveTo(1178, 300, 1178, 400); ctx.closePath(); ctx.fill();
  ctx.fillRect(1102, 398, 86, 16);
  ctx.strokeStyle = "#4a3524"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(1080, 250); ctx.lineTo(1210, 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1145, 250); ctx.lineTo(1145, 272); ctx.stroke();
  grain(ctx, 4242, 500, "#ffffff", 0.05);
}
