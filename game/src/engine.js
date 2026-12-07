// Game state and puzzle logic. Bram remembers everything: his lines
// change after the chart, the rope, the oil and the lit lantern, so
// the story — not item-combining at random — tells you what is next.

import { ITEMS, OPENING } from "./story.js";

export function newState() {
  return {
    scene: "harbour",
    verb: "Look",
    selectedItem: null,
    inventory: ["watch", "matches"],
    flags: {},
    dialogue: OPENING.map(([who, text]) => ({ who, text })),
    lineIndex: 0,
    objective: "Objective: learn why the mail boat cannot cross.",
    won: false,
    moves: 0,
    startedAt: Date.now(),
  };
}

export function say(state, lines) {
  state.dialogue = lines.map(([who, text]) => ({ who, text }));
  state.lineIndex = 0;
}

export function currentLine(state) {
  return state.dialogue[Math.min(state.lineIndex, state.dialogue.length - 1)] || null;
}

export function advanceLine(state) {
  if (state.lineIndex < state.dialogue.length - 1) state.lineIndex++;
}

function has(state, item) { return state.inventory.includes(item); }
function give(state, item) { if (!has(state, item)) state.inventory.push(item); }
function takeAway(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

// Using one inventory item on another: only the story's own pairs work.
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join("+");
  if (pair === "lantern+oilcan") {
    state.flags.lanternOiled = true;
    say(state, [
      ["Wren", "Oil in, wick trimmed, can still half full for the great lamp."],
      ["Wren", "Three matches, Bram said. No pressure."],
    ]);
    state.objective = "Objective: light the lantern with the matches.";
    return true;
  }
  if (pair === "lantern+matches") {
    if (!state.flags.lanternOiled) {
      say(state, [["Wren", "A dry wick just smokes. It needs oil first — the cottage shelf."]]);
    } else {
      takeAway(state, "lantern");
      give(state, "litlantern");
      state.flags.lanternLit = true;
      say(state, [
        ["Wren", "Catch… catch… YES. Look at that, a pocket sunrise."],
        ["Wren", "Bram can have his crossing now. Or the boat can."],
      ]);
      state.objective = "Objective: give the lit lantern to Bram, or hang it on the Petrel.";
    }
    return true;
  }
  if (pair === "matches+oilcan") {
    say(state, [["Wren", "Absolutely not. The harbour has enough problems."]]);
    return true;
  }
  say(state, [["Wren", "Those two have nothing to say to each other."]]);
  return false;
}

function bramTalk(state) {
  const f = state.flags;
  if (f.gaveLantern && !f.sailTied) {
    say(state, [
      ["Bram", "Lantern's grand, keeper. Now that sail wants tying before the tide turns."],
      ["Bram", "Rope's in the fish crate, where it always is."],
    ]);
  } else if (f.gaveLantern && f.sailTied && !f.greatLampLit) {
    say(state, [
      ["Bram", "Boat's ready, but the reef's still blind. The great lamp, Wren."],
      ["Bram", "Oil her, light her — same as any lantern, only prouder."],
    ]);
  } else if (f.greatLampLit) {
    say(state, [
      ["Bram", "There she shines. Reef lit, prow lit, sail tied."],
      ["Bram", "Climb aboard, keeper. The mail waits for no fog."],
    ]);
  } else if (f.readChart && !f.tookLantern) {
    say(state, [
      ["Bram", "Low water 18:40, aye. My lantern's on the hook, cold as charity."],
      ["Bram", "Fetch it, oil it from the cottage, light it. In that order."],
    ]);
  } else if (f.lanternLit) {
    say(state, [["Bram", "Is that light I smell? Hand it over, keeper, hand it over!"]]);
  } else {
    say(state, [
      ["Bram", "Fog tide's the worst kind. Reef eats boats it cannot see."],
      ["Bram", "Read the tide board, then fetch my lantern off its hook."],
    ]);
  }
}

