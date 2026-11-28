const defaults = { enableShortcut: true, allowTextAreas: false };
const boxes = ["enableShortcut", "allowTextAreas"];

chrome.storage.sync.get(defaults, (saved) => {
  boxes.forEach((id) => {
    document.getElementById(id).checked = saved[id];
  });
});

boxes.forEach((id) => {
  document.getElementById(id).addEventListener("change", (e) => {
    chrome.storage.sync.set({ [id]: e.target.checked });
  });
});