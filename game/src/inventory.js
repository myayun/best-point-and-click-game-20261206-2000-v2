// inventory.js — Wren's satchel: what she carries, what is selected, and the
// strip along the bottom of the screen that shows it.

export const ITEMS = {
  letter: { id: 'letter', name: 'Letter', glyph: '✉️' },
  lamp: { id: 'lamp', name: 'Oil lamp', glyph: '🪔' },
  lampLit: { id: 'lampLit', name: 'Lit lamp', glyph: '🔥' },
  stamp: { id: 'stamp', name: 'Brass stamp', glyph: '🔖' },
  token: { id: 'token', name: 'Ferry token', glyph: '🪙' },
  key: { id: 'key', name: 'Brass key', glyph: '🗝️' },
};

const MAX_SLOTS = 6;

export function createInventory() {
  return { items: [], selected: null };
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

export function addItem(inv, id) {
  if (!inv.items.includes(id) && inv.items.length < MAX_SLOTS) {
    inv.items.push(id);
    return true;
  }
  return false;
}

export function removeItem(inv, id) {
  const i = inv.items.indexOf(id);
  if (i >= 0) {
    inv.items.splice(i, 1);
    if (inv.selected === id) inv.selected = null;
    return true;
  }
  return false;
}

export function replaceItem(inv, from, to) {
  const i = inv.items.indexOf(from);
  if (i >= 0) {
    inv.items[i] = to;
    if (inv.selected === from) inv.selected = to;
    return true;
  }
  return false;
}

export function selectItem(inv, id) {
  inv.selected = inv.selected === id ? null : id;
}

// Draw the strip's slots into #inventory-slots. `onPick` fires with the
// item id when a filled slot is clicked.
export function renderInventory(inv, onPick) {
  const host = document.getElementById('inventory-slots');
  host.innerHTML = '';
  for (let i = 0; i < MAX_SLOTS; i += 1) {
    const id = inv.items[i];
    const slot = document.createElement('div');
    slot.className = 'slot' + (id ? '' : ' empty') + (id && inv.selected === id ? ' selected' : '');
    if (id) {
      const item = ITEMS[id];
      const glyph = document.createElement('div');
      glyph.className = 'slot-glyph';
      glyph.textContent = item.glyph;
      const name = document.createElement('div');
      name.className = 'slot-name';
      name.textContent = item.name;
      const key = document.createElement('div');
      key.className = 'slot-key';
      key.textContent = String(i + 1);
      slot.append(glyph, name, key);
      slot.addEventListener('click', () => onPick(id));
    } else {
      const glyph = document.createElement('div');
      glyph.className = 'slot-glyph';
      glyph.textContent = '·';
      slot.append(glyph);
    }
    host.append(slot);
  }
}
