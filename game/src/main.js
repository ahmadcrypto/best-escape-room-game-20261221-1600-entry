// main.js — wiring: hotspots, keypad and dial modals, inventory, hints,
// the timer, and the screenshot poses (?shot=keypad|safe|end).

import { drawRoom, HOTSPOT_RECTS } from "./room.js";
import {
  DRAWER_CODE, SAFE_COMBO, ITEMS, freshState, locksOpened,
  has, give, tryDoor, nextHint, formatTime,
} from "./puzzles.js";
import { sfx, setSoundEnabled } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const tooltip = document.getElementById("tooltip");
const toast = document.getElementById("toast");
const modal = document.getElementById("modal");
const modalCard = document.getElementById("modalCard");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const messageHead = document.getElementById("messageHead");
const messageBody = document.getElementById("messageBody");
const invSlots = document.getElementById("invSlots");
const clockStat = document.getElementById("clockStat");
const moveStat = document.getElementById("moveStat");
const lockStat = document.getElementById("lockStat");
const ending = document.getElementById("ending");
const endingStats = document.getElementById("endingStats");

let state = freshState();
let hoverId = null;
let modalKind = null;
let keypadEntry = "";
let dial = [0, 0, 0];
let toastTimer = 0;
let soundOn = true;

const HOTSPOTS = [
  { id: "drawer", label: "Desk drawer · keypad" },
  { id: "door", label: "The locked door" },
  { id: "safe", label: "Iron safe · dial" },
  { id: "globe", label: "Old globe" },
  { id: "clock", label: "Stopped clock" },
  { id: "plaque", label: "Brass plaque" },
  { id: "painting", label: "Portrait of the archivist" },
  { id: "window", label: "Moonlit window" },
  { id: "plant", label: "Thirsty plant" },
  { id: "rug", label: "Woven rug" },
  { id: "bookcase", label: "Ledger shelves" },
  { id: "desk", label: "Archivist's desk" },
];

function say(head, body) {
  messageHead.textContent = head;
  messageBody.textContent = body;
}

function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function renderInventory() {
  invSlots.innerHTML = "";
  const ids = Object.keys(ITEMS);
  ids.forEach((id) => {
    const slot = document.createElement("div");
    if (has(state, id)) {
      slot.className = "slot full";
      slot.title = `${ITEMS[id].name} — ${ITEMS[id].blurb} (click to examine)`;
      slot.innerHTML = `<span class="icon">${ITEMS[id].icon}</span><span class="name">${ITEMS[id].name}</span>`;
      slot.addEventListener("click", () => {
        sfx.click();
        say(ITEMS[id].name, ITEMS[id].blurb);
      });
    } else {
      slot.className = "slot";
      slot.innerHTML = `<span class="icon">·</span><span class="name">empty</span>`;
    }
    invSlots.appendChild(slot);
  });
}

function renderStats() {
  moveStat.textContent = `${state.moves} moves`;
  const n = locksOpened(state);
  lockStat.textContent = `${n === 3 ? "🔓" : "🔒"} ${n}/3 locks`;
}

function bump() {
  state.moves += 1;
  renderStats();
  renderInventory();
}

function pickup(itemId, head, body) {
  give(state, itemId);
  sfx.pickup();
  showToast(`${ITEMS[itemId].icon}  ${ITEMS[itemId].name} added to inventory`);
  say(head, body);
  bump();
}

function closeModal() {
  modal.hidden = true;
  modalKind = null;
  keypadEntry = "";
}

