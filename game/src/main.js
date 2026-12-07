// The Lantern Keeper's Last Tide — main loop, input and interface.
// Painted scenes, a walking keeper, verb bar, inventory strip and a
// dialogue line are all on one 1280x720 canvas, mouse and touch alike.

import { ITEMS, SCENES, VERBS } from "./story.js";
import { newState, interact, combineItems, currentLine, advanceLine, say } from "./engine.js";
import { drawHarbour, drawLighthouse, drawCliff, drawLantern } from "./scenes.js";
import { drawWren, drawBram } from "./characters.js";
import { clickSound, pickupSound, puzzleSound, bellSound } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
const SCENE_H = 564;            // painted scene band
const VERB_Y = 648;             // verb + inventory strip
let state = newState();
let wrenX = 640, wrenTarget = 640, facing = 1, walkPhase = 0;
let pendingHotspot = null;
let hover = null;
let showHelp = false;
let startTime = performance.now();

// Screenshot presets (?shot=1..4) pose real game states so the maker
// can photograph the game itself: harbour talk, cottage, lamp, win.
function applyShotPreset(n) {
  if (n === 1) {
    state.flags.readChart = true;
    state.inventory = ["watch", "matches", "rope"];
    wrenX = wrenTarget = 700;
    say(state, [["Bram", "Low water 18:40, aye. My lantern's on the hook, cold as charity."]]);
    state.objective = "Objective: take Bram's lantern from its hook.";
  } else if (n === 2) {
    state.scene = "lighthouse";
    state.flags.tookLantern = true;
    state.inventory = ["watch", "matches", "lantern", "rope"];
    wrenX = wrenTarget = 470;
    say(state, [["Wren", "Oil shelf, logbook, stove. What a cold lantern needs is here."]]);
    state.objective = "Objective: fill the lantern with oil from the cottage.";
  } else if (n === 3) {
    state.scene = "cliff";
    state.flags.greatLampLit = true;
    state.flags.lampOiled = true;
    state.inventory = ["watch", "matches", "chart", "token"];
    wrenX = wrenTarget = 820;
    say(state, [["Wren", "Catch… and Gullhaven has its eye back."]]);
    state.objective = "Objective: board the Petrel and cross the fog tide.";
  } else if (n === 4) {
    state.flags.readChart = true;
    state.flags.tookRope = true;
    state.flags.tookLantern = true;
    state.flags.gaveLantern = true;
    state.flags.lanternOnBoat = true;
    state.flags.sailTied = true;
    state.flags.greatLampLit = true;
    state.inventory = ["watch", "matches", "chart", "token"];
    wrenX = wrenTarget = 880;
    state.won = true;
    say(state, [["Bram", "Cast off! Mind the reef markers, keeper!"]]);
    state.objective = "The Petrel crosses. Gullhaven keeps its light.";
  }
}
const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) applyShotPreset(Number(shotParam));

function hotspotAt(x, y) {
  const list = SCENES[state.scene].hotspots;
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function verbAt(x, y) {
  if (y < VERB_Y || y > VERB_Y + 56) return null;
  for (let i = 0; i < VERBS.length; i++) {
    const vx = 24 + i * 118;
    if (x >= vx && x <= vx + 106) return VERBS[i];
  }
  return null;
}

function itemAt(x, y) {
  if (y < VERB_Y || y > VERB_Y + 56) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const ix = 540 + i * 92;
    if (x >= ix && x <= ix + 82) return state.inventory[i];
  }
  return null;
}

function doInteract(hotspot) {
  const before = state.inventory.length;
  const travel = interact(state, hotspot.id);
  if (travel) {
    state.scene = travel;
    wrenX = travel === "harbour" ? 180 : 640;
    wrenTarget = wrenX;
    state.objective = SCENES[travel].objective;
    clickSound();
  } else if (state.won) bellSound();
  else if (state.inventory.length > before) pickupSound();
  else if (state.flags.lanternLit || state.flags.greatLampLit) puzzleSound();
  else clickSound();
}

