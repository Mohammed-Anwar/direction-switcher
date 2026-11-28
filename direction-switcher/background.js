chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "toggle-direction",
    title: "Switch text direction (LTR ↔ RTL)",
    contexts: ["all"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "toggle-direction") return;
  chrome.tabs.sendMessage(
    tab.id,
    { type: "toggleDirection" },
    { frameId: info.frameId }
  );
});