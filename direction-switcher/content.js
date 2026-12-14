// ---------- Settings ----------
const DEFAULT_CONFIG = {
  allowTextAreas: false,
  enabled: { direction: true, hide: true, selector: true, columns: true, rows: true },
  shortcuts: {
    direction: "ctrl+shift",   // fixed: uses Left/Right Ctrl to choose LTR or RTL
    hide: "ctrl+escape",
    selector: "ctrl+alt+s",
    columns: "ctrl+{n}",
    rows: "ctrl+alt+{n}",
  },
};

let config = DEFAULT_CONFIG;

function mergeConfig(saved = {}) {
  return {
    allowTextAreas: saved.allowTextAreas ?? DEFAULT_CONFIG.allowTextAreas,
    enabled: { ...DEFAULT_CONFIG.enabled, ...(saved.enabled || {}) },
    shortcuts: { ...DEFAULT_CONFIG.shortcuts, ...(saved.shortcuts || {}) },
  };
}

chrome.storage.sync.get({ config: DEFAULT_CONFIG }, (data) => {
  config = mergeConfig(data.config);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.config) {
    config = mergeConfig(changes.config.newValue);
  }
});

// ---------- Element tracking ----------
let hovered = null;
let lastRightClicked = null;

document.addEventListener("mouseover", (e) => { hovered = e.target; }, true);
document.addEventListener("contextmenu", (e) => { lastRightClicked = e.target; }, true);

// ---------- Helpers ----------
function isAllowed(el) {
  if (!(el instanceof Element) || el === document.documentElement) return false;
  const inField = !!el.closest(
    'textarea, input, select, [contenteditable]:not([contenteditable="false"])'
  );
  return !inField || config.allowTextAreas;
}

// Turns a KeyboardEvent into a short name: "s", "1", "escape", ...
function keyName(e) {
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3).toLowerCase();
  if (/^(Digit|Numpad)[0-9]$/.test(e.code)) return e.code.slice(-1);
  if (e.code === "Escape") return "escape";
  return e.key.toLowerCase();
}

// Checks an event against a combo like "ctrl+alt+s" or "ctrl+alt+{n}".
// Returns false on no match, or the number for {n} combos (1-9).
function matchCombo(e, combo) {
  if (!combo) return false;
  const parts = combo.toLowerCase().split("+");
  const key = parts.pop();
  const mods = new Set(parts);

  if (
    mods.has("ctrl") !== e.ctrlKey ||
    mods.has("alt") !== e.altKey ||
    mods.has("shift") !== e.shiftKey ||
    mods.has("meta") !== e.metaKey
  ) return false;

  const k = keyName(e);
  if (key === "{n}") return /^[1-9]$/.test(k) ? Number(k) : false;
  return k === key;
}

// ---------- Direction ----------
const BLOCK_DISPLAY = /^(block|flow-root|list-item|flex|grid|table|table-cell|table-row|table-caption)$/;

function blockOf(el) {
  let node = el;
  while (node && node !== document.documentElement) {
    if (BLOCK_DISPLAY.test(getComputedStyle(node).display)) return node;
    node = node.parentElement;
  }
  return null;
}

// Applies the direction to every block that contains selected text
function applyToSelection(dir) {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return false;

  const range = sel.getRangeAt(0);
  const root = range.commonAncestorContainer;
  const start = root.nodeType === Node.TEXT_NODE ? root.parentNode : root;
  const walker = document.createTreeWalker(start, NodeFilter.SHOW_TEXT);

  const targets = new Set();
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue.trim() || !range.intersectsNode(node)) continue;
    const block = blockOf(node.parentElement);
    if (block && isAllowed(block)) targets.add(block);
  }

  targets.forEach((el) => { el.style.direction = dir; });
  return targets.size > 0;
}

function setDirection(el, dir) {
  if (el && isAllowed(el)) el.style.direction = dir;
}

function toggleDirection(el) {
  if (!el || !isAllowed(el)) return;
  const current = getComputedStyle(el).direction;
  el.style.direction = current === "rtl" ? "ltr" : "rtl";
}

// Keyboard: uses the highlighted text if there is a selection, otherwise the hovered element
function applyDirectionCurrent(dir) {
  if (applyToSelection(dir)) return;
  setDirection(hovered, dir);
}

// ---------- Hide ----------
function hideElement(el) {
  if (!el || el === document.body || !isAllowed(el)) return;
  el.style.display = "none";
}

// ---------- Grid columns and rows ----------
function gridOf(el) {
  let node = el;
  while (node && node !== document.documentElement) {
    if (/grid$/.test(getComputedStyle(node).display)) return node;
    node = node.parentElement;
  }
  return null;
}

function setTracks(el, feature, n) {
  if (!config.enabled[feature]) return;
  const grid = gridOf(el);
  if (!grid || !isAllowed(grid)) return;
  const prop = feature === "columns" ? "gridTemplateColumns" : "gridTemplateRows";
  grid.style[prop] = `repeat(${n}, minmax(0, 1fr))`;
}

// ---------- Selector mode ----------
let selectorOn = false;
let overlay = null;
let tip = null;
let tipLabel = null;
let tipOnRight = false;
let tipArmed = false;

