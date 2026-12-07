// puzzles.js — the story's machinery: what happens when Wren reaches a
// hotspot, with empty hands or with an object selected. Every puzzle is
// solved from the story (a stamp for a token, oil and flame for a lamp,
// a key under the mat), never by combining everything with everything.

import {
  heddleLines, bramLines, adaLines, NARRATION as N,
} from './dialogue.js';
import { hasItem, addItem, removeItem, replaceItem } from './inventory.js';

// Objective text shown at the top of the screen, by story beat.
export function objectiveFor(state) {
  const f = state.flags;
  if (f.letterGiven) return 'Delivered. The letter is in Ada\'s hands at last.';
  if (f.adaAwake) return 'Give Ada the letter.';
  if (f.doorOpen) return 'Wake Ada Voss — gently.';
  if (f.ferried) return 'Reach the lighthouse door. Mind the dark.';
  if (f.tokenGiven && f.lampLit) return 'Show Bram the token and cross the water.';
  if (f.tokenGiven) return 'Light the lamp: oil from the barrel, flame from the brazier.';
  if (f.stampReturned) return 'Take the ferry token from Mrs. Heddle.';
  if (f.letterTaken) return 'Find Mrs. Heddle\'s brass stamp — she lost it near the wall clock.';
  return 'Take the letter for Ada Voss from the pigeonholes.';
}

// Change scene, placing Wren at the new scene's spawn point.
export function goToScene(state, sceneId) {
  state.scene = sceneId;
  state.wren.x = state.scenes[sceneId].spawnX;
  state.wren.targetX = state.wren.x;
  state.wren.facing = 1;
  state.wren.walk = 0;
}