function useBoat(state) {
  const f = state.flags;
  if (has(state, "litlantern")) {
    takeAway(state, "litlantern");
    f.lanternOnBoat = true;
    f.gaveLantern = true;
    give(state, "token");
    say(state, [
      ["Wren", "There. Prow lantern hung, bright as a promise."],
      ["Bram", "My token for the crossing, keeper. Earned twice over."],
    ]);
    state.objective = "Objective: tie the sail with rope, then light the great lamp.";
    return;
  }
  if (!f.gaveLantern) {
    say(state, [["Bram", "Not without a prow light, she doesn't. Fog eats the unlit."]]);
    return;
  }
  if (!f.sailTied) {
    say(state, [["Wren", "The sail's loose. Rope first — the fish crate by the board."]]);
    return;
  }
  if (!f.greatLampLit) {
    say(state, [
      ["Bram", "Prow's lit, sail's tied, but the reef is blind."],
      ["Bram", "Light the great lamp up top and we are away."],
    ]);
    return;
  }
  state.won = true;
  say(state, [
    ["Bram", "Cast off! Mind the reef markers, keeper!"],
    ["Wren", "Mail away, fog beaten, tide kept. Not bad for one evening."],
  ]);
  state.objective = "The Petrel crosses. Gullhaven keeps its light.";
}

