// main.js — the engine of "A Letter for the Lighthouse".
// Boots the canvas, runs the loop, routes mouse and keyboard input,
// walks Wren to the hotspot she clicked, and shows the dialogue queue.
// A ?shot= URL preset (shot=cover|square|light|ending) restores a saved
// story state so a playtester can jump straight to a moment of the game.

import { SCENES } from './scenes.js';
import { onHotspot, goToScene, objectiveFor } from './puzzles.js';
import { createInventory, renderInventory, selectItem } from './inventory.js';
import { sounds } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const dialogueBox = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const dialogueTextEl = document.getElementById('dialogue-text');
const hotspotLabel = document.getElementById('hotspot-label');
const objectiveEl = document.getElementById('objective-text');
const titleCard = document.getElementById('title-card');
const endingCard = document.getElementById('ending');
const endingText = document.getElementById('ending-text');
const endingStats = document.getElementById('ending-stats');

const WALK_SPEED = 260;

function freshFlags() {
  return {
    letterTaken: false, stampFound: false, stampTaken: false,
    stampReturned: false, tokenGiven: false, lampTaken: false,
    lampFilled: false, lampLit: false, triedFerry: false,
    ferried: false, keyTaken: false, doorOpen: false,
    adaAwake: false, letterGiven: false,
  };
}

const state = {
  scene: 'postOffice',
  scenes: SCENES,
  flags: freshFlags(),
  inventory: createInventory(),
  wren: { x: 1140, targetX: 1140, facing: -1, walk: 0, moving: false },
  time: 0,
  started: false,
  finished: false,
  clicks: 0,
  startedAt: 0,
};

const game = {
  state,
  sayLines(lines) {
    dialogueQueue.push(...lines);
    showNextLine();
  },
  afterDialogue(fn) {
    afterQueue.push(fn);
  },
  refreshInventory() {
    renderInventory(state.inventory, pickItem);
    updateObjective();
  },
  finish() {
    state.finished = true;
    sounds.delivered();
    const seconds = Math.round((Date.now() - state.startedAt) / 1000);
    const minutes = Math.floor(seconds / 60);
    endingText.textContent = 'Ada reads the letter by lamplight, and the lighthouse beam sweeps ' +
      'the sea one more time before dawn. Somewhere below, the ferry is already on its way home.';
    endingStats.textContent = `Delivered in ${minutes}m ${seconds % 60}s · ${state.clicks} clicks · ` +
      'Thank you for playing "A Letter for the Lighthouse".';
    setTimeout(() => {
      endingCard.classList.remove('hidden');
      window.__shotReady = true;
    }, 900);
  },
};

let dialogueQueue = [];
let afterQueue = [];
let currentLine = null;
let typeTimer = null;

function pickItem(id) {
  selectItem(state.inventory, id);
  game.refreshInventory();
  updateCursor();
}

function showNextLine() {
  if (typeTimer) {
    clearInterval(typeTimer);
    typeTimer = null;
  }
  if (dialogueQueue.length === 0) {
    dialogueBox.classList.add('hidden');
    currentLine = null;
    const fns = afterQueue.splice(0);
    fns.forEach((fn) => fn());
    return;
  }
  const line = dialogueQueue.shift();
  currentLine = line;
  speakerEl.textContent = line.speaker;
  dialogueBox.classList.remove('hidden');
  dialogueTextEl.textContent = '';
  let i = 0;
  sounds.talk();
  typeTimer = setInterval(() => {
    i += 1;
    dialogueTextEl.textContent = line.text.slice(0, i);
    if (i >= line.text.length) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }, 18);
}

function advanceDialogue() {
  if (typeTimer) {
    clearInterval(typeTimer);
    typeTimer = null;
    dialogueTextEl.textContent = currentLine.text;
    return;
  }
  showNextLine();
}

dialogueBox.addEventListener('click', advanceDialogue);

function updateObjective() {
  objectiveEl.textContent = objectiveFor(state);
}

function updateCursor() {
  const sel = state.inventory.selected;
  canvas.style.cursor = sel ? 'copy' : 'default';
}

// Walk Wren toward a target x, then run the waiting action.
let pendingAction = null;

function walkTo(x, action) {
  state.wren.targetX = Math.max(60, Math.min(1220, x));
  state.wren.moving = true;
  pendingAction = action;
}