function openKeypad() {
  modalKind = "keypad";
  keypadEntry = "";
  modalTitle.textContent = "🔢 Desk drawer keypad";
  modalBody.innerHTML = `
    <p class="modalHint">Four digits. The room has already told you them — if you read it right.</p>
    <div id="keypadDisplay">····</div>
    <div class="keypadGrid">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button type="button" data-digit="${d}">${d}</button>`).join("")}
      <button type="button" data-digit="clear">⌫</button>
      <button type="button" data-digit="0">0</button>
      <button type="button" data-digit="enter">⏎</button>
    </div>`;
  modal.hidden = false;
  modalBody.querySelectorAll("button[data-digit]").forEach((btn) => {
    btn.addEventListener("click", () => pressKeypad(btn.dataset.digit));
  });
}

function pressKeypad(digit) {
  if (digit === "clear") {
    keypadEntry = keypadEntry.slice(0, -1);
    sfx.click();
  } else if (digit === "enter") {
    submitKeypad();
    return;
  } else if (keypadEntry.length < 4) {
    keypadEntry += digit;
    sfx.beep();
    if (keypadEntry.length === 4) {
      updateKeypadDisplay();
      setTimeout(submitKeypad, 240);
      return;
    }
  }
  updateKeypadDisplay();
}

function updateKeypadDisplay() {
  const el = document.getElementById("keypadDisplay");
  if (el) el.textContent = (keypadEntry + "····").slice(0, 4);
}

function submitKeypad() {
  if (keypadEntry === DRAWER_CODE) {
    state.drawerOpen = true;
    closeModal();
    sfx.unlock();
    give(state, "card");
    pickup("brassKey", "11:47 — the drawer sighs open.",
      "Inside: a brass key stamped with a tiny clock, and a catalogue card: “Safe: the year the archive rose from its ashes. See the plaque.”");
    showToast("🔓 Lock 1 of 3 opened — drawer");
  } else {
    sfx.denied();
    modalCard.classList.remove("shake");
    void modalCard.offsetWidth;
    modalCard.classList.add("shake");
    say("The keypad refuses.", "Four wrong digits, and a small red blink. What in this room stopped, and when?");
    keypadEntry = "";
    updateKeypadDisplay();
    bump();
  }
}

function openSafe() {
  modalKind = "safe";
  dial = [0, 0, 0];
  modalTitle.textContent = "🧭 Iron safe · combination dial";
  modalBody.innerHTML = `
    <p class="modalHint">Three numbers, turned in order. The archive carved its year where everyone can see it.</p>
    <div id="dialRow">
      ${dial.map((_, i) => `
        <div class="dialWheel">
          <button type="button" data-wheel="${i}" data-dir="1" aria-label="Turn wheel ${i + 1} up">▲</button>
          <div class="dialNum" id="dialNum${i}">0</div>
          <button type="button" data-wheel="${i}" data-dir="-1" aria-label="Turn wheel ${i + 1} down">▼</button>
        </div>`).join("")}
    </div>
    <button id="modalAction" type="button">Turn the handle</button>`;
  modal.hidden = false;
  modalBody.querySelectorAll("button[data-wheel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.wheel);
      dial[i] = (dial[i] + Number(btn.dataset.dir) + 10) % 10;
      document.getElementById(`dialNum${i}`).textContent = String(dial[i]);
      sfx.dialTick();
    });
  });
  document.getElementById("modalAction").addEventListener("click", submitSafe);
}

function submitSafe() {
  if (dial.every((d, i) => d === SAFE_COMBO[i])) {
    state.safeOpen = true;
    closeModal();
    sfx.unlock();
    pickup("ironKey", "8 – 9 – 3. The safe door swings wide.",
      "On a bed of ledger cloth lies a cold iron key, cut for the door's lower lock. The plaque kept its promise.");
    showToast("🔓 Lock 2 of 3 opened — safe");
  } else {
    sfx.denied();
    modalCard.classList.remove("shake");
    void modalCard.offsetWidth;
    modalCard.classList.add("shake");
    say("The handle will not turn.", "The dials settle on the wrong year. The plaque on the wall is not decoration.");
    bump();
  }
}

function examine(id) {
  if (state.escaped && id !== "door") {
    say("Morning light.", "The room is behind you now. Play again to be locked in once more.");
    return;
  }
  state.seen[id] = true;
  bump();
  switch (id) {
    case "clock":
      sfx.examine();
      say("The clock stopped at 11:47.",
        "Hour hand near twelve, minute hand on the forty-seven. Dust lies thick on the case — nobody has wound it since the archive slept. Eleven forty-seven…");
      break;
    case "plaque":
      sfx.examine();
      say("“ARSIP · EST. 1893”",
        "The brass plaque is polished by a century of sleeves. 1893: the year this archive rose from its ashes, if the old stories hold.");
      break;
    case "drawer":
      if (state.drawerOpen) {
        sfx.examine();
        say("The drawer hangs open.", "Empty now but for dust and the outline where a key once lay.");
      } else {
        sfx.click();
        openKeypad();
      }
      break;
    case "safe":
      if (state.safeOpen) {
        sfx.examine();
        say("The safe stands open.", "Ledger cloth, a faint smell of iron, and nothing else. It gave up its key.");
      } else {
        sfx.click();
        openSafe();
      }
      break;
    case "globe":
      if (has(state, "oilCan")) {
        sfx.examine();
        say("The globe is hollow.", "A smuggler's globe. Its secret is already in your pocket, smelling of machine oil.");
      } else {
        pickup("oilCan", "The globe rattles — it is hollow!",
          "A seam pops open along the equator. Inside, nested in felt: a half-full oil can. The archivist hid his tools well.");
      }
      break;
    case "door": {
      const result = tryDoor(state);
      say(result.head, result.body);
      if (result.event === "oil") sfx.oil();
      else if (result.event === "bolt") sfx.bolt();
      else if (result.event === "key") sfx.key();
      else if (result.event === "rattle") sfx.rattle();
      else if (result.event === "escape") {
        sfx.escape();
        renderStats();
        setTimeout(showEnding, 900);
      }
      renderStats();
      break;
    }
    case "bookcase":
      sfx.examine();
      say("Ledgers to the ceiling.",
        "Tax rolls, ship manifests, a shelf of almanacs. One spine is lettered in gold: “The Year We Burned, The Year We Rose.” No numbers — the plaque has those.");
      break;
    case "desk":
      sfx.examine();
      say("The archivist's desk.",
        "Cold tea, a fountain pen, and a note in a careful hand: “I lock the room at the hour it slept. Forgive me.” The lamp still burns green and steady.");
      break;
    case "painting":
      sfx.examine();
      say("The old archivist watches.",
        "His painted eyes follow the door, not you. In the corner of the canvas, tiny and proud: “1893, after the fire.”");
      break;
    case "window":
      sfx.examine();
      say("Moonlight, and bars.",
        "The window is barred with old iron and the night is deep. Whatever hour it is outside, the clock in here stopped long ago.");
      break;
    case "plant":
      sfx.examine();
      say("A thirsty fern.",
        "Someone watered it recently — the soil is damp. Behind the pot, a scratch in the skirting reads: “oil first, then keys.”");
      break;
    case "rug":
      sfx.examine();
      say("Under the rug: a chalk arrow.",
        "It points at the globe. Someone before you left the room a kindness, drawn in chalk.");
      break;
    default:
      sfx.examine();
      say("Dust and quiet.", "The archive keeps its counsel.");
  }
  renderInventory();
  renderStats();
}

function showEnding() {
  const elapsed = formatTime(Date.now() - state.startedAt);
  endingStats.textContent =
    `Escaped in ${elapsed} · ${state.moves} moves · ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"} used`;
  ending.hidden = false;
}

