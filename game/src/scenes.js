// scenes.js — the four painted places of Tallowmere and the spots in them
// Wren can click. A scene paints itself and lists its hotspots; what a
// hotspot DOES lives in puzzles.js, so art and story stay separate.

import {
  makeRng,
  paintSky, paintSun, paintStars, paintMoon, paintHills, paintFloor,
  paintGround, paintHouse, paintArchedWindow, paintWren, paintHeddle,
  paintBram, paintAda, paintLampIcon, paintGrainAndVignette,
} from './painter.js';

const W = 1280;
const H = 720;
const grainRng = makeRng(20261206);

function hotspot(id, x, y, w, h, label) {
  return { id, x, y, w, h, label };
}

// ---------------------------------------------------------------- post office
function paintPostOffice(ctx, state) {
  paintSky(ctx, W, H, '#3a2a4e', '#6b4a5e', '#c98a5a');
  // Back wall.
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = '#6b4a38';
  ctx.fillRect(0, 0, W, 12);
  // Wainscot.
  ctx.fillStyle = '#4a2f24';
  ctx.fillRect(0, 470, W, 90);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(W, 470);
  ctx.stroke();
  paintFloor(ctx, 560, W, 160, '#7a5a3a', '#5d4226');
  // Window with evening light.
  paintArchedWindow(ctx, 96, 90, 120, 190, true);
  paintSun(ctx, 156, 190, 26, '#ffd97a');
  // Pigeonholes: a wall of little cubbies, one holding the letter.
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(880, 110, 300, 250);
  ctx.fillStyle = '#4a2f20';
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const x = 892 + c * 58;
      const y = 122 + r * 58;
      ctx.fillStyle = '#2a1a10';
      ctx.fillRect(x, y, 50, 48);
      ctx.strokeStyle = '#6b4a30';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 50, 48);
    }
  }
  if (!state.flags.letterTaken) {
    // The letter, peeking out of its cubby.
    ctx.save();
    ctx.translate(952, 182);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#f3e9d2';
    ctx.fillRect(-16, -22, 34, 46);
    ctx.strokeStyle = '#b8a888';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-16, -22, 34, 46);
    ctx.fillStyle = '#8a2a2a';
    ctx.beginPath();
    ctx.arc(1, 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3e9d2';
    ctx.font = 'bold 9px Georgia';
    ctx.fillText('A', -2, 5);
    ctx.restore();
  }
  // Wall clock; the stamp hides behind it until found.
  ctx.fillStyle = '#2a1a10';
  ctx.beginPath();
  ctx.arc(660, 150, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath();
  ctx.arc(660, 150, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(660, 150);
  ctx.lineTo(660, 122);
  ctx.moveTo(660, 150);
  ctx.lineTo(682, 158);
  ctx.stroke();
  if (state.flags.stampFound && !state.flags.stampTaken) {
    ctx.save();
    ctx.translate(660, 208);
    ctx.rotate(0.3);
    ctx.fillStyle = '#c8963e';
    ctx.fillRect(-12, -8, 24, 16);
    ctx.fillStyle = '#8a6d2b';
    ctx.fillRect(-12, 8, 24, 5);
    ctx.restore();
  }
  // Counter and the postmaster.
  ctx.fillStyle = '#4a2f20';
  ctx.fillRect(300, 430, 420, 130);
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(290, 420, 440, 16);
  paintHeddle(ctx, 510, 430, 1.15);
  // Desk lamp on the counter.
  paintLampIcon(ctx, 690, 408, 1.5, false);
  // Door out to the square.
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(1180, 300, 90, 260);
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(1190, 312, 70, 248);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.arc(1200, 440, 5, 0, Math.PI * 2);
  ctx.fill();
  // Sign over the door, tucked above the pigeonholes where it stays clear.
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'italic 15px Georgia';
  ctx.fillText('to the square →', 1085, 90);
  // Wren.
  paintWren(ctx, state.wren.x, 640, 1.1, {
    facing: state.wren.facing, walk: state.wren.walk, lampLit: state.flags.lampLit,
  });
  paintGrainAndVignette(ctx, W, H, grainRng);
}

const postOfficeHotspots = [
  hotspot('pigeonholes', 880, 110, 300, 250, 'Pigeonholes'),
  hotspot('clock', 614, 104, 92, 120, 'Wall clock'),
  hotspot('heddle', 470, 300, 90, 135, 'Mrs. Heddle'),
  hotspot('lamp', 660, 360, 60, 60, 'Oil lamp'),
  hotspot('door', 1180, 300, 90, 260, 'Door to the square'),
];

// --------------------------------------------------------------------- square
function paintSquare(ctx, state) {
  paintSky(ctx, W, H, '#241a3e', '#5e3a5e', '#d98a4e');
  paintStars(ctx, W, H, makeRng(7), 90, 0.8);
  paintSun(ctx, 1080, 120, 34, '#ffb35c');
  paintHills(ctx, W, 470, [
    ['#3a2a55', 40, 0.4],
    ['#2c2142', 55, 2.1],
  ]);
  // Houses left and right.
  paintHouse(ctx, 60, 330, 210, 190, '#7a5a48', '#4a2f28', true);
  paintHouse(ctx, 990, 320, 220, 200, '#6b4a5e', '#3a2438', true);
  paintGround(ctx, 520, W, 200, '#5e4a3a', makeRng(21));
  // The old well in the middle.
  ctx.fillStyle = '#6b6a72';
  ctx.beginPath();
  ctx.arc(640, 560, 52, 0, Math.PI, false);
  ctx.fill();
  ctx.fillStyle = '#4a494e';
  ctx.fillRect(588, 520, 104, 40);
  ctx.fillStyle = '#3a2f28';
  ctx.fillRect(600, 470, 12, 60);
  ctx.fillRect(668, 470, 12, 60);
  ctx.fillStyle = '#8a2a2a';
  ctx.beginPath();
  ctx.moveTo(594, 472);
  ctx.lineTo(640, 436);
  ctx.lineTo(686, 472);
  ctx.closePath();
  ctx.fill();
  // Brazier, burning.
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.moveTo(300, 540);
  ctx.lineTo(360, 540);
  ctx.lineTo(348, 590);
  ctx.lineTo(312, 590);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(296, 536, 68, 10);
  const flick = 0.85 + Math.sin(state.time * 7) * 0.15;
  const g = ctx.createRadialGradient(330, 520, 4, 330, 520, 90 * flick);
  g.addColorStop(0, 'rgba(255, 190, 80, 0.9)');
  g.addColorStop(0.5, 'rgba(255, 120, 40, 0.4)');
  g.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(230, 420, 200, 200);
  ctx.fillStyle = '#ffb35c';
  ctx.beginPath();
  ctx.moveTo(316, 536);
  ctx.quadraticCurveTo(322, 500, 330, 492);
  ctx.quadraticCurveTo(338, 500, 344, 536);
  ctx.closePath();
  ctx.fill();
  // Oil barrel.
  ctx.fillStyle = '#4a3a2a';
  ctx.beginPath();
  ctx.ellipse(880, 540, 42, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4a36';
  ctx.beginPath();
  ctx.ellipse(880, 492, 42, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.ellipse(880, 492, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ferry and the water, right side.
  ctx.fillStyle = '#1c2a4e';
  ctx.fillRect(1060, 560, 220, 160);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const yy = 590 + i * 26;
    ctx.beginPath();
    ctx.moveTo(1070, yy);
    ctx.quadraticCurveTo(1150, yy + 6, 1260, yy - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a2f20';
  ctx.beginPath();
  ctx.moveTo(1090, 600);
  ctx.lineTo(1230, 600);
  ctx.lineTo(1210, 636);
  ctx.lineTo(1110, 636);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(1150, 560, 8, 46);
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath();
  ctx.moveTo(1158, 556);
  ctx.lineTo(1158, 592);
  ctx.lineTo(1186, 574);
  ctx.closePath();
  ctx.fill();
  // Bram by the dock.
  paintBram(ctx, 1050, 560, 1.15);
  // Gate back to the post office, sign on the ground beside it.
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(8, 380, 60, 180);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'italic 15px Georgia';
  ctx.fillText('← post office', 80, 600);
  paintWren(ctx, state.wren.x, 640, 1.1, {
    facing: state.wren.facing, walk: state.wren.walk, lampLit: state.flags.lampLit,
  });
  paintGrainAndVignette(ctx, W, H, grainRng);
}

const squareHotspots = [
  hotspot('bram', 1010, 420, 90, 145, 'Bram the ferryman'),
  hotspot('brazier', 292, 470, 76, 125, 'Brazier'),
  hotspot('barrel', 838, 480, 84, 110, 'Oil barrel'),
  hotspot('ferry', 1080, 550, 160, 90, 'The ferry'),
  hotspot('well', 588, 470, 104, 120, 'Old well'),
  hotspot('gate', 8, 380, 60, 180, 'Gate to the post office'),
];

// ------------------------------------------------------- lighthouse, outside
function paintLighthouseOutside(ctx, state) {
  paintSky(ctx, W, H, '#0e1226', '#1c2447', '#3a2a55');
  paintStars(ctx, W, H, makeRng(11), 140, 1);
  paintMoon(ctx, 180, 110, 34);
  paintHills(ctx, W, 560, [
    ['#181a2e', 50, 1.2],
    ['#101222', 70, 3.4],
  ]);
  // The lighthouse tower.
  const tx = 880;
  ctx.fillStyle = '#d8cdb2';
  ctx.beginPath();
  ctx.moveTo(tx - 55, 560);
  ctx.lineTo(tx - 34, 190);
  ctx.lineTo(tx + 34, 190);
  ctx.lineTo(tx + 55, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2a2a';
  ctx.beginPath();
  ctx.moveTo(tx - 48, 470);
  ctx.lineTo(tx + 48, 470);
  ctx.lineTo(tx + 42, 400);
  ctx.lineTo(tx - 42, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2a2a';
  ctx.beginPath();
  ctx.moveTo(tx - 40, 300);
  ctx.lineTo(tx + 40, 300);
  ctx.lineTo(tx + 37, 240);
  ctx.lineTo(tx - 37, 240);
  ctx.closePath();
  ctx.fill();
  // Lamp room and its beam.
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(tx - 40, 150, 80, 44);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(tx - 30, 158, 60, 28);
  const beam = ctx.createLinearGradient(tx, 172, tx - 700, 120);
  beam.addColorStop(0, 'rgba(255, 217, 122, 0.30)');
  beam.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(tx - 20, 164);
  ctx.lineTo(tx - 700, 60);
  ctx.lineTo(tx - 700, 280);
  ctx.lineTo(tx - 20, 182);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2438';
  ctx.beginPath();
  ctx.moveTo(tx - 46, 150);
  ctx.lineTo(tx, 118);
  ctx.lineTo(tx + 46, 150);
  ctx.closePath();
  ctx.fill();
  // Door and doormat.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(tx - 30, 480, 60, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(tx - 30, 480, 60, 80);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.arc(tx + 20, 520, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(tx - 44, 560, 88, 16);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '11px Georgia';
  ctx.fillText('WELCOME', tx - 30, 571);
  // Cliff path stones.
  paintGround(ctx, 560, W, 160, '#241f33', makeRng(33));
  // The sea, far left.
  ctx.fillStyle = '#16233f';
  ctx.fillRect(0, 600, 340, 120);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const yy = 630 + i * 22;
    ctx.beginPath();
    ctx.moveTo(10, yy);
    ctx.quadraticCurveTo(120, yy + 6, 320, yy - 4);
    ctx.stroke();
  }
  // A small sign, raised clear of the dialogue bar.
  ctx.fillStyle = '#4a2f20';
  ctx.fillRect(430, 446, 8, 114);
  ctx.fillStyle = '#6b4a30';
  ctx.fillRect(380, 410, 108, 40);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'italic 14px Georgia';
  ctx.fillText('Gull Rock Light', 388, 435);
  paintWren(ctx, state.wren.x, 640, 1.1, {
    facing: state.wren.facing, walk: state.wren.walk, lampLit: state.flags.lampLit,
  });
  paintGrainAndVignette(ctx, W, H, grainRng);
}

const lighthouseHotspots = [
  hotspot('doormat', 836, 556, 88, 24, 'Doormat'),
  hotspot('door', 850, 470, 60, 95, 'Lighthouse door'),
  hotspot('tower', 846, 190, 68, 280, 'The lighthouse'),
  hotspot('sign', 380, 410, 108, 40, 'Wooden sign'),
  hotspot('sea', 0, 600, 340, 120, 'The sea'),
];

// -------------------------------------------------------- lighthouse, inside
function paintLighthouseInside(ctx, state) {
  paintSky(ctx, W, H, '#1c1626', '#2e2138', '#4a3040');
  ctx.fillStyle = '#3a2a3e';
  ctx.fillRect(0, 0, W, 560);
  // Round window with the moon.
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 180, 110, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#141a33';
  ctx.fillRect(530, 70, 220, 220);
  paintMoon(ctx, 600, 150, 30);
  paintStars(ctx, W, H, makeRng(5), 40, 0.9);
  ctx.restore();
  ctx.strokeStyle = '#241a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(640, 180, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 70);
  ctx.lineTo(640, 290);
  ctx.moveTo(530, 180);
  ctx.lineTo(750, 180);
  ctx.stroke();
  paintFloor(ctx, 560, W, 160, '#4a3428', '#33241c');
  // Stairs curling up, each step edged so they read in the lamplight.
  ctx.fillStyle = '#463654';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(1080 + i * 6, 560 - i * 42, 180 - i * 6, 42);
    ctx.fillStyle = '#5a4870';
    ctx.fillRect(1080 + i * 6, 560 - i * 42, 180 - i * 6, 5);
    ctx.fillStyle = '#463654';
  }
  // Desk with the logbook and a bell.
  ctx.fillStyle = '#4a2f20';
  ctx.fillRect(180, 470, 220, 90);
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(170, 460, 240, 14);
  ctx.fillStyle = '#f3e9d2';
  ctx.save();
  ctx.translate(250, 452);
  ctx.rotate(-0.06);
  ctx.fillRect(-30, -12, 60, 24);
  ctx.strokeStyle = '#b8a888';
  ctx.strokeRect(-30, -12, 60, 24);
  ctx.restore();
  // Bell.
  ctx.fillStyle = '#c8963e';
  ctx.beginPath();
  ctx.moveTo(330, 462);
  ctx.lineTo(322, 440);
  ctx.quadraticCurveTo(330, 428, 338, 440);
  ctx.lineTo(346, 462);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d2b';
  ctx.fillRect(326, 462, 24, 4);
  // Ada asleep (or awake) in her chair by the window.
  paintAda(ctx, 640, 560, 1.35, state.flags.adaAwake);
  // Her shawl on a wall peg, draped in folds.
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(972, 296, 16, 6);
  ctx.fillStyle = '#7a6a8a';
  ctx.beginPath();
  ctx.moveTo(966, 302);
  ctx.quadraticCurveTo(980, 312, 994, 302);
  ctx.lineTo(1002, 396);
  ctx.quadraticCurveTo(990, 408, 980, 396);
  ctx.quadraticCurveTo(972, 408, 962, 396);
  ctx.quadraticCurveTo(956, 340, 966, 302);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(980, 312);
  ctx.lineTo(980, 400);
  ctx.stroke();
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.arc(1050, 470, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1024, 470, 52, 12);
  paintWren(ctx, state.wren.x, 640, 1.1, {
    facing: state.wren.facing, walk: state.wren.walk, lampLit: state.flags.lampLit,
  });
  paintGrainAndVignette(ctx, W, H, grainRng);
}

const lighthouseInsideHotspots = [
  hotspot('ada', 590, 420, 110, 145, 'Ada Voss'),
  hotspot('logbook', 220, 430, 70, 40, "Keeper's logbook"),
  hotspot('bell', 318, 424, 34, 42, 'Brass bell'),
  hotspot('window', 530, 70, 220, 220, 'Round window'),
  hotspot('stairs', 1080, 300, 180, 260, 'Winding stairs'),
];

export const SCENES = {
  postOffice: {
    id: 'postOffice', name: 'Tallowmere Post Office',
    paint: paintPostOffice, hotspots: postOfficeHotspots, walkY: 640,
    spawnX: 1140,
  },
  square: {
    id: 'square', name: 'Tallowmere Square',
    paint: paintSquare, hotspots: squareHotspots, walkY: 640,
    spawnX: 120,
  },
  lighthouse: {
    id: 'lighthouse', name: 'Gull Rock Light',
    paint: paintLighthouseOutside, hotspots: lighthouseHotspots, walkY: 640,
    spawnX: 200,
  },
  lighthouseInside: {
    id: 'lighthouseInside', name: 'Inside the Lighthouse',
    paint: paintLighthouseInside, hotspots: lighthouseInsideHotspots, walkY: 640,
    spawnX: 200,
  },
};