function describe(el) {
  let s = el.tagName.toLowerCase();
  if (el.id) s += "#" + el.id;
  if (el.classList.length) s += "." + el.classList[0];
  return s;
}

function toggleSelector() {
  if (selectorOn) stopSelector();
  else startSelector();
}

function startSelector() {
  if (!config.enabled.selector || selectorOn) return;
  selectorOn = true;

  overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;pointer-events:none;border:2px solid #e11;background:rgba(230,0,0,.12);" +
    "z-index:2147483646;display:none;box-sizing:border-box;";

  tip = document.createElement("div");
  tip.style.cssText =
    "position:fixed;top:12px;left:12px;z-index:2147483647;background:#222;color:#fff;" +
    "font:13px/1.4 system-ui,sans-serif;padding:8px 12px;border-radius:6px;" +
    "box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:320px;";
  tip.innerHTML =
    '<div>Selector mode: hover to inspect. Press <b>Esc</b> to exit.</div>' +
    '<div class="sel-label" style="font-family:monospace;opacity:.8;margin-top:4px"></div>';
  tipLabel = tip.querySelector(".sel-label");

  // Move the tip to the right when the mouse reaches it, and back when the mouse leaves it again
  tipOnRight = false;
  tipArmed = false;
  tip.addEventListener("mouseenter", () => {
    if (!tipOnRight) {
      tipOnRight = true;
      tip.style.left = "auto";
      tip.style.right = "12px";
    } else {
      tipArmed = true;
    }
  });
  tip.addEventListener("mouseleave", () => {
    if (tipOnRight && tipArmed) {
      tipOnRight = false;
      tipArmed = false;
      tip.style.right = "auto";
      tip.style.left = "12px";
    }
  });

  document.documentElement.append(overlay, tip);
  document.addEventListener("mousemove", onSelectorMove, true);
  document.addEventListener("click", onSelectorBlock, true);
  document.addEventListener("mousedown", onSelectorBlock, true);
}

function stopSelector() {
  selectorOn = false;
  if (overlay) overlay.remove();
  if (tip) tip.remove();
  overlay = null;
  tip = null;
  document.removeEventListener("mousemove", onSelectorMove, true);
  document.removeEventListener("click", onSelectorBlock, true);
  document.removeEventListener("mousedown", onSelectorBlock, true);
}

function onSelectorMove(e) {
  if (tip.contains(e.target)) {
    overlay.style.display = "none";
    return;
  }
  const r = e.target.getBoundingClientRect();
  Object.assign(overlay.style, {
    display: "block",
    top: r.top + "px",
    left: r.left + "px",
    width: r.width + "px",
    height: r.height + "px",
  });
  tipLabel.textContent = describe(e.target);
}

// Stop clicks from links and buttons while inspecting
function onSelectorBlock(e) {
  if (tip.contains(e.target)) return;
  e.preventDefault();
  e.stopPropagation();
}

// ---------- Keyboard ----------
let ctrlSide = null;

document.addEventListener("keydown", (e) => {
  if (e.code === "ControlLeft") ctrlSide = "left";
  if (e.code === "ControlRight") ctrlSide = "right";

  if (selectorOn && e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    stopSelector();
    return;
  }

  if (e.repeat) return;
  const S = config.shortcuts;

  // Left Ctrl + Shift = LTR, Right Ctrl + Shift = RTL
  if (
    config.enabled.direction && ctrlSide &&
    e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey &&
    /^(Control|Shift)(Left|Right)$/.test(e.code)
  ) {
    applyDirectionCurrent(ctrlSide === "left" ? "ltr" : "rtl");
    return;
  }

  if (config.enabled.hide && matchCombo(e, S.hide) !== false) {
    e.preventDefault();
    hideElement(hovered);
    return;
  }

  if (config.enabled.selector && matchCombo(e, S.selector) !== false) {
    e.preventDefault();
    toggleSelector();
    return;
  }

  if (config.enabled.columns) {
    const n = matchCombo(e, S.columns);
    if (n !== false) {
      e.preventDefault();
      setTracks(hovered, "columns", n);
      return;
    }
  }

  if (config.enabled.rows) {
    const n = matchCombo(e, S.rows);
    if (n !== false) {
      e.preventDefault();
      setTracks(hovered, "rows", n);
    }
  }
});

document.addEventListener("keyup", (e) => {
  if (e.code === "ControlLeft" && ctrlSide === "left") ctrlSide = null;
  if (e.code === "ControlRight" && ctrlSide === "right") ctrlSide = null;
});

window.addEventListener("blur", () => { ctrlSide = null; });

// ---------- Right-click menu ----------
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type !== "menuAction") return;
  const el = lastRightClicked;

  switch (msg.action) {
    case "direction":
      if (config.enabled.direction) toggleDirection(el);
      break;
    case "hide":
      if (config.enabled.hide) hideElement(el);
      break;
    case "selector":
      toggleSelector();
      break;
    case "columns":
      setTracks(el, "columns", msg.n);
      break;
    case "rows":
      setTracks(el, "rows", msg.n);
      break;
  }
});