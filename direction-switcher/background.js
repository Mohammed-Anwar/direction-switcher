const COUNTS = [1, 2, 3, 4, 5, 6];

chrome.runtime.onInstalled.addListener(() => {
  // Remove old menus first so updating the extension doesn't create duplicates
  chrome.contextMenus.removeAll(() => {
    const add = (props) => chrome.contextMenus.create({ contexts: ["all"], ...props });

    add({ id: "root", title: "Direction Switcher" });
    add({ id: "direction", parentId: "root", title: "Switch text direction (LTR ↔ RTL)" });
    add({ id: "hide", parentId: "root", title: "Hide element" });
    add({ id: "selector", parentId: "root", title: "Selector mode (Esc to exit)" });

    add({ id: "columns", parentId: "root", title: "Grid columns" });
    for (const n of COUNTS) {
      add({ id: `columns-${n}`, parentId: "columns", title: `${n} column${n > 1 ? "s" : ""}` });
    }

    add({ id: "rows", parentId: "root", title: "Grid rows" });
    for (const n of COUNTS) {
      add({ id: `rows-${n}`, parentId: "rows", title: `${n} row${n > 1 ? "s" : ""}` });
    }
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab) return;
  const id = info.menuItemId;
  let msg = null;

  if (id === "direction" || id === "hide" || id === "selector") {
    msg = { type: "menuAction", action: id };
  } else {
    const match = /^(columns|rows)-(\d)$/.exec(id);
    if (match) msg = { type: "menuAction", action: match[1], n: Number(match[2]) };
  }

  if (msg) {
    chrome.tabs.sendMessage(tab.id, msg, { frameId: info.frameId }).catch(() => {});
  }
});