function restart() {
  state = freshState();
  closeModal();
  ending.hidden = true;
  sfx.click();
  say("The door clicks shut behind you.",
    "Three locks. One quiet room. Examine everything — the archive keeps its clues in plain sight.");
  renderInventory();
  renderStats();
}

function hotspotAt(px, py) {
  for (const spot of HOTSPOTS) {
    const r = HOTSPOT_RECTS[spot.id];
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return spot;
  }
  return null;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    cssX: event.clientX - rect.left,
    cssY: event.clientY - rect.top,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  hoverId = spot ? spot.id : null;
  canvas.style.cursor = spot ? "pointer" : "default";
  if (spot) {
    tooltip.textContent = spot.label;
    tooltip.style.left = `${p.cssX}px`;
    tooltip.style.top = `${p.cssY}px`;
    tooltip.hidden = false;
  } else {
    tooltip.hidden = true;
  }
});
canvas.addEventListener("mouseleave", () => { hoverId = null; tooltip.hidden = true; });
canvas.addEventListener("click", (event) => {
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  if (spot) examine(spot.id);
});

document.getElementById("modalClose").addEventListener("click", () => { sfx.click(); closeModal(); });
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
document.getElementById("hintBtn").addEventListener("click", () => {
  state.hintsUsed += 1;
  sfx.examine();
  say("A whisper from the shelves…", nextHint(state));
});
document.getElementById("restartBtn").addEventListener("click", restart);
document.getElementById("againBtn").addEventListener("click", restart);
const soundBtn = document.getElementById("soundBtn");
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  setSoundEnabled(soundOn);
  soundBtn.textContent = soundOn ? "🔊 Sound" : "🔇 Muted";
  soundBtn.setAttribute("aria-pressed", String(soundOn));
  if (soundOn) sfx.click();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { closeModal(); return; }
  if (modalKind === "keypad" && /^[0-9]$/.test(event.key)) { pressKeypad(event.key); return; }
  if (modalKind === "keypad" && event.key === "Enter") { submitKeypad(); return; }
  if (modalKind === "keypad" && event.key === "Backspace") { pressKeypad("clear"); return; }
  if (modalKind) return;
  const num = Number(event.key);
  if (num >= 1 && num <= HOTSPOTS.length) { examine(HOTSPOTS[num - 1].id); return; }
  if (event.key.toLowerCase() === "h") document.getElementById("hintBtn").click();
  if (event.key.toLowerCase() === "r") restart();
});

