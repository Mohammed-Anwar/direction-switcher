// Settings (loaded from storage, updated live)
let settings = { allowTextAreas: false, enableShortcut: true };

chrome.storage.sync.get(settings, (saved) => {
  settings = saved;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  for (const key in changes) settings[key] = changes[key].newValue;
});

// Track the element under the mouse and the element last right-clicked
let hovered = null;
let lastRightClicked = null;

document.addEventListener("mouseover", (e) => { hovered = e.target; }, true);
document.addEventListener("contextmenu", (e) => { lastRightClicked = e.target; }, true);

// Which Ctrl key is currently held: "left", "right", or null
let ctrlSide = null;

// Text fields are skipped unless the user enabled them in settings
function isAllowed(el) {
  if (!(el instanceof Element)) return false;
  const inTextField = !!el.closest(
    'textarea, input, select, [contenteditable]:not([contenteditable="false"])'
  );
  return !inTextField || settings.allowTextAreas;
}

function toggleDirection(el) {
  if (!el || !isAllowed(el)) return;
  const current = getComputedStyle(el).direction;
  el.style.direction = current === "rtl" ? "ltr" : "rtl";
}

function setDirection(el, dir) {
  if (!el || !isAllowed(el)) return;
  el.style.direction = dir;
}

// Keyboard shortcut: hover an element, then press Ctrl+Shift
// Left Ctrl + Shift → LTR, Right Ctrl + Shift → RTL
document.addEventListener("keydown", (e) => {
  if (e.code === "ControlLeft") ctrlSide = "left";
  if (e.code === "ControlRight") ctrlSide = "right";

  if (e.repeat || !settings.enableShortcut) return;

  const isModifier = ["ControlLeft", "ControlRight", "ShiftLeft", "ShiftRight"].includes(e.code);
  if (!isModifier || !e.shiftKey || !ctrlSide) return;

  setDirection(hovered, ctrlSide === "left" ? "ltr" : "rtl");
});

document.addEventListener("keyup", (e) => {
  if (e.code === "ControlLeft" && ctrlSide === "left") ctrlSide = null;
  if (e.code === "ControlRight" && ctrlSide === "right") ctrlSide = null;
});

// Clear modifier state if the window loses focus while a key is held
window.addEventListener("blur", () => { ctrlSide = null; });

// Menu item click
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "toggleDirection") {
    toggleDirection(lastRightClicked);
  }
});