function onTap(x, y) {
  if (showHelp) { showHelp = false; return; }
  const verb = verbAt(x, y);
  if (verb) { state.verb = verb; state.selectedItem = null; clickSound(); return; }
  const item = itemAt(x, y);
  if (item) {
    if (state.selectedItem && state.selectedItem !== item) {
      combineItems(state, state.selectedItem, item);
      state.selectedItem = null;
      puzzleSound();
    } else if (state.selectedItem === item) {
      say(state, [["Wren", ITEMS[item].hint]]);
      state.selectedItem = null;
    } else {
      state.selectedItem = item;
      say(state, [["Wren", ITEMS[item].name + " in hand. Use it on a hotspot, or on another item."]]);
      clickSound();
    }
    return;
  }
  if (y > SCENE_H && y < VERB_Y) { advanceLine(state); return; }
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    pendingHotspot = hotspot;
    wrenTarget = hotspot.walkX;
    facing = wrenTarget >= wrenX ? 1 : -1;
    if (Math.abs(wrenTarget - wrenX) < 14) { doInteract(hotspot); pendingHotspot = null; }
  } else if (y < SCENE_H) {
    pendingHotspot = null;
    wrenTarget = Math.max(70, Math.min(1210, x));
    facing = wrenTarget >= wrenX ? 1 : -1;
    advanceLine(state);
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  const cx = (event.touches ? event.touches[0].clientX : event.clientX);
  const cy = (event.touches ? event.touches[0].clientY : event.clientY);
  return {
    x: (cx - rect.left) * (W / rect.width),
    y: (cy - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPos(event);
  onTap(p.x, p.y);
});
canvas.addEventListener("pointermove", (event) => {
  const p = canvasPos(event);
  hover = hotspotAt(p.x, p.y);
  canvas.style.cursor = hover || verbAt(p.x, p.y) || itemAt(p.x, p.y) ? "pointer" : "crosshair";
});
window.addEventListener("keydown", (event) => {
  const idx = ["1", "2", "3", "4"].indexOf(event.key);
  if (idx >= 0) { state.verb = VERBS[idx]; state.selectedItem = null; }
  if (event.key === "h" || event.key === "H") showHelp = !showHelp;
  if (event.key === " ") { event.preventDefault(); advanceLine(state); }
  if (event.key === "ArrowLeft") { wrenTarget = Math.max(70, wrenX - 90); facing = -1; }
  if (event.key === "ArrowRight") { wrenTarget = Math.min(1210, wrenX + 90); facing = 1; }
});

// ---------- interface drawing ----------

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawItemIcon(item, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  if (item === "watch") {
    ctx.strokeStyle = "#c9a83c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 2, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#f7f0dc";
    ctx.beginPath(); ctx.arc(0, 2, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#33384e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(8, 6); ctx.stroke();
    ctx.fillStyle = "#c9a83c"; ctx.fillRect(-4, -24, 8, 8);
  } else if (item === "matches") {
    ctx.fillStyle = "#b84a3c"; ctx.fillRect(-20, -12, 40, 26);
    ctx.fillStyle = "#f7f0dc"; ctx.fillRect(-20, -4, 40, 9);
    ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 10, -12); ctx.lineTo(i * 10 + 3, -26); ctx.stroke();
      ctx.fillStyle = "#e87a3c";
      ctx.beginPath(); ctx.arc(i * 10 + 3, -27, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item === "rope") {
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, 4, 22, 13, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -4, 16, 10, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (item === "lantern" || item === "litlantern") {
    drawLantern(ctx, 0, -26, item === "litlantern", t);
  } else if (item === "oilcan") {
    ctx.fillStyle = "#b84a3c";
    ctx.beginPath(); ctx.ellipse(0, 6, 21, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(14, -12, 18, 7);
    ctx.fillStyle = "#f4ead2"; ctx.font = "bold 11px Georgia";
    ctx.textAlign = "center"; ctx.fillText("OIL", 0, 10); ctx.textAlign = "left";
  } else if (item === "token") {
    ctx.fillStyle = "#c9a83c";
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#5d4a20"; ctx.font = "bold 17px Georgia";
    ctx.textAlign = "center"; ctx.fillText("F", 0, 6); ctx.textAlign = "left";
  } else if (item === "chart") {
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(-21, -16, 42, 32);
    ctx.strokeStyle = "#33507e"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, 8); ctx.quadraticCurveTo(0, -12, 16, 6); ctx.stroke();
    ctx.fillStyle = "#b84a3c";
    ctx.beginPath(); ctx.arc(10, 2, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawInterface(t) {
  // top title + objective bar
  ctx.fillStyle = "rgba(16,19,31,0.88)";
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = "#ffd977";
  ctx.font = "bold 23px Georgia";
  ctx.fillText("The Lantern Keeper's Last Tide", 22, 31);
  ctx.fillStyle = "#cfe0f2";
  ctx.font = "17px Georgia";
  ctx.textAlign = "right";
  ctx.fillText(SCENES[state.scene].title, W - 22, 30);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(16,19,31,0.72)";
  roundRect(18, 54, 640, 34, 9); ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "italic 17px Georgia";
  ctx.fillText(state.objective, 32, 77);

  // dialogue band
  ctx.fillStyle = "#141828";
  ctx.fillRect(0, SCENE_H, W, VERB_Y - SCENE_H);
  const line = currentLine(state);
  if (line) {
    ctx.fillStyle = line.who === "Bram" ? "#9fd8b4" : "#ffd977";
    ctx.font = "bold 20px Georgia";
    ctx.fillText(line.who + ":", 26, SCENE_H + 34);
    ctx.fillStyle = "#f4ead2";
    ctx.font = "21px Georgia";
    ctx.fillText(line.text, 118, SCENE_H + 34);
    if (state.lineIndex < state.dialogue.length - 1) {
      ctx.fillStyle = "#9fb2d8"; ctx.font = "15px Georgia";
      ctx.fillText("click ▸", W - 92, SCENE_H + 34);
    }
  }

  // verb bar
  ctx.fillStyle = "#10131f";
  ctx.fillRect(0, VERB_Y, W, H - VERB_Y);
  VERBS.forEach((verb, i) => {
    const x = 24 + i * 118;
    const active = state.verb === verb && !state.selectedItem;
    ctx.fillStyle = active ? "#f2b63c" : "#232a44";
    roundRect(x, VERB_Y + 8, 106, 44, 10); ctx.fill();
    ctx.fillStyle = active ? "#26200f" : "#cfe0f2";
    ctx.font = "bold 20px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(verb, x + 53, VERB_Y + 37);
    ctx.textAlign = "left";
  });

  // inventory strip
  ctx.fillStyle = "#9fb2d8";
  ctx.font = "bold 15px Georgia";
  ctx.fillText("INVENTORY", 540, VERB_Y - 6);
  state.inventory.forEach((item, i) => {
    const x = 540 + i * 92;
    const chosen = state.selectedItem === item;
    ctx.fillStyle = chosen ? "#4a3a14" : "#1c2338";
    roundRect(x, VERB_Y + 8, 82, 52, 10); ctx.fill();
    ctx.strokeStyle = chosen ? "#ffd977" : "#3c4a6e";
    ctx.lineWidth = chosen ? 3 : 2;
    roundRect(x, VERB_Y + 8, 82, 52, 10); ctx.stroke();
    drawItemIcon(item, x + 41, VERB_Y + 36, t);
  });
  if (state.selectedItem) {
    ctx.fillStyle = "#ffe9a8"; ctx.font = "italic 16px Georgia";
    ctx.fillText("using: " + ITEMS[state.selectedItem].name, 540 + state.inventory.length * 92 + 8, VERB_Y + 40);
  }

  // hover label follows the hotspot, cursor says what answers back
  if (hover) {
    const label = (state.selectedItem ? "Use " + ITEMS[state.selectedItem].name + " on " : state.verb + " ") + hover.label;
    ctx.font = "bold 19px Georgia";
    const w = ctx.measureText(label).width + 30;
    const x = Math.max(12, Math.min(W - w - 12, hover.x + hover.w / 2 - w / 2));
    const y = Math.max(96, hover.y - 46);
    ctx.fillStyle = "rgba(16,19,31,0.9)";
    roundRect(x, y, w, 36, 9); ctx.fill();
    ctx.strokeStyle = "#ffd977"; ctx.lineWidth = 2;
    roundRect(x, y, w, 36, 9); ctx.stroke();
    ctx.fillStyle = "#ffe9a8";
    ctx.fillText(label, x + 15, y + 24);
    ctx.strokeStyle = "rgba(255,217,119,0.55)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]);
    ctx.strokeRect(hover.x, hover.y, hover.w, hover.h);
    ctx.setLineDash([]);
  }
}

function drawHelp() {
  ctx.fillStyle = "rgba(10,12,22,0.88)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffd977";
  ctx.font = "bold 36px Georgia";
  ctx.fillText("How to play", 90, 130);
  ctx.fillStyle = "#f4ead2";
  ctx.font = "22px Georgia";
  const lines = [
    "Click a hotspot: Wren walks there and uses the chosen verb.",
    "Verbs: Look, Take, Use, Talk (keys 1-4). Space: next line.",
    "Click an inventory item to hold it, then click a hotspot —",
    "or click a second item to combine them, story permitting.",
    "Bram remembers what you have done. Listen to him.",
    "Goal: light the prow lantern, tie the sail, light the great",
    "lamp, and cross the fog tide before low water passes.",
    "",
    "Click anywhere to return.  H toggles this help.",
  ];
  lines.forEach((text, i) => ctx.fillText(text, 90, 190 + i * 38));
}

function drawWin(t) {
  ctx.fillStyle = "rgba(16,19,31,0.82)";
  roundRect(290, 150, 700, 250, 18); ctx.fill();
  ctx.strokeStyle = "#ffd977"; ctx.lineWidth = 3;
  roundRect(290, 150, 700, 250, 18); ctx.stroke();
  ctx.fillStyle = "#ffd977";
  ctx.font = "bold 44px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("The mail crosses the fog", W / 2, 228);
  ctx.fillStyle = "#f4ead2";
  ctx.font = "22px Georgia";
  const mins = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  ctx.fillText("Prow lit, sail tied, great lamp burning.", W / 2, 278);
  ctx.fillText("Solved in " + state.moves + " moves, about " + mins + " minute" + (mins === 1 ? "" : "s") + ".", W / 2, 314);
  ctx.fillText("Gullhaven keeps its light. — The End —", W / 2, 356);
  ctx.textAlign = "left";
  drawLantern(ctx, 360, 190, true, t);
  drawLantern(ctx, 920, 190, true, t);
}

function frame(now) {
  const t = (now - startTime) / 1000;
  // walking
  const dx = wrenTarget - wrenX;
  if (Math.abs(dx) > 4) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 4.6);
    wrenX += step;
    walkPhase += 0.32;
    facing = dx > 0 ? 1 : -1;
  } else {
    walkPhase = 0;
    if (pendingHotspot) { const h = pendingHotspot; pendingHotspot = null; doInteract(h); }
  }
  if (state.scene === "harbour") drawHarbour(ctx, state, t);
  else if (state.scene === "lighthouse") drawLighthouse(ctx, state, t);
  else drawCliff(ctx, state, t);
  if (state.scene === "harbour") drawBram(ctx, 890, 548, state, t);
  const carrying = state.inventory.includes("litlantern");
  drawWren(ctx, wrenX, 552, facing, walkPhase, carrying);
  if (carrying) drawLantern(ctx, wrenX + facing * 52, 552 - 108, true, t);
  drawInterface(t);
  if (state.won) drawWin(t);
  if (showHelp) drawHelp();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
