// 创建容器
function createContainer() {
  const div = document.createElement('div');
  div.id = 'douyin-modal-collector';
  div.innerHTML = `
    <div class="title">抖音 modal_id 收集器</div>
    <div class="tip">✅ 仅读取地址栏，100% 准确</div>

    <div class="bar">
      <button id="add">收录当前ID</button>
      <button id="selectAll" class="gray">全选</button>
      <button id="export" class="green">导出TXT</button>
    </div>

    <div class="scroll-bar" style="margin:10px 0;display:flex;gap:6px;">
      <button id="startScroll" style="flex:1;background:#0096fa;color:white;border:none;padding:5px;border-radius:4px;">开始自动滚动</button>
      <button id="stopScroll" style="flex:1;background:#ff4d4f;color:white;border:none;padding:5px;border-radius:4px;">停止滚动</button>
    </div>

    <div id="list"></div>
  `;
  document.body.appendChild(div);
}

// 初始化
createContainer();

const list = document.getElementById('list');
const addBtn = document.getElementById('add');
const selectAllBtn = document.getElementById('selectAll');
const exportBtn = document.getElementById('export');
const startScrollBtn = document.getElementById('startScroll');
const stopScrollBtn = document.getElementById('stopScroll');

// 打开插件清空历史
localStorage.removeItem('modalList');
let listData = [];
renderList();

// 向 content script 发送消息
function sendScrollCommand(action) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action }, (response) => {
      if (response?.status === 'started') {
        alert('✅ 已开始自动滚动');
      } else if (response?.status === 'stopped') {
        alert('✅ 已停止滚动');
      } else if (response?.status === 'already_running') {
        alert('⚠️ 滚动已在运行中');
      }
    });
  });
}

startScrollBtn.addEventListener('click', () => sendScrollCommand('startScroll'));
stopScrollBtn.addEventListener('click', () => sendScrollCommand('stopScroll'));

// 收录功能
addBtn.addEventListener('click', async () => {
  const modalId = extractIdFromUrl();
  if (!modalId) return alert('未获取到 modal_id');
  const fullUrl = `https://www.douyin.com/jingxuan?modal_id=${modalId}`;
  if (listData.includes(fullUrl)) return alert('已收录');
  listData.push(fullUrl);
  localStorage.setItem('modalList', JSON.stringify(listData));
  renderList();
});

function extractIdFromUrl() {
  const url = window.location.href;
  const urlObj = new URL(url);
  const modalId = urlObj.searchParams.get("modal_id");
  if (modalId) return modalId;
  const pathMatch = url.match(/\/video\/(\d+)/);
  if (pathMatch) return pathMatch[1];
  return null;
}

function renderList() {
  list.innerHTML = '';
  listData.forEach(url => {
    const item = document.createElement('div');
    item.className = 'item';
    item.innerHTML = `
      <input type="checkbox" class="cb" value="${url}">
      <div class="url">${url}</div>
    `;
    list.appendChild(item);
  });
}

selectAllBtn.addEventListener('click', () => {
  const all = document.querySelectorAll('.cb');
  const unchecked = Array.from(all).some(c => !c.checked);
  all.forEach(c => c.checked = unchecked);
});

exportBtn.addEventListener('click', () => {
  const checked = document.querySelectorAll('.cb:checked');
  if (checked.length === 0) return alert('请选择要导出的链接');
  let txt = '';
  checked.forEach(c => { txt += c.value + '\n'; });
  const blob = new Blob([txt], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'modal_id列表.txt';
  a.click();
});