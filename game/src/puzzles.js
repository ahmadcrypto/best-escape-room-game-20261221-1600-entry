// puzzles.js — the archive's lock chain: what is true, what opens what.
// Chain: stopped clock (11:47) -> desk drawer keypad 1147 -> brass key +
// catalogue card -> plaque year 1893 -> safe dial 8-9-3 -> iron key;
// globe hides an oil can for the rusted door bolt. Door needs both keys
// turned and the bolt oiled and slid: three locks in all.

export const DRAWER_CODE = "1147";
export const SAFE_COMBO = [8, 9, 3];

export const ITEMS = {
  brassKey: { icon: "🗝️", name: "Brass key", blurb: "Warm from the drawer. Its bow is stamped with a tiny clock." },
  card: { icon: "🗂️", name: "Catalogue card", blurb: "“Safe: the year the archive rose from its ashes. See the plaque.”" },
  oilCan: { icon: "🛢️", name: "Oil can", blurb: "Half full, hidden inside the hollow globe. Smells of machine oil." },
  ironKey: { icon: "🔑", name: "Iron key", blurb: "Cold and heavy, from the safe. Cut for the door's lower lock." },
};

export function freshState() {
  return {
    startedAt: Date.now(),
    moves: 0,
    hintsUsed: 0,
    drawerOpen: false,
    safeOpen: false,
    boltOiled: false,
    boltOpen: false,
    upperTurned: false,
    lowerTurned: false,
    escaped: false,
    seen: {},
    inventory: [],
  };
}

export function locksOpened(state) {
  let n = 0;
  if (state.drawerOpen) n += 1;
  if (state.safeOpen) n += 1;
  if (state.boltOpen && state.upperTurned && state.lowerTurned) n += 1;
  return n;
}

export function has(state, itemId) {
  return state.inventory.includes(itemId);
}

export function give(state, itemId) {
  if (!has(state, itemId)) state.inventory.push(itemId);
}

// What the door says when clicked, and what clicking it does.
// Returns { head, body, event } — event names a sound / ending for main.js.
export function tryDoor(state) {
  if (state.escaped) return { head: "Morning.", body: "The archive lets you go.", event: "none" };
  if (!state.boltOiled) {
    if (has(state, "oilCan")) {
      state.boltOiled = true;
      return {
        head: "Oil on the bolt.",
        body: "You work oil into the rusted bolt until it sighs and moves freely. One more push will slide it.",
        event: "oil",
      };
    }
    return {
      head: "The bolt will not move.",
      body: "Rust has welded the door bolt shut. It needs oil — something in this room must hold some.",
      event: "rattle",
    };
  }
  if (!state.boltOpen) {
    state.boltOpen = true;
    return {
      head: "The bolt slides home.",
      body: "Clunk. The great bolt draws back. Now the two keyholes: brass above, iron below.",
      event: "bolt",
    };
  }
  if (!state.upperTurned) {
    if (has(state, "brassKey")) {
      state.upperTurned = true;
      return {
        head: "The brass key turns.",
        body: "The upper lock opens with a soft, clockwork tick. One lock remains: the iron one below.",
        event: "key",
      };
    }
    return {
      head: "The upper lock is brass.",
      body: "Its keyhole is stamped with a tiny clock. A brass key, somewhere, is waiting for it.",
      event: "rattle",
    };
  }
  if (!state.lowerTurned) {
    if (has(state, "ironKey")) {
      state.lowerTurned = true;
      state.escaped = true;
      return {
        head: "The iron key turns — and the door opens.",
        body: "Cool morning air, birdsong, and the smell of rain on stone. You are out.",
        event: "escape",
      };
    }
    return {
      head: "The lower lock is iron.",
      body: "Heavy, cold, and quite empty. Its key is kept somewhere safer than a drawer.",
      event: "rattle",
    };
  }
  return { head: "Open.", body: "Step through.", event: "escape" };
}

const HINTS = [
  "Start with what stopped. The wall clock has not ticked since the archive slept — read its hands.",
  "A stopped time is four digits. The desk drawer has a keypad that wants exactly four.",
  "The drawer holds more than a key: read the catalogue card, then look for a year carved in plain sight.",
  "The plaque says when the archive rose from its ashes. The safe dial wants that year's last three digits.",
  "Something round and hollow hides the oil. Turn the globe over in your hands.",
  "Oil the bolt, slide it, then brass above and iron below. The door remembers the order.",
];

export function nextHint(state) {
  const stage = !state.seen.clock ? 0
    : !state.drawerOpen ? 1
    : !state.seen.plaque ? 2
    : !state.safeOpen ? 3
    : !state.boltOiled && !has(state, "oilCan") ? 4
    : 5;
  return HINTS[stage];
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}
