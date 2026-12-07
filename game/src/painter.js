// painter.js — every picture in the game is painted here with canvas calls.
// No image files: gradients, layered shapes, a seeded grain pass and a
// vignette give the scenes their painted-paper look.

export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Soft vertical sky wash from a top colour to a horizon colour.
export function paintSky(ctx, w, h, top, mid, horizon) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function paintSun(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 3.2);
  g.addColorStop(0, colour);
  g.addColorStop(0.35, colour + '55');
  g.addColorStop(1, colour + '00');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function paintStars(ctx, w, h, rng, count, alpha) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = rng() * w;
    const y = rng() * h * 0.55;
    const r = 0.6 + rng() * 1.4;
    ctx.globalAlpha = alpha * (0.4 + rng() * 0.6);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintMoon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r * 2.6);
  g.addColorStop(0, 'rgba(240, 232, 200, 0.9)');
  g.addColorStop(0.4, 'rgba(240, 232, 200, 0.18)');
  g.addColorStop(1, 'rgba(240, 232, 200, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ctx.fillStyle = '#f2ecd4';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 170, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y + r * 0.15, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.35, y - r * 0.3, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

// Distant hill silhouettes, back to front.
export function paintHills(ctx, w, baseY, layers) {
  layers.forEach(([colour, amp, phase]) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= w; x += 16) {
      const y = baseY - Math.sin((x / w) * Math.PI * 2 + phase) * amp
        - Math.sin((x / w) * Math.PI * 5 + phase * 2) * amp * 0.35;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
  });
}

// A plank floor with perspective lines, for interiors.
export function paintFloor(ctx, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const py = y + 8 + i * ((h - 8) / 8);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 14; i += 1) {
    const x = (i / 13) * w + ((i % 2) * 40 - 20);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (x - w / 2) * 0.08, y + h);
    ctx.stroke();
  }
}

// A stone or cobble ground for outdoor scenes.
export function paintGround(ctx, y, w, h, base, rng) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y, w, h);
  ctx.save();
  for (let i = 0; i < 260; i += 1) {
    const x = rng() * w;
    const yy = y + rng() * h;
    const r = 3 + rng() * 9;
    ctx.globalAlpha = 0.08 + rng() * 0.12;
    ctx.fillStyle = rng() > 0.5 ? '#000000' : '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, yy, r * 1.6, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A house front: body, roof, door, lit windows. Returns the door rect.
export function paintHouse(ctx, x, y, w, h, body, roof, lit) {
  ctx.fillStyle = body;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x + w / 2, y - h * 0.42);
  ctx.lineTo(x + w + 14, y);
  ctx.closePath();
  ctx.fill();
  // Timber framing.
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6);
  ctx.lineTo(x + w / 2, y + h - 6);
  ctx.stroke();
  // Windows glow when lit.
  const win = (wx, wy) => {
    ctx.fillStyle = lit ? '#ffd97a' : '#2a2438';
    ctx.fillRect(wx, wy, 34, 44);
    ctx.strokeStyle = 'rgba(30, 18, 10, 0.7)';
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, wy, 34, 44);
    ctx.beginPath();
    ctx.moveTo(wx + 17, wy);
    ctx.lineTo(wx + 17, wy + 44);
    ctx.moveTo(wx, wy + 22);
    ctx.lineTo(wx + 34, wy + 22);
    ctx.stroke();
    if (lit) {
      const g = ctx.createRadialGradient(wx + 17, wy + 22, 4, wx + 17, wy + 22, 70);
      g.addColorStop(0, 'rgba(255, 217, 122, 0.35)');
      g.addColorStop(1, 'rgba(255, 217, 122, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(wx - 55, wy - 50, 144, 144);
    }
  };
  win(x + 22, y + 34);
  win(x + w - 56, y + 34);
  // Door.
  const dw = 56;
  const dh = h * 0.52;
  const dx = x + w / 2 - dw / 2;
  const dy = y + h - dh;
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(dx, dy, dw, dh);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.arc(dx + dw - 12, dy + dh / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  return { x: dx, y: dy, w: dw, h: dh };
}

// A round-topped arched window that glows warm.
export function paintArchedWindow(ctx, x, y, w, h, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = lit ? '#ffd97a' : '#241f33';
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 12, 8, 0.8)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.55);
  ctx.lineTo(x + w, y + h * 0.55);
  ctx.stroke();
  ctx.restore();
}

// The player: Wren, a post-runner in a teal cloak and wide-brimmed hat,
// satchel at her hip, holding a lantern when it is lit.
export function paintWren(ctx, x, y, scale, opts = {}) {
  const { facing = 1, walk = 0, lampLit = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  const bob = Math.sin(walk * 6) * 2;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(-16, -58 + bob);
  ctx.quadraticCurveTo(0, -66 + bob, 16, -58 + bob);
  ctx.lineTo(22, 0);
  ctx.quadraticCurveTo(0, 6, -22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#265c57';
  ctx.beginPath();
  ctx.moveTo(-16, -58 + bob);
  ctx.lineTo(0, -20 + bob);
  ctx.lineTo(16, -58 + bob);
  ctx.closePath();
  ctx.fill();
  // Head and hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -70 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.arc(0, -74 + bob, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#5d3a22';
  ctx.beginPath();
  ctx.ellipse(0, -76 + bob, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -92 + bob, 18, 16);
  ctx.fillStyle = '#e8b34b';
  ctx.fillRect(-9, -78 + bob, 18, 3);
  // Satchel.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(10, -34 + bob, 14, 18);
  ctx.strokeStyle = '#5d3a22';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, -34 + bob, 14, 18);
  // Lantern arm.
  if (lampLit) {
    ctx.strokeStyle = '#2e6f6a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, -44 + bob);
    ctx.lineTo(-30, -30 + bob);
    ctx.stroke();
    const g = ctx.createRadialGradient(-32, -22 + bob, 2, -32, -22 + bob, 46);
    g.addColorStop(0, 'rgba(255, 217, 122, 0.85)');
    g.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-78, -68 + bob, 92, 92);
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(-38, -30 + bob, 12, 16);
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(-36, -27 + bob, 8, 10);
  }
  ctx.restore();
}

