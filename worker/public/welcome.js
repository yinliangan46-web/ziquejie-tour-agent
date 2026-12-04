// 首页欢迎区：快捷推荐卡点击后隐藏欢迎区并发起行程（submit 由 app.js 暴露到全局）
(function () {
  var welcome = document.getElementById('welcome');
  if (!welcome) return;

  welcome.addEventListener('click', function (e) {
    var target = e.target;
    var card = target && target.closest ? target.closest('.wcard') : null;
    if (!card) return;
    var q = card.getAttribute('data-q');
    if (!q) return;
    welcome.classList.add('hidden');
    if (typeof window.submit === 'function') window.submit(q);
  });

  // 主行动按钮：聚焦输入框，引导用户输入需求
  var cta = document.getElementById('welcomeCta');
  if (cta) {
    cta.addEventListener('click', function () {
      var input = document.getElementById('input');
      if (input) { input.focus(); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  }
})();
