// 首页欢迎区：功能中心入口、场景方案弹窗、快捷方案发起行程（submit 由 app.js 暴露到全局）
(function () {
  var welcome = document.getElementById('welcome');
  var scenarioModal = document.getElementById('scenarioModal');
  var scenarioClose = document.getElementById('scenarioClose');

  function startTrip(q) {
    if (welcome) welcome.classList.add('hidden');
    if (scenarioModal) scenarioModal.classList.remove('open');
    if (typeof window.submit === 'function') window.submit(q);
  }

  // 场景方案弹窗：四张快捷卡收进二级页内选择
  var scenarioEntry = document.getElementById('scenarioEntry');
  if (scenarioEntry && scenarioModal) {
    scenarioEntry.addEventListener('click', function () { scenarioModal.classList.add('open'); });
  }
  if (scenarioClose && scenarioModal) {
    scenarioClose.addEventListener('click', function () { scenarioModal.classList.remove('open'); });
  }
  if (scenarioModal) {
    scenarioModal.addEventListener('click', function (e) {
      if (e.target === scenarioModal) { scenarioModal.classList.remove('open'); return; }
      var item = e.target && e.target.closest ? e.target.closest('.wcard') : null;
      if (!item) return;
      var q = item.getAttribute('data-q');
      if (q) startTrip(q);
    });
  }

  // 按人群选方案：先打开二级弹窗，在弹窗内选择人群再生成行程
  var audienceEntry = document.getElementById('audienceEntry');
  if (audienceEntry) {
    audienceEntry.addEventListener('click', function () {
      if (typeof window.openAudienceModal === 'function') window.openAudienceModal();
    });
  }

  // 主行动按钮：聚焦输入框，引导用户输入需求
  var cta = document.getElementById('welcomeCta');
  if (cta) {
    cta.addEventListener('click', function () {
      var input = document.getElementById('input');
      if (input) { input.focus(); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  }

  // VR 全景入口：打开双版本选择面板（不触发发问、不隐藏欢迎区）
  var vr = document.getElementById('vrEntry');
  var picker = document.getElementById('panoPickerModal');
  var pickerClose = document.getElementById('panoPickerClose');
  if (vr && picker) {
    vr.addEventListener('click', function () { picker.classList.add('open'); });
    picker.addEventListener('click', function (e) {
      if (e.target === picker) { picker.classList.remove('open'); return; }
      var item = e.target && e.target.closest ? e.target.closest('.pano-pick') : null;
      if (!item) return;
      var action = item.getAttribute('data-action');
      if (action === 'pano360') {
        picker.classList.remove('open');
        if (typeof window.openPano360 === 'function') window.openPano360();
        else if (typeof window.openGuide3D === 'function') window.openGuide3D();
        return;
      }
      var url = item.getAttribute('data-url');
      if (url) window.open(url, '_blank', 'noopener,referrer');
    });
  }
  if (pickerClose && picker) {
    pickerClose.addEventListener('click', function () { picker.classList.remove('open'); });
  }
})();