// One hotspot, one verb. Returns a scene name when travel happens.
export function interact(state, hotspotId) {
  const verb = state.verb;
  const item = state.selectedItem;
  const f = state.flags;
  state.moves++;

  if (item) {
    // Using a held item on a hotspot.
    if (hotspotId === "bram" && item === "litlantern") {
      takeAway(state, "litlantern");
      f.gaveLantern = true;
      f.lanternOnBoat = true;
      give(state, "token");
      say(state, [
        ["Bram", "Ha! A pocket sunrise. On the prow she goes."],
        ["Bram", "My token, keeper. And tie that sail with crate rope."],
      ]);
      state.objective = "Objective: tie the sail with rope, then light the great lamp.";
      return null;
    }
    if (hotspotId === "boat" && item === "rope") {
      takeAway(state, "rope");
      f.sailTied = true;
      say(state, [
        ["Wren", "Round the cleat, twice, and a keeper's knot. Sail tied."],
        ["Bram", "Now the great lamp, and Gullhaven can breathe."],
      ]);
      state.objective = "Objective: light the great lamp above the fog.";
      return null;
    }
    if (hotspotId === "greatlamp" && item === "oilcan") {
      f.lampOiled = true;
      say(state, [["Wren", "Oil for the great lamp too. She drinks deep."]]);
      return null;
    }
    if (hotspotId === "greatlamp" && item === "matches") {
      if (!f.lampOiled && !f.tookOil) {
        say(state, [["Wren", "Dry as a sermon. She needs oil from the cottage shelf."]]);
      } else if (!f.lampOiled) {
        say(state, [["Wren", "Oil first, flame second. Bram's order, and he's right."]]);
      } else {
        f.greatLampLit = true;
        say(state, [
          ["Wren", "Catch… and Gullhaven has its eye back."],
          ["Bram", "THERE she is! Boat, keeper — we cross on the tide!"],
        ]);
        state.objective = "Objective: board the Petrel and cross the fog tide.";
      }
      return null;
    }
    if (hotspotId === "stove" && item === "lantern") {
      say(state, [["Wren", "Warming the glass won't light it. Oil, then a match."]]);
      return null;
    }
    say(state, [["Wren", "The " + ITEMS[item].name.toLowerCase() + " does nothing there."]]);
    return null;
  }

  switch (hotspotId) {
    case "tolighthouse": return "lighthouse";
    case "toharbour": return "harbour";
    case "tocliff": return "cliff";
    case "downstairs": return "lighthouse";
    case "bram":
      if (verb === "Talk" || verb === "Use") bramTalk(state);
      else say(state, [["Wren", "Bram. Forty years of fog in that beard."]]);
      return null;
    case "crate":
      if (verb === "Take" && !f.tookRope) {
        f.tookRope = true; give(state, "rope");
        say(state, [["Wren", "One coil of tarred rope. The sail will thank me."]]);
      } else if (f.tookRope) say(state, [["Wren", "Fish, mostly. The rope was the treasure."]]);
      else say(state, [["Wren", "A coil of rope sits on the fish. Take it, Wren."]]);
      return null;
    case "chartboard":
      f.readChart = true;
      if (verb === "Take" && !has(state, "chart")) {
        give(state, "chart");
        say(state, [["Wren", "I'll borrow the chart. Low water 18:40, reef safe."]]);
      } else {
        say(state, [
          ["Wren", "Low water 18:40. The reef is safe exactly then."],
          ["Bram", "And blind without light. Lantern, keeper. Hook."],
        ]);
      }
      if (!f.tookLantern) state.objective = "Objective: take Bram's lantern from its hook.";
      return null;
    case "lanternhook":
      if (!f.tookLantern && (verb === "Take" || verb === "Use")) {
        f.tookLantern = true; give(state, "lantern");
        say(state, [["Wren", "Cold, empty, thirsty. Oil from the cottage shelf."]]);
        state.objective = "Objective: fill the lantern with oil from the cottage.";
      } else if (f.lanternHung) say(state, [["Wren", "It burns steady on its hook."]]);
      else say(state, [["Wren", "An empty hook, swinging in the fog."]]);
      return null;
    case "boat":
      if (verb === "Use") useBoat(state);
      else say(state, [["Wren", "The Petrel. Mail sacks, loose sail, no prow light. Yet."]]);
      return null;
    case "shelf":
      if (verb === "Take" && !f.tookOil) {
        f.tookOil = true; give(state, "oilcan");
        say(state, [["Wren", "Lamp oil, full can. Lantern first, great lamp if needed."]]);
        if (has(state, "lantern")) state.objective = "Objective: use the oil can on the lantern.";
      } else if (f.tookOil) say(state, [["Wren", "Bottles and tins. The oil can was the prize."]]);
      else say(state, [["Wren", "An oil can, labelled in Bram's best handwriting."]]);
      return null;
    case "logbook":
      say(state, [
        ["Wren", "\"Fog tide. Light the small light, then the great one.\""],
        ["Wren", "\"In that order, or the reef keeps the mail.\" — Keeper Ana"],
      ]);
      return null;
    case "stove":
      say(state, [["Wren", "Warm iron, kettle singing. Not a lantern lighter, though."]]);
      return null;
    case "window":
      say(state, [["Wren", "Fog like wet wool. The harbour lights are drowning in it."]]);
      return null;
    case "greatlamp":
      if (f.greatLampLit) say(state, [["Wren", "She burns. Gullhaven can see its own hands again."]]);
      else if (verb === "Use") say(state, [["Wren", "Oil her, then a match. Same as any lantern, only prouder."]]);
      else say(state, [["Wren", "The great lamp, cold. The reef below is blind."]]);
      return null;
    case "nest":
      if (verb === "Take" && !f.tookChart) {
        f.tookChart = true; give(state, "chart");
        say(state, [["Wren", "A tide chart in the nest! The gulls collect paperwork."]]);
      } else say(state, [["Wren", "Two eggs and a very judgemental gull."]]);
      return null;
    case "mirror":
      say(state, [["Wren", "Signal mirror. In this fog it signals only itself."]]);
      return null;
    case "bell":
      say(state, [
        ["Wren", "The fog bell. One ring for home, two for help."],
        ["Bram", "Save it, keeper. Light beats noise tonight."],
      ]);
      return null;
    default:
      say(state, [["Wren", "Nothing to do there."]]);
      return null;
  }
}