function hotspotAt(px, py) {
  const scene = SCENES[state.scene];
  for (const h of scene.hotspots) {
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (evt.clientX - rect.left) * scaleX,
    y: (evt.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener('click', (evt) => {
  if (!state.started || state.finished) return;
  if (dialogueQueue.length > 0 || currentLine) return;
  const { x, y } = canvasPos(evt);
  state.clicks += 1;
  const h = hotspotAt(x, y);
  if (h) {
    const cx = h.x + h.w / 2;
    walkTo(cx, () => {
      state.wren.facing = cx >= state.wren.x ? 1 : -1;
      onHotspot(game, h.id);
    });
  } else {
    walkTo(x, null);
  }
});

canvas.addEventListener('mousemove', (evt) => {
  if (!state.started || state.finished) return;
  const { x, y } = canvasPos(evt);
  const h = hotspotAt(x, y);
  if (h && dialogueQueue.length === 0 && !currentLine) {
    hotspotLabel.textContent = h.label + (state.inventory.selected ? ` — use ${state.inventory.selected}` : '');
    hotspotLabel.style.left = `${evt.clientX - canvas.getBoundingClientRect().left}px`;
    hotspotLabel.style.top = `${evt.clientY - canvas.getBoundingClientRect().top}px`;
    hotspotLabel.classList.remove('hidden');
    canvas.style.cursor = 'pointer';
  } else {
    hotspotLabel.classList.add('hidden');
    updateCursor();
  }
});

document.addEventListener('keydown', (evt) => {
  if (!state.started) return;
  if (evt.key === ' ' || evt.key === 'Enter') {
    if (currentLine || dialogueQueue.length > 0) {
      evt.preventDefault();
      advanceDialogue();
    }
    return;
  }
  if (evt.key === 'Escape') {
    state.inventory.selected = null;
    game.refreshInventory();
    return;
  }
  const n = Number(evt.key);
  if (n >= 1 && n <= 6) {
    const id = state.inventory.items[n - 1];
    if (id) {
      selectItem(state.inventory, id);
      game.refreshInventory();
    }
  }
  if (evt.key === 'Tab') {
    evt.preventDefault();
    const scene = SCENES[state.scene];
    const idx = scene.hotspots.findIndex((h) => h.id === tabFocus);
    const next = scene.hotspots[(idx + 1) % scene.hotspots.length];
    tabFocus = next.id;
    hotspotLabel.textContent = next.label;
    const rect = canvas.getBoundingClientRect();
    hotspotLabel.style.left = `${(next.x / 1280) * rect.width}px`;
    hotspotLabel.style.top = `${(next.y / 720) * rect.height}px`;
    hotspotLabel.classList.remove('hidden');
  }
});
let tabFocus = null;

document.getElementById('begin-button').addEventListener('click', () => {
  titleCard.classList.add('hidden');
  state.started = true;
  state.startedAt = Date.now();
  updateObjective();
  game.sayLines([
    { speaker: 'Wren', text: 'Evening in Tallowmere. One letter left in my satchel — for Ada Voss, up at the lighthouse.' },
    { speaker: 'Wren', text: 'Mrs. Heddle is inside. Best start there.' },
  ]);
  window.__shotReady = true;
});

document.getElementById('again-button').addEventListener('click', () => {
  location.reload();
});

// ------------------------------------------------------------ shot presets
// Saved story states for playtesting and screenshots. Each one is a real
// state of the game, reached by playing; the preset only skips the walking.
function applyShotPreset(name) {
  const f = state.flags;
  const inv = state.inventory;
  const put = (id) => { if (!inv.items.includes(id)) inv.items.push(id); };
  if (name === 'cover') {
    // Post office, letter and lamp in the satchel, Heddle mid-conversation.
    f.letterTaken = true;
    f.lampTaken = true;
    put('letter');
    put('lamp');
    state.wren.x = 130;
    state.wren.targetX = 130;
    state.wren.facing = 1;
    game.sayLines([
      { speaker: 'Mrs. Heddle', text: 'That letter again? Third time it has come back to me. Ada Voss never collects her post.' },
    ]);
  } else if (name === 'square') {
    f.letterTaken = true;
    f.lampTaken = true;
    f.stampReturned = true;
    f.tokenGiven = true;
    put('letter');
    put('lamp');
    put('token');
    goToScene(state, 'square');
    state.wren.x = 200;
    state.wren.targetX = 200;
    state.wren.facing = 1;
    game.sayLines([
      { speaker: 'Bram', text: 'Token, is it? Good. But look at that sky — you will not see the path without a lit lamp.' },
    ]);
  } else if (name === 'light') {
    f.letterTaken = true;
    f.lampTaken = true;
    f.lampFilled = true;
    f.lampLit = true;
    f.stampReturned = true;
    f.tokenGiven = true;
    f.ferried = true;
    f.keyTaken = true;
    put('letter');
    put('lampLit');
    put('key');
    goToScene(state, 'lighthouse');
    state.wren.x = 180;
    state.wren.targetX = 180;
    state.wren.facing = 1;
    game.sayLines([
      { speaker: 'Wren', text: 'The key turns. Warm air, and the smell of tea gone cold. Ada is inside.' },
    ]);
  } else if (name === 'ending') {
    f.letterTaken = true;
    f.lampLit = true;
    f.ferried = true;
    f.doorOpen = true;
    f.adaAwake = true;
    f.letterGiven = true;
    put('lampLit');
    goToScene(state, 'lighthouseInside');
    state.wren.x = 200;
    state.wren.targetX = 200;
    state.wren.facing = 1;
    game.sayLines([
      { speaker: 'Ada Voss', text: '...It is from my sister. After all these years. She writes that the orchard is in bloom.' },
    ]);
  }
  game.refreshInventory();
  updateObjective();
}

// ------------------------------------------------------------- render loop
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // Walk Wren.
  const w = state.wren;
  if (w.moving) {
    const dx = w.targetX - w.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.moving = false;
      w.walk = 0;
      if (pendingAction) {
        const fn = pendingAction;
        pendingAction = null;
        fn();
      }
    } else {
      w.x += Math.sign(dx) * step;
      w.facing = Math.sign(dx);
      w.walk += dt;
      if (Math.floor(w.walk * 6) !== Math.floor((w.walk - dt) * 6)) sounds.step();
    }
  }

  const scene = SCENES[state.scene];
  ctx.clearRect(0, 0, 1280, 720);
  scene.paint(ctx, state);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- boot
game.refreshInventory();
updateObjective();
requestAnimationFrame(frame);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  titleCard.classList.add('hidden');
  state.started = true;
  state.startedAt = Date.now();
  applyShotPreset(shot);
  // Let the dialogue finish typing before the screenshot is taken.
  setTimeout(() => { window.__shotReady = true; }, 2600);
} else {
  window.__shotReady = false;
}
