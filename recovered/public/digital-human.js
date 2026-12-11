/* 鹊渠 · 3D 数字导游（导览图内讲解 + 问答）
 * 讲解台放在景区导览图里：左侧点位实景、右侧 3D 数字人、底部字幕与语音同步。
 * 数字人素材固定为 assets/dh/quequ-3d.jpg；后续换成视频/3D 模型只需替换 .dh-figure 内元素。
 */
(function () {
  'use strict';

  var PRESENTER = 'assets/dh/quequ-3d-portrait.jpg';
  var state = {
    spot: null,
    chunks: [],
    idx: 0,
    timer: null,
    utter: null,
    playing: false,
    muted: false,
    busy: false,
    sessionId: 'dh-' + Date.now().toString(36),
    panelOpen: false,
    mode: null,
    noVideo: {},
    motionFailed: false,
    bounds: [],
    chunkIdx: -1
  };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function assetUrl(src) {
    if (!src) return src;
    if (typeof window.assetUrl === 'function') return window.assetUrl(src);
    return src;
  }
  function say(text) {
    if (state.muted || !text) return null;
    if (typeof window.speak !== 'function') return null;
    try { return window.speak(text) || null; } catch (e) { return null; }
  }

  /* ---------------- 讲解台 ---------------- */
  function stageMarkup() {
    return '' +
      '<div class="dh-stage" id="dhStage" hidden aria-live="polite" aria-label="鹊渠数字人讲解">' +
        '<span class="dh-stage-tag"><i></i>AI 数字导游 · 鹊渠</span>' +
        '<button class="dh-stage-close" id="dhStageClose" type="button" aria-label="收起讲解">✕</button>' +
        '<div class="dh-shot">' +
          '<img id="dhShotImg" alt="" />' +
          '<div class="dh-shot-cap"><span id="dhShotNo"></span><b id="dhShotName"></b><em id="dhShotTime"></em></div>' +
        '</div>' +
        '<div class="dh-figure">' +
          '<video id="dhVideo" class="dh-video" playsinline preload="none" hidden></video>' +
          '<img id="dhFigureImg" src="' + PRESENTER + '" alt="数字导游鹊渠" />' +
        '</div>' +
        '<button class="dh-play-overlay" id="dhPlayOverlay" type="button" hidden>▶ 播放讲解</button>' +
        '<span class="dh-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' +
        '<div class="dh-sub"><p id="dhSubText"></p></div>' +
        '<div class="dh-stage-bar">' +
          '<span class="dh-bar-hint" id="dhBarHint">正在为你讲解</span>' +
          '<button type="button" id="dhReplay">重播</button>' +
          '<button type="button" id="dhMuteBtn">静音</button>' +
          '<button type="button" class="primary" id="dhPlan">排进行程</button>' +
        '</div>' +
      '</div>';
  }

  function panelMarkup() {
    return '' +
      '<section class="dh-panel" id="dhPanel" hidden aria-label="问鹊渠">' +
        '<div class="dh-panel-head">' +
          '<div class="dh-panel-title">' +
            '<span class="dh-avatar dh-avatar-sm"><img src="' + PRESENTER + '" alt=""></span>' +
            '<div><b>问鹊渠</b><small>AI 数字导游 · 在线</small></div>' +
          '</div>' +
          '<div class="dh-panel-actions">' +
            '<button type="button" id="dhMute">静音</button>' +
            '<button type="button" id="dhClose" aria-label="关闭">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="dh-messages" id="dhMessages"></div>' +
        '<div class="dh-quick">' +
          '<button type="button" data-dh-q="带老人两天怎么玩">带老人怎么玩</button>' +
          '<button type="button" data-dh-q="现在去哪">现在去哪</button>' +
          '<button type="button" data-dh-q="这个点位拍什么最好看">怎么拍最好看</button>' +
        '</div>' +
        '<form class="dh-form" id="dhForm">' +
          '<input id="dhInput" type="text" autocomplete="off" placeholder="问鹊渠：带老人怎么玩？现在去哪？" aria-label="问鹊渠" />' +
          '<button type="submit">发送</button>' +
        '</form>' +
      '</section>';
  }

  function init() {
    var body = document.querySelector('#guideModal .guide-body') || document.querySelector('.guide-body');
    if (!body) return;
    body.insertAdjacentHTML('beforeend', stageMarkup() + panelMarkup());
    bind();
    addMsg('bot', '我是鹊渠，紫鹊界的 AI 数字导游。点导览图上的任意点位，我就用语音给你讲这里的故事；也可以直接问我怎么玩。');
    watchSheet();
  }

  function bind() {
    var close = $('dhStageClose');
    if (close) close.addEventListener('click', function () { closeStage(true); });

    var replay = $('dhReplay');
    if (replay) replay.addEventListener('click', function () { if (state.spot) startNarration(state.spot); });

    var video = $('dhVideo');
    if (video) video.addEventListener('click', function () {
      if (state.mode !== 'video') return;
      if (video.paused) { video.play().catch(function () {}); setHint('视频讲解 · 点击画面暂停'); }
      else { video.pause(); setHint('已暂停 · 点击画面继续'); }
    });
    var overlay = $('dhPlayOverlay');
    if (overlay) overlay.addEventListener('click', function () {
      overlay.hidden = true;
      if (video) video.play().catch(function () {});
    });

    var mute = $('dhMuteBtn');
    if (mute) mute.addEventListener('click', function () { setMuted(!state.muted); });

    var plan = $('dhPlan');
    if (plan) plan.addEventListener('click', planSpot);

    var askBtn = $('dhAskBtn');
    if (askBtn) askBtn.addEventListener('click', function () { state.panelOpen ? closePanel() : openPanel(); });

    var pClose = $('dhClose');
    if (pClose) pClose.addEventListener('click', closePanel);

    var pMute = $('dhMute');
    if (pMute) pMute.addEventListener('click', function () { setMuted(!state.muted); });

    var form = $('dhForm');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('dhInput');
      if (!input) return;
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      ask(text);
    });

    document.addEventListener('click', function (e) {
      var q = e.target && e.target.closest ? e.target.closest('[data-dh-q]') : null;
      if (!q) return;
      e.preventDefault();
      ask(q.getAttribute('data-dh-q'));
    });

    document.addEventListener('dh:spot-open', function (e) {
      if (e.detail) openStage(e.detail);
    });

    var guideClose = $('guideClose');
    if (guideClose) guideClose.addEventListener('click', function () {
      closeStage(false);
      closePanel();
      stopNarration();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (state.panelOpen) { closePanel(); return; }
      var stage = $('dhStage');
      if (stage && stage.classList.contains('open')) closeStage(true);
    });
  }

  function openStage(spot) {
    var stage = $('dhStage');
    if (!stage || !spot) return;
    state.spot = spot;

    var img = $('dhShotImg');
    if (img) {
      if (spot.img) { img.src = assetUrl(spot.img); img.style.display = ''; }
      else { img.removeAttribute('src'); img.style.display = 'none'; }
    }
    var sheet = $('guideSheet');
    var kicker = sheet ? sheet.querySelector('.gs-kicker') : null;
    $('dhShotNo').textContent = kicker ? kicker.textContent.trim() : '';
    $('dhShotName').textContent = spot.name || '';
    $('dhShotTime').textContent = spot.bestTime ? '最佳 ' + spot.bestTime : '';

    if (sheet) sheet.classList.add('dh-behind');
    stage.hidden = false;
    requestAnimationFrame(function () { stage.classList.add('open'); });
    startNarration(spot);
  }

  function closeStage(showSheet) {
    var stage = $('dhStage');
    stopNarration();
    if (stage) {
      stage.classList.remove('open');
      setTimeout(function () {
        if (!stage.classList.contains('open')) stage.hidden = true;
      }, 340);
    }
    var sheet = $('guideSheet');
    if (showSheet && sheet && sheet.classList.contains('open')) sheet.classList.remove('dh-behind');
  }

  function watchSheet() {
    var sheet = $('guideSheet');
    if (!sheet) return;
    new MutationObserver(function () {
      if (!sheet.classList.contains('open')) closeStage(false);
    }).observe(sheet, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------------- 讲解与字幕 ---------------- */
  function splitText(text) {
    text = String(text || '').replace(/\s+/g, ' ').trim();
    if (!text) return [];
    var parts = text.match(/[^。！？!?；;]+[。！？!?；;]?/g) || [text];
    var out = [], buf = '';
    parts.forEach(function (p) {
      if (buf && (buf + p).length > 34) { out.push(buf); buf = p; }
      else { buf += p; }
    });
    if (buf) out.push(buf);
    return out;
  }
  function rate() {
    try { return parseFloat(localStorage.getItem('quequ_rate') || '1') || 1; } catch (e) { return 1; }
  }
  function chunkMs(text) {
    var chars = String(text).replace(/[，。！？；、,.!?;]/g, '').length;
    return Math.max(1500, Math.round(chars * 1000 / (4.4 * rate())));
  }
  function showChunk(text) {
    var p = $('dhSubText');
    if (!p) return;
    p.textContent = text;
    p.classList.remove('fade');
    void p.offsetWidth;
    p.classList.add('fade');
  }
  function stopNarration() {
    state.playing = false;
    state.mode = null;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (state.utter) { state.utter.onend = null; state.utter.onerror = null; state.utter = null; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    var v = $('dhVideo');
    if (v) {
      v.onloadedmetadata = null;
      v.ontimeupdate = null;
      v.onended = null;
      v.onerror = null;
      try { v.pause(); } catch (e) {}
    }
    var overlay = $('dhPlayOverlay');
    if (overlay) overlay.hidden = true;
    var stage = $('dhStage');
    if (stage) stage.classList.remove('speaking');
    setHint('讲解已暂停');
  }
  function setHint(text) {
    var hint = $('dhBarHint');
    if (hint) hint.textContent = text;
  }

  function buildBounds(chunks, duration) {
    var total = 0, i;
    for (i = 0; i < chunks.length; i++) total += chunks[i].length;
    if (!total) total = 1;
    var acc = 0;
    return chunks.map(function (c) {
      acc += c.length;
      return (acc / total) * (duration || 0);
    });
  }
  function chunkAt(t) {
    for (var i = 0; i < state.bounds.length; i++) {
      if (t < state.bounds[i]) return i;
    }
    return Math.max(0, state.bounds.length - 1);
  }

  /* 有言导出的视频放在 assets/dh/videos/<点位id>.mp4，存在就优先播放，不存在自动回退图文+TTS */
  function startNarration(spot) {
    stopNarration();
    var stage = $('dhStage'), v = $('dhVideo'), img = $('dhFigureImg');
    if (!spot) return;
    if (stage) stage.classList.remove('video-mode');
    if (img) img.hidden = false;
    if (v) {
      v.hidden = true;
    }
    if (v && !state.noVideo[spot.id]) {
      if (stage) stage.classList.add('video-mode');
      if (playVideo(spot)) return;
      if (stage) stage.classList.remove('video-mode');
    }
    narrate(spot, true);
    startMotion();
  }

  /* 没有点位视频时：用循环的数字人动态片段做画面，声音仍由 TTS 讲解 */
  function startMotion() {
    var v = $('dhVideo'), img = $('dhFigureImg');
    if (!v || state.motionFailed) {
      if (img) img.hidden = false;
      return;
    }
    v.loop = true;
    v.muted = true;
    v.hidden = false;
    v.preload = 'auto';
    if (img) img.hidden = true;
    v.onerror = function () {
      state.motionFailed = true;
      v.hidden = true;
      if (img) img.hidden = false;
      v.onerror = null;
    };
    var src = assetUrl('assets/dh/quequ-motion.mp4');
    if (v.getAttribute('src') !== src) v.src = src;
    v.play().catch(function () {});
  }

  function playVideo(spot) {
    var v = $('dhVideo'), img = $('dhFigureImg'), stage = $('dhStage'), overlay = $('dhPlayOverlay');
    if (!v) return false;
    v.loop = false;
    v.hidden = false;
    if (img) img.hidden = true;
    v.muted = state.muted;
    state.mode = 'video';
    state.chunks = splitText(spot.guide || spot.desc || spot.tip || '');
    state.chunkIdx = -1;
    state.bounds = [];
    if (state.chunks.length) showChunk(state.chunks[0]);
    state.playing = true;
    if (stage) stage.classList.add('speaking');
    setHint('视频讲解 · ' + (spot.name || '紫鹊界'));

    v.onloadedmetadata = function () {
      state.bounds = buildBounds(state.chunks, v.duration || 0);
      v.play().catch(function () { if (overlay) overlay.hidden = false; });
    };
    v.onerror = function () {
      state.noVideo[spot.id] = true;
      v.hidden = true;
      if (stage) stage.classList.remove('video-mode');
      startNarration(spot);
    };
    v.ontimeupdate = function () {
      if (!state.playing || !state.bounds.length) return;
      var i = chunkAt(v.currentTime);
      if (i !== state.chunkIdx) {
        state.chunkIdx = i;
        showChunk(state.chunks[i]);
      }
    };
    v.onended = function () {
      finishNarration(spot.guide || spot.desc || spot.tip || '');
    };
    v.src = assetUrl('assets/dh/videos/' + spot.id + '.mp4');
    v.load();
    return true;
  }

  function narrate(spot, restart) {
    var text = spot.guide || spot.desc || spot.tip || ('这里是' + (spot.name || '紫鹊界'));
    if (!restart) return;
    stopNarration();
    state.chunks = splitText(text);
    state.idx = 0;
    if (!state.chunks.length) return;
    showChunk(state.chunks[0]);
    state.playing = true;
    var stage = $('dhStage');
    if (stage) stage.classList.add('speaking');
    setHint('正在讲解 · ' + (spot.name || '紫鹊界'));

    if (!state.muted) {
      state.utter = say(text);
      if (state.utter) {
        state.utter.onend = function () {
          if (!state.playing) return;
          finishNarration(text);
        };
        state.utter.onerror = function () { if (state.playing) finishNarration(text); };
      }
    }
    schedule();
  }

  function schedule() {
    if (!state.playing) return;
    var next = state.idx + 1;
    if (next >= state.chunks.length) {
      state.timer = setTimeout(function () { if (state.playing) finishNarration(); }, chunkMs(state.chunks[state.idx]));
      return;
    }
    state.timer = setTimeout(function () {
      if (!state.playing) return;
      state.idx = next;
      showChunk(state.chunks[next]);
      schedule();
    }, chunkMs(state.chunks[state.idx]));
  }

  function finishNarration(full) {
    state.playing = false;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    var stage = $('dhStage');
    if (stage) stage.classList.remove('speaking');
    setHint('讲解完毕 · 可重播');
    if (full) showChunk(full);
  }

  function setMuted(m) {
    state.muted = m;
    ['dhMuteBtn', 'dhMute'].forEach(function (id) {
      var b = $(id);
      if (b) b.textContent = m ? '开启语音' : '静音';
    });
    if (state.mode === 'video') {
      var v = $('dhVideo');
      if (v) v.muted = m;
      return;
    }
    if (m) {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      var stage = $('dhStage');
      if (stage) stage.classList.remove('speaking');
    } else if (state.spot) {
      startNarration(state.spot);
    }
  }

  function planSpot() {
    var s = state.spot;
    if (!s) return;
    var inp = $('input');
    if (inp) {
      inp.value = '把' + s.name + '排进行程，最好在' + (s.bestTime || '光线好的时段') + '前后';
    }
    var gc = $('guideClose');
    if (gc) gc.click();
    if (inp) inp.focus();
  }

  /* ---------------- 问答 ---------------- */
  function openPanel() {
    var panel = $('dhPanel');
    if (!panel) return;
    var stage = $('dhStage');
    if (stage && stage.classList.contains('open')) closeStage(false);
    panel.hidden = false;
    state.panelOpen = true;
    var input = $('dhInput');
    if (input) setTimeout(function () { input.focus(); }, 120);
  }
  function closePanel() {
    var panel = $('dhPanel');
    if (!panel) return;
    panel.hidden = true;
    state.panelOpen = false;
    var sheet = $('guideSheet');
    if (sheet && state.spot && sheet.classList.contains('open')) sheet.classList.remove('dh-behind');
  }
  function addMsg(role, text, opts) {
    var box = $('dhMessages');
    if (!box) return null;
    var node = document.createElement('div');
    node.className = 'dh-msg ' + role + (opts && opts.typing ? ' typing' : '');
    node.textContent = text;
    box.appendChild(node);
    box.scrollTop = box.scrollHeight;
    return node;
  }
  function addCta(label, fn) {
    var box = $('dhMessages');
    if (!box) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dh-cta';
    btn.textContent = label;
    btn.addEventListener('click', fn);
    box.appendChild(btn);
    box.scrollTop = box.scrollHeight;
  }

  function ask(text) {
    text = String(text || '').trim();
    if (!text || state.busy) return;
    openPanel();
    addMsg('user', text);
    var typing = addMsg('bot', '鹊渠正在想…', { typing: true });
    state.busy = true;
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 45000);
    fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, sessionId: state.sessionId }),
      signal: ctrl.signal
    })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        clearTimeout(timer);
        var reply = data.reply || data.answer || data.summary || '我先记下了。你可以再具体一点，比如几个人、几天、想看日出还是古村。';
        if (reply.length > 460) reply = reply.slice(0, 460) + '……';
        if (typing) {
          typing.classList.remove('typing');
          typing.textContent = reply;
        }
        if (data.itinerary && data.itinerary.length) {
          addCta('让鹊渠排成完整行程', function () {
            closePanel();
            closeStage(false);
            if (typeof window.submit === 'function') window.submit(text);
          });
        }
        if (state.playing) stopNarration();
        say(reply.length > 220 ? reply.slice(0, 220) + '……' : reply);
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (typing) {
          typing.classList.remove('typing');
          typing.textContent = err && err.name === 'AbortError'
            ? '这次想得有点久。我先给你一条稳妥建议：点导览图，按“日出点 + 午后线 + 日落点”走。'
            : '网络有点慢。你可以先点导览图上的点位，我在地图里讲给你听。';
        }
      })
      .then(function () { state.busy = false; });
  }

  /* ---------------- 点位卡入口 ---------------- */
  function injectSpotButton(spot) {
    var sheet = $('guideSheet');
    if (!sheet || !sheet.classList.contains('open')) return;
    if (!spot) return;
    if (sheet.querySelector('#dhSpeakSpot')) return;
    var actions = sheet.querySelector('.gs-actions');
    if (!actions) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gs-btn dh-speak';
    btn.id = 'dhSpeakSpot';
    btn.textContent = '听鹊渠讲解';
    btn.addEventListener('click', function () { openStage(spot); });
    actions.insertBefore(btn, actions.firstChild);
  }

  function watchSpotButton() {
    var sheet = $('guideSheet');
    if (!sheet) return;
    var timer = null;
    var schedule = function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (window.__dhCurrentSpot) injectSpotButton(window.__dhCurrentSpot);
      }, 120);
    };
    new MutationObserver(schedule).observe(sheet, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('dh:spot-open', function (e) {
      clearTimeout(timer);
      timer = setTimeout(function () { injectSpotButton(e.detail); }, 80);
    });
  }

  function start() {
    init();
    watchSpotButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
