// content.js：运行在抖音页面里，负责执行滚动
let scrollInterval = null;

// 监听来自 popup 的指令
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startScroll') {
    // 防止重复启动
    if (scrollInterval) return sendResponse({status: 'already_running'});

    // 开始自动滚动，每1.5秒滚动200px
    scrollInterval = setInterval(() => {
      window.scrollBy({ top: 200, behavior: 'smooth' });
    }, 1500);
    sendResponse({status: 'started'});
  }

  if (message.action === 'stopScroll') {
    if (scrollInterval) {
      clearInterval(scrollInterval);
      scrollInterval = null;
    }
    sendResponse({status: 'stopped'});
  }
});