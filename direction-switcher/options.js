const DEFAULT_CONFIG = {
  allowTextAreas: false,
  enabled: { direction: true, hide: true, selector: true, columns: true, rows: true },
  shortcuts: {
    direction: "ctrl+shift",
    hide: "ctrl+escape",
    selector: "ctrl+alt+s",
    columns: "ctrl+{n}",
    rows: "ctrl+alt+{n}",
  },
};

const ACTIONS = [
  {
    key: "direction",
    label: "Switch direction (LTR / RTL)",
    fixed: true,
    desc: "Left Ctrl + Shift sets LTR, Right Ctrl + Shift sets RTL. Uses the highlighted text if there is a selection, otherwise the hovered element. The key combination is fixed because it depends on Left and Right Ctrl.",
  },
  {
    key: "hide",
    label: "Hide hovered element",
    desc: "Sets display: none on the element under the mouse.",
  },
  {
    key: "selector",
    label: "Selector mode",
    desc: "Highlights elements under the mouse so you can see what you are working with. Press Esc to exit.",
  },
  {
    key: "columns",
    label: "Grid columns",
    numeric: true,
    desc: "Press the combination with a number key (1–9) to set the column count of the hovered grid.",
  },
  {
    key: "rows",
    label: "Grid rows",
    numeric: true,
    desc: "Press the combination with a number key (1–9) to set the row count of the hovered grid.",
  },
];

function mergeConfig(saved = {}) {
  return {
    allowTextAreas: saved.allowTextAreas ?? DEFAULT_CONFIG.allowTextAreas,
    enabled: { ...DEFAULT_CONFIG.enabled, ...(saved.enabled || {}) },
    shortcuts: { ...DEFAULT_CONFIG.shortcuts, ...(saved.shortcuts || {}) },
  };
}

let config;
const rowsEl = document.getElementById("rows");
const msgEl = document.getElementById("msg");

function save() {
  chrome.storage.sync.set({ config });
}

function setMsg(text) {
  msgEl.textContent = text;
}

// "ctrl+alt+{n}" -> "Ctrl + Alt + N (1–9)"
function display(combo) {
  return combo
    .split("+")
    .map((p) => {
      if (p === "{n}") return "N (1–9)";
      if (p === "escape") return "Esc";
      if (p.length === 1) return p.toUpperCase();
      return p[0].toUpperCase() + p.slice(1);
    })
    .join(" + ");
}

function capture(e, action, input) {
  if (e.key === "Tab") return;
  e.preventDefault();

  if (["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
  if (!e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) {
    setMsg("Include Ctrl, Alt, or Shift in the shortcut.");
    return;
  }

  const isDigit = /^(Digit|Numpad)[0-9]$/.test(e.code);
  if (action.numeric && !isDigit) {
    setMsg("This shortcut needs a number key (1–9).");
    return;
  }
  if (action.numeric && /0$/.test(e.code)) {
    setMsg("Use keys 1–9 for this shortcut.");
    return;
  }
  if (!action.numeric && isDigit) {
    setMsg("Use a letter or key name for this shortcut.");
    return;
  }

  const mods = [];
  if (e.ctrlKey) mods.push("ctrl");
  if (e.altKey) mods.push("alt");
  if (e.shiftKey) mods.push("shift");
  if (e.metaKey) mods.push("meta");

  let key;
  if (isDigit) key = "{n}";
  else if (/^Key[A-Z]$/.test(e.code)) key = e.code.slice(3).toLowerCase();
  else if (e.code === "Escape") key = "escape";
  else key = e.key.toLowerCase();

  const combo = [...mods, key].join("+");
  config.shortcuts[action.key] = combo;
  input.value = display(combo);
  setMsg("");
  save();
}

function render() {
  rowsEl.innerHTML = "";

  for (const action of ACTIONS) {
    const row = document.createElement("div");
    row.className = "row";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = config.enabled[action.key];
    checkbox.addEventListener("change", () => {
      config.enabled[action.key] = checkbox.checked;
      save();
    });

    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = action.label;
    const desc = document.createElement("small");
    desc.textContent = action.desc;
    info.append(title, desc);

    const input = document.createElement("input");
    input.className = "combo";
    input.readOnly = true;
    input.value = display(config.shortcuts[action.key]);
    if (action.fixed) {
      input.disabled = true;
    } else {
      input.addEventListener("keydown", (e) => capture(e, action, input));
    }

    const reset = document.createElement("button");
    reset.textContent = "Reset";
    reset.disabled = !!action.fixed;
    reset.addEventListener("click", () => {
      config.shortcuts[action.key] = DEFAULT_CONFIG.shortcuts[action.key];
      input.value = display(config.shortcuts[action.key]);
      setMsg("");
      save();
    });

    row.append(checkbox, info, input, reset);
    rowsEl.append(row);
  }
}

chrome.storage.sync.get({ config: DEFAULT_CONFIG }, (data) => {
  config = mergeConfig(data.config);
  render();

  const textAreas = document.getElementById("allowTextAreas");
  textAreas.checked = config.allowTextAreas;
  textAreas.addEventListener("change", () => {
    config.allowTextAreas = textAreas.checked;
    save();
  });
});