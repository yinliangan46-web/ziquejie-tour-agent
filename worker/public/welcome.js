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
})();
