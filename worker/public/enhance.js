// 交付页 DOM 增强：线路节点进度条 / 关键词过滤 / 复制行程（不改动主脚本，挂载在 renderDeliver 生成的结构上）
(function () {
  var box = document.getElementById('deliverBox');
  if (!box) return;

  // Pages 环境下，欢迎背景图回连 Worker 取图
  var ASSET_BASE = location.hostname.endsWith('workers.dev') ? '' : 'https://quequ-ziquejie.yinliangan46.workers.dev';
  var welcomeEl = document.getElementById('welcome');
  if (ASSET_BASE && welcomeEl) {
    welcomeEl.style.backgroundImage = 'linear-gradient(100deg,rgba(247,244,236,.98) 0%,rgba(247,244,236,.93) 40%,rgba(247,244,236,.36) 74%,rgba(247,244,236,.08) 100%),url(' + ASSET_BASE + '/assets/scenic/welcome-bg.jpg),repeating-radial-gradient(ellipse 150% 72% at 115% 62%,rgba(44,83,66,0) 0 23px,rgba(44,83,66,.09) 23px 24px)';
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
    input.placeholder = '输入关键词筛选…';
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

  // 复制整份行程文本
  function addShare() {
    if (box.querySelector('.share-bar')) return;
    var head = box.querySelector('.trip-head');
    if (!head) return;
    var bar = el('div', 'share-bar');
    var btn = el('button', 'share-btn', '复制行程');
    bar.appendChild(btn);
    head.appendChild(bar);
    btn.addEventListener('click', function () {
      var text = box.innerText || '';
      function done() { btn.textContent = '已复制'; setTimeout(function(){ btn.textContent = '复制行程'; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  }

  function enhance() {
    if (!box.children.length) return;
    var cards = box.querySelectorAll('.section-card');
    cards.forEach(function (card) {
      var title = card.querySelector('.section-title');
      if (!title) return;
      var t = title.textContent || '';
      if (t.indexOf('途经点位') >= 0) { addTrack(card); addFilter(card); }
      else if (t.indexOf('美食推荐') >= 0) { addFilter(card); }
    });
    addShare();
  }

  var obs = new MutationObserver(enhance);
  obs.observe(box, { childList: true, subtree: true });
  enhance();
})();
