// Story data for The Lantern Keeper's Last Tide.
// Wren must relight the harbour lantern before the fog tide strands
// the mail boat. Every puzzle answer is spoken aloud by someone first.

export const ITEMS = {
  watch:    { name: "Pocket watch",  hint: "Stopped at 18:40. The tide will not wait." },
  matches:  { name: "Matchbox",      hint: "Three dry matches. Bram counted them twice." },
  rope:     { name: "Coil of rope",  hint: "Tarred hemp, strong enough for a sail." },
  lantern:  { name: "Empty lantern", hint: "Cold glass, a thirsty wick." },
  oilcan:   { name: "Oil can",       hint: "Lamp oil, filled to the brim." },
  litlantern:{ name: "Lit lantern",  hint: "A small sun in a brass cage." },
  token:    { name: "Ferry token",   hint: "Bram's brass token. One crossing, paid." },
  chart:    { name: "Tide chart",    hint: "Reef safe at low water, 18:40 sharp." },
};

export const VERBS = ["Look", "Take", "Use", "Talk"];

// Hotspots per scene: x,y,w,h in the 1280x720 canvas, walkX = where
// Wren stands to use it. Labels are what the cursor announces.
export const SCENES = {
  harbour: {
    title: "Gullhaven Harbour — first fog",
    objective: "Objective: learn why the mail boat cannot cross.",
    hotspots: [
      { id: "bram",    label: "Bram the ferryman", x: 830, y: 300, w: 120, h: 240, walkX: 790 },
      { id: "crate",   label: "Fish crate",        x: 300, y: 430, w: 150, h: 110, walkX: 380 },
      { id: "chartboard", label: "Tide board",     x: 520, y: 300, w: 130, h: 170, walkX: 580 },
      { id: "boat",    label: "Mail boat Petrel",  x: 950, y: 380, w: 300, h: 170, walkX: 930 },
      { id: "lanternhook", label: "Lantern hook",  x: 120, y: 260, w: 90,  h: 180, walkX: 200 },
      { id: "tolighthouse", label: "Path to lighthouse", x: 0, y: 200, w: 110, h: 340, walkX: 90 },
    ],
  },
  lighthouse: {
    title: "Keeper's Cottage — lamp room store",
    objective: "Objective: find what a cold lantern needs.",
    hotspots: [
      { id: "shelf",   label: "Oil shelf",     x: 180, y: 240, w: 260, h: 200, walkX: 320 },
      { id: "logbook", label: "Keeper's logbook", x: 560, y: 380, w: 150, h: 110, walkX: 620 },
      { id: "stove",   label: "Iron stove",    x: 820, y: 330, w: 170, h: 210, walkX: 830 },
      { id: "window",  label: "Fog window",    x: 1020, y: 180, w: 180, h: 220, walkX: 1040 },
      { id: "toharbour", label: "Door to harbour", x: 0, y: 240, w: 110, h: 300, walkX: 90 },
      { id: "tocliff", label: "Stairs to the lamp", x: 1160, y: 200, w: 120, h: 340, walkX: 1150 },
    ],
  },
  cliff: {
    title: "The Lamp Gallery — above the fog",
    objective: "Objective: one light for the reef, one for the boat.",
    hotspots: [
      { id: "greatlamp", label: "Great lamp",   x: 520, y: 150, w: 240, h: 300, walkX: 640 },
      { id: "nest",    label: "Gull nest",     x: 200, y: 400, w: 170, h: 110, walkX: 300 },
      { id: "mirror",  label: "Signal mirror", x: 920, y: 300, w: 140, h: 190, walkX: 960 },
      { id: "bell",    label: "Fog bell",      x: 1080, y: 200, w: 130, h: 200, walkX: 1100 },
      { id: "downstairs", label: "Stairs down", x: 0, y: 240, w: 110, h: 300, walkX: 90 },
    ],
  },
};

export const OPENING = [
  ["Wren", "Fog's coming in sideways, Bram. The Petrel still tied up?"],
  ["Bram", "Tied and blind, keeper. No prow lantern, no crossing."],
  ["Bram", "Light me a lantern and I'll row the mail myself."],
];
