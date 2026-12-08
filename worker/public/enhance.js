// 交付页 DOM 增强：复制行程 / 生成海报（不改动主脚本，挂载在 renderDeliver 生成的结构上）
(function () {
  var box = document.getElementById('deliverBox');
  if (!box) return;

  // 仅 GitHub Pages 静态托管时回连 Worker 取图；本地与 Worker 同源直出
  var host = location.hostname;
  var SAME_ORIGIN = location.protocol !== 'file:' && (host === 'localhost' || host === '127.0.0.1' || host.endsWith('workers.dev'));
  var ASSET_BASE = SAME_ORIGIN ? '' : 'https://quequ-ziquejie.yinliangan46.workers.dev';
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

  // 复制整份行程文本 + 生成海报
  function addShare() {
    if (box.querySelector('.share-bar')) return;
    var head = box.querySelector('.trip-head');
    if (!head) return;
    var bar = el('div', 'share-bar');
    var btn = el('button', 'share-btn', '复制行程');
    var poster = el('button', 'share-btn share-btn-gold', '生成海报');
    bar.appendChild(btn);
    bar.appendChild(poster);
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
    poster.addEventListener('click', function () {
      if (window.QueQu && window.QueQu.openPoster) window.QueQu.openPoster();
    });
  }

  // 摘要过长时可点击展开
  function addSummaryToggle() {
    var p = box.querySelector('.trip-head p');
    if (!p || p.dataset.toggleReady) return;
    p.dataset.toggleReady = '1';
    if (p.scrollHeight <= p.clientHeight + 2) return;
    p.classList.add('clampable');
    p.addEventListener('click', function () { p.classList.toggle('open'); });
  }

  function enhance() {
    if (!box.children.length) return;
    addShare();
    addSummaryToggle();
  }

  var obs = new MutationObserver(enhance);
  obs.observe(box, { childList: true, subtree: true });
  enhance();
})();
