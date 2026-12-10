// 交付页 DOM 增强：线路节点进度条 / 关键词过滤 / 复制行程（不改动主脚本，挂载在 renderDeliver 生成的结构上）
(function () {
  var box = document.getElementById('deliverBox');
  if (!box) return;

  // Pages 环境下，欢迎背景图回连 Worker 取图；Worker 同源（含自定义域）走相对路径
  var ASSET_BASE = location.hostname.endsWith('github.io') ? 'https://quequ-ziquejie.yinliangan46.workers.dev' : '';
  var welcomeEl = document.getElementById('welcome');
  if (ASSET_BASE && welcomeEl) {
    welcomeEl.style.backgroundImage = 'linear-gradient(180deg,rgba(247,243,232,.86),rgba(247,243,232,.66)),url(' + ASSET_BASE + '/assets/scenic/welcome-bg.jpg)';
  }

  function el(tag, cls, text) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text != null) d.textContent = text;
    return d;
  }

  // 线路节点进度条（借鉴桃花源记底部章节圆点）
  function addTrack(card) {
    if (card.querySelector('.route-track')) return;
    var rows = card.querySelectorAll('.media-row');
    if (!rows.length) return;
    var track = el('div', 'route-track');
    rows.forEach(function (row, i) {
      var nameEl = row.querySelector('.media-row-name');
      var raw = nameEl ? nameEl.textContent.trim() : ('点位 ' + (i + 1));
      var dot = raw.indexOf('. ');
      var name = dot >= 0 ? raw.slice(dot + 2) : raw;
      var node = el('div', 'rt-node');
      var dotEl = el('span', 'rt-dot', String(i + 1));
      var label = el('span', 'rt-label', name);
      node.appendChild(dotEl);
      node.appendChild(label);
      track.appendChild(node);
    });
    var list = card.querySelector('.media-list');
    card.insertBefore(track, list || null);
  }

  // 关键词过滤框（借鉴全景故宫右上搜索）
  function addFilter(card) {
    if (card.querySelector('.filter-box')) return;
    var list = card.querySelector('.media-list') || card.querySelector('.food-grid');
    if (!list) return;
    var boxWrap = el('div', 'filter-box');
    var input = el('input', 'filter-input');
    input.type = 'text';
    input.placeholder = (typeof window.t === 'function') ? window.t('filterPh') : '输入关键词筛选…';
    boxWrap.appendChild(input);
    card.insertBefore(boxWrap, list);

    input.addEventListener('input', function () {
      var kw = input.value.trim().toLowerCase();
      list.querySelectorAll(':scope > *').forEach(function (item) {
        var text = item.textContent.toLowerCase();
        item.style.display = (!kw || text.indexOf(kw) >= 0) ? '' : 'none';
      });
    });
  }

  // 复制整份行程文本：统一由 app.js 的 #shareBtn 走 posterText 口径，此处不再重复挂载第二套复制。

  function enhance() {
    if (!box.children.length) return;
    var cards = box.querySelectorAll('.section-card');
    cards.forEach(function (card) {
      // 按结构判断，兼容中英界面标题
      if (card.querySelector('.media-row')) addTrack(card);
      if (card.querySelector('.media-list') || card.querySelector('.food-grid')) addFilter(card);
    });
  }

  var obs = new MutationObserver(enhance);
  obs.observe(box, { childList: true, subtree: true });
  enhance();
})();