// Screenshot poses: the game's own states, reached the honest way in code.
function applyShotPose() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  state.startedAt = Date.now() - 754000;
  if (shot === "keypad") {
    state.seen.clock = true;
    state.moves = 4;
    say("The clock stopped at 11:47.", "Four digits for a four-digit keypad. The drawer is listening.");
    openKeypad();
    keypadEntry = "114";
    updateKeypadDisplay();
  } else if (shot === "safe") {
    state.drawerOpen = true;
    state.seen.clock = true;
    state.seen.plaque = true;
    give(state, "brassKey"); give(state, "card"); give(state, "oilCan");
    state.moves = 11;
    say("“Safe: the year the archive rose.”", "The plaque says 1893. The dial wants its last three digits: 8 – 9 – 3.");
    openSafe();
    dial = [8, 9, 0];
    dial.forEach((d, i) => { document.getElementById(`dialNum${i}`).textContent = String(d); });
  } else if (shot === "end") {
    state.drawerOpen = true;
    state.safeOpen = true;
    state.boltOiled = true;
    state.boltOpen = true;
    state.upperTurned = true;
    state.lowerTurned = true;
    state.escaped = true;
    give(state, "brassKey"); give(state, "card"); give(state, "oilCan"); give(state, "ironKey");
    state.moves = 17;
    say("The iron key turns — and the door opens.", "Cool morning air, birdsong, and the smell of rain on stone. You are out.");
    showEnding();
  } else if (shot === "room") {
    give(state, "brassKey"); give(state, "card");
    state.drawerOpen = true;
    state.moves = 7;
    say("11:47 — the drawer sighs open.", "A brass key and a catalogue card. The safe is next; the plaque knows its year.");
  }
  renderInventory();
  renderStats();
}

renderInventory();
renderStats();
applyShotPose();

function frame(t) {
  drawRoom(ctx, state, t, hoverId);
  if (!state.escaped) clockStat.textContent = formatTime(Date.now() - state.startedAt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