// Mrs. Heddle, the postmaster: round, grey bun, shawl, spectacles.
export function paintHeddle(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a6e';
  ctx.beginPath();
  ctx.moveTo(-24, -52);
  ctx.quadraticCurveTo(0, -62, 24, -52);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(0, 8, -30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -64, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(0, -72, 12, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -80, 6, 0, Math.PI * 2);
  ctx.fill();
  // Spectacles.
  ctx.strokeStyle = '#2a2438';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6, -64, 5, 0, Math.PI * 2);
  ctx.arc(6, -64, 5, 0, Math.PI * 2);
  ctx.moveTo(-1, -64);
  ctx.lineTo(1, -64);
  ctx.stroke();
  // Shawl.
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.moveTo(-20, -50);
  ctx.quadraticCurveTo(0, -38, 20, -50);
  ctx.lineTo(14, -30);
  ctx.quadraticCurveTo(0, -24, -14, -30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Bram the ferryman: tall, navy coat, flat cap, leaning on an oar.
export function paintBram(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oar.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, -78);
  ctx.lineTo(40, 0);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.ellipse(40, -2, 7, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#2b3a5e';
  ctx.beginPath();
  ctx.moveTo(-18, -72);
  ctx.quadraticCurveTo(0, -80, 18, -72);
  ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(0, 7, -24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b34b';
  ctx.fillRect(-3, -70, 6, 66);
  // Head and cap.
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.arc(0, -84, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a8a8a';
  ctx.beginPath();
  ctx.arc(0, -90, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -92, 26, 4);
  // Beard.
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(-10, -78);
  ctx.quadraticCurveTo(0, -62, 10, -78);
  ctx.quadraticCurveTo(0, -70, -10, -78);
  ctx.fill();
  ctx.restore();
}

// Ada Voss, the lighthouse keeper: asleep in her chair, grey shawl, white hair.
export function paintAda(ctx, x, y, scale, awake) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Chair.
  ctx.fillStyle = '#4a2f22';
  ctx.fillRect(-30, -58, 8, 58);
  ctx.fillRect(22, -58, 8, 58);
  ctx.fillRect(-30, -6, 60, 8);
  ctx.fillStyle = '#5d3a28';
  ctx.fillRect(-34, -64, 68, 10);
  // Body, slumped when asleep.
  const slump = awake ? 0 : 6;
  ctx.fillStyle = '#7a6a8a';
  ctx.beginPath();
  ctx.moveTo(-20, -56 + slump);
  ctx.quadraticCurveTo(0, -64 + slump, 20, -56 + slump);
  ctx.lineTo(24, -6);
  ctx.quadraticCurveTo(0, 2, -24, -6);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(4 + slump, -72 + slump, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(4 + slump, -78 + slump, 11, Math.PI, 0);
  ctx.fill();
  if (awake) {
    ctx.fillStyle = '#2a2438';
    ctx.beginPath();
    ctx.arc(0 + slump, -72 + slump, 1.8, 0, Math.PI * 2);
    ctx.arc(9 + slump, -72 + slump, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2a2438';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2 + slump, -72 + slump);
    ctx.lineTo(3 + slump, -72 + slump);
    ctx.moveTo(6 + slump, -72 + slump);
    ctx.lineTo(11 + slump, -72 + slump);
    ctx.stroke();
    // Sleep "Z".
    ctx.fillStyle = '#b8c8e8';
    ctx.font = 'bold 15px Georgia';
    ctx.fillText('z', 26, -92);
    ctx.fillText('z', 34, -104);
  }
  ctx.restore();
}

// A brass oil lamp, standing on a desk or held — used for inventory icons too.
export function paintLampIcon(ctx, x, y, s, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (lit) {
    const g = ctx.createRadialGradient(0, -6, 2, 0, -6, 26);
    g.addColorStop(0, 'rgba(255, 217, 122, 0.8)');
    g.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-26, -32, 52, 52);
  }
  ctx.fillStyle = '#c8963e';
  ctx.beginPath();
  ctx.ellipse(0, 6, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-4, -12, 8, 14);
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.quadraticCurveTo(20, -4, 22, -10);
  ctx.lineTo(18, -10);
  ctx.quadraticCurveTo(14, -2, 6, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d2b';
  ctx.fillRect(-2, -16, 4, 5);
  if (lit) {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.ellipse(0, -19, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Film grain + vignette over the whole frame, seeded so it is stable.
export function paintGrainAndVignette(ctx, w, h, rng) {
  ctx.save();
  for (let i = 0; i < 2600; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    ctx.globalAlpha = 0.03 + rng() * 0.05;
    ctx.fillStyle = rng() > 0.5 ? '#ffffff' : '#000000';
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  ctx.restore();
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, h * 0.95);
  v.addColorStop(0, 'rgba(0, 0, 0, 0)');
  v.addColorStop(1, 'rgba(8, 4, 16, 0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}