// The main entry: Wren has arrived at a hotspot. Returns nothing; it queues
// dialogue, moves items, or changes the scene through the `game` callbacks.
export function onHotspot(game, hotspotId) {
  const state = game.state;
  const f = state.flags;
  const inv = state.inventory;
  const used = inv.selected;
  const queue = (lines) => game.sayLines(lines);
  const scene = state.scene;

  // --- Using a selected object on a hotspot -------------------------------
  if (used) {
    const item = used;
    inv.selected = null;
    game.refreshInventory();
    if (scene === 'postOffice' && hotspotId === 'heddle' && item === 'stamp') {
      removeItem(inv, 'stamp');
      f.stampReturned = true;
      const lines = [...N.stampGiven, ...heddleLines(state)];
      f.tokenGiven = true;
      addItem(inv, 'token');
      game.refreshInventory();
      queue([...lines, ...N.tokenTaken]);
      return;
    }
    if (scene === 'square' && hotspotId === 'barrel' && item === 'lamp') {
      f.lampFilled = true;
      queue(N.barrelFill);
      return;
    }
    if (scene === 'square' && hotspotId === 'brazier' && item === 'lamp' && f.lampFilled) {
      replaceItem(inv, 'lamp', 'lampLit');
      f.lampLit = true;
      game.refreshInventory();
      queue(N.brazierLight);
      return;
    }
    if (scene === 'square' && hotspotId === 'bram' && item === 'token' && f.lampLit) {
      f.ferried = true;
      removeItem(inv, 'token');
      game.refreshInventory();
      queue(N.ferryReady);
      game.afterDialogue(() => goToScene(state, 'lighthouse'));
      return;
    }
    if (scene === 'square' && hotspotId === 'bram' && item === 'token' && !f.lampLit) {
      queue(bramLines(state));
      return;
    }
    if (scene === 'lighthouse' && hotspotId === 'door' && item === 'key') {
      f.doorOpen = true;
      removeItem(inv, 'key');
      game.refreshInventory();
      queue(N.doorOpen);
      game.afterDialogue(() => goToScene(state, 'lighthouseInside'));
      return;
    }
    if (scene === 'lighthouseInside' && hotspotId === 'ada' && item === 'letter') {
      removeItem(inv, 'letter');
      f.letterGiven = true;
      f.adaAwake = true;
      game.refreshInventory();
      queue(adaLines(state));
      game.afterDialogue(() => game.finish());
      return;
    }
    if (scene === 'lighthouseInside' && hotspotId === 'ada' && item === 'lampLit') {
      queue([{
        speaker: 'Wren',
        text: 'I hold the lamp up. Ada sleeps on, her face soft in the lamplight. The letter is what will wake her.',
      }]);
      return;
    }
    queue(N.wrongItem);
    return;
  }

  // --- Plain clicks -------------------------------------------------------
  if (scene === 'postOffice') {
    if (hotspotId === 'pigeonholes') {
      if (!f.letterTaken) {
        f.letterTaken = true;
        addItem(inv, 'letter');
        game.refreshInventory();
        queue(N.pigeonholesLetter);
      } else queue(N.pigeonholesEmpty);
      return;
    }
    if (hotspotId === 'clock') {
      if (!f.stampFound) {
        f.stampFound = true;
        queue(N.clockNoStamp);
      } else if (!f.stampTaken) {
        f.stampTaken = true;
        addItem(inv, 'stamp');
        game.refreshInventory();
        queue(N.clockStamp);
      } else queue(N.nothingHere);
      return;
    }
    if (hotspotId === 'heddle') {
      queue(heddleLines(state));
      return;
    }
    if (hotspotId === 'lamp') {
      if (!hasItem(inv, 'lamp') && !hasItem(inv, 'lampLit') && !f.lampTaken) {
        f.lampTaken = true;
        addItem(inv, 'lamp');
        game.refreshInventory();
        queue(N.lampTaken);
      } else queue(N.lampAlready);
      return;
    }
    if (hotspotId === 'door') {
      goToScene(state, 'square');
      return;
    }
  }

  if (scene === 'square') {
    if (hotspotId === 'bram') {
      if (f.tokenGiven && f.lampLit) {
        f.ferried = true;
        removeItem(inv, 'token');
        game.refreshInventory();
        queue(N.ferryReady);
        game.afterDialogue(() => goToScene(state, 'lighthouse'));
      } else {
        if (!f.triedFerry) f.triedFerry = true;
        queue(bramLines(state));
      }
      return;
    }
    if (hotspotId === 'brazier') {
      if (hasItem(inv, 'lamp') && f.lampFilled) {
        replaceItem(inv, 'lamp', 'lampLit');
        f.lampLit = true;
        game.refreshInventory();
        queue(N.brazierLight);
      } else queue(N.brazierNoLamp);
      return;
    }
    if (hotspotId === 'barrel') {
      if (hasItem(inv, 'lamp') && !f.lampFilled) {
        f.lampFilled = true;
        queue(N.barrelFill);
      } else queue(N.barrelEmpty);
      return;
    }
    if (hotspotId === 'ferry') {
      queue(N.ferryNoToken);
      return;
    }
    if (hotspotId === 'well') {
      queue(N.well);
      return;
    }
    if (hotspotId === 'gate') {
      goToScene(state, 'postOffice');
      return;
    }
  }

  if (scene === 'lighthouse') {
    if (hotspotId === 'doormat') {
      if (!f.keyTaken) {
        f.keyTaken = true;
        addItem(inv, 'key');
        game.refreshInventory();
        queue(N.doormatKey);
      } else queue(N.nothingHere);
      return;
    }
    if (hotspotId === 'door') {
      if (!f.lampLit) {
        queue(N.doorNoLamp);
      } else if (!f.doorOpen) {
        queue(N.doorLocked);
      }
      return;
    }
    if (hotspotId === 'tower') {
      queue(N.tower);
      return;
    }
    if (hotspotId === 'sign') {
      queue(N.sign);
      return;
    }
    if (hotspotId === 'sea') {
      queue(N.sea);
      return;
    }
  }

  if (scene === 'lighthouseInside') {
    if (hotspotId === 'ada') {
      if (f.letterGiven) {
        queue(adaLines(state));
      } else if (!f.adaAwake) {
        queue(adaLines(state));
      } else {
        queue(adaLines(state));
      }
      return;
    }
    if (hotspotId === 'bell') {
      if (!f.adaAwake) {
        f.adaAwake = true;
        queue([...N.bell, ...adaLines(state)]);
      } else {
        queue([{ speaker: 'Wren', text: 'No need to ring again — Ada is awake, and waiting for her letter.' }]);
      }
      return;
    }
    if (hotspotId === 'logbook') {
      queue(N.logbook);
      return;
    }
    if (hotspotId === 'window') {
      queue(N.window);
      return;
    }
    if (hotspotId === 'stairs') {
      queue(N.stairs);
      return;
    }
  }
}
