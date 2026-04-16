chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;

  // 注入界面 + 逻辑
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["popup.js"]
  });

  // 注入样式
  await chrome.scripting.insertCSS({
    target: { tabId: tab.id },
    files: ["popup.css"]
  });
});