/* 鹊渠 · AI 数字导游
 * 首屏入口、语音讲解、点位联动、基础问答。
 * 未来接 3D / 视频数字人：把 birdMarkup() 换成 video 或 canvas 即可，
 * 讲解、问答、地图联动的逻辑不变。
 */
(function () {
  'use strict';

  var state = {
    panelOpen: false,
    busy: false,
    muted: false,
    sessionId: 'dh-' + Date.now().toString(36),
    line: '我是鹊渠，紫鹊界的 AI 数字导游。可以问我怎么玩、现在去哪，或者让我讲一个点位。'
  };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  function birdMarkup() {
    var logo = document.querySelector('.topbar .logo');
    if (!logo) return '<span class="dh-fallback">鹊</span>';
    var svg = logo.cloneNode(true);
    svg.removeAttribute('class');
    svg.removeAttribute('aria-label');
    svg.setAttribute('class', 'dh-bird');
    svg.setAttribute('aria-hidden', 'true');
    Array.prototype.forEach.call(svg.querySelectorAll('circle'), function (c) {
      if (c.getAttribute('cy') === '83') c.classList.add('dh-eye');
    });
    Array.prototype.forEach.call(svg.querySelectorAll('path'), function (p) {
      var d = p.getAttribute('d') || '';
      if (d.indexOf('M122 94') === 0) p.classList.add('dh-beak');
      if (d.indexOf('M90 110') === 0 || d.indexOf('M166 110') === 0) p.classList.add('dh-wing');
    });
    return svg.outerHTML;
  }

  function avatar(cls) {
    return '<span class="dh-avatar ' + (cls || '') + '">' + birdMarkup() + '</span>';
  }

  function init() {
    var hero = $('dhHero');
    if (!hero) return;
    var bird = avatar('dh-avatar-hero');
    hero.innerHTML =
      '<div class="dh-hero-main">' +
        bird +
        '<div class="dh-hero-copy">' +
          '<span class="dh-kicker">AI 数字导游 · 鹊渠</span>' +
          '<p class="dh-line" id="dhLine">' + esc(state.line) + '</p>' +
          '<div class="dh-hero-actions">' +
            '<button class="dh-listen" type="button" id="dhListen">让鹊渠讲</button>' +
            '<div class="dh-chips">' +
              '<button type="button" data-dh-q="带老人两天怎么玩">带老人怎么玩</button>' +
              '<button type="button" data-dh-q="现在去哪">现在去哪</button>' +
              '<button type="button" data-dh-action="photo">拍照识景</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.insertAdjacentHTML('beforeend',
      '<button class="dh-fab" id="dhFab" type="button" aria-label="唤起数字导游鹊渠">' +
        '<span class="dh-fab-avatar">' + birdMarkup() + '</span>' +
        '<span class="dh-fab-label">问鹊渠</span>' +
      '</button>' +
      '<section class="dh-panel" id="dhPanel" hidden aria-label="数字导游鹊渠">' +
        '<div class="dh-panel-head">' +
          '<div class="dh-panel-title">' + avatar('dh-avatar-sm') +
            '<div><b>鹊渠</b><small>AI 数字导游 · 在线</small></div>' +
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
          '<button type="button" data-dh-action="photo">拍照识景</button>' +
          '<button type="button" data-dh-action="guide">打开导览图</button>' +
        '</div>' +
        '<form class="dh-form" id="dhForm">' +
          '<input id="dhInput" type="text" autocomplete="off" placeholder="问鹊渠：带老人怎么玩？现在去哪？" aria-label="问鹊渠" />' +
          '<button type="submit">发送</button>' +
        '</form>' +
      '</section>'
    );

    bind();
    observeGuideSheet();
    addMsg('bot', state.line);
  }

  function bind() {
    var listen = $('dhListen');
    if (listen) listen.addEventListener('click', function () { talk(state.line); });

    var fab = $('dhFab');
    if (fab) fab.addEventListener('click', function () { openPanel(); });

    var close = $('dhClose');
    if (close) close.addEventListener('click', closePanel);

    var mute = $('dhMute');
    if (mute) mute.addEventListener('click', function () {
      state.muted = !state.muted;
      mute.textContent = state.muted ? '开启语音' : '静音';
      if (state.muted && window.speechSynthesis) window.speechSynthesis.cancel();
    });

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
      if (q) {
        e.preventDefault();
        openPanel();
        ask(q.getAttribute('data-dh-q'));
        return;
      }
      var a = e.target && e.target.closest ? e.target.closest('[data-dh-action]') : null;
      if (!a) return;
      e.preventDefault();
      var action = a.getAttribute('data-dh-action');
      if (action === 'photo') {
        closePanel();
        var shot = $('shotEntry');
        if (shot) shot.click();
        return;
      }
      if (action === 'guide') {
        closePanel();
        var guide = $('guideEntry');
        if (guide) guide.click();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.panelOpen) closePanel();
    });
  }

  function openPanel() {
    var panel = $('dhPanel');
    if (!panel) return;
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
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    document.querySelectorAll('.dh-avatar.speaking').forEach(function (n) { n.classList.remove('speaking'); });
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

  function talk(text) {
    var line = $('dhLine');
    if (line) line.textContent = text;
    if (state.muted || typeof window.speak !== 'function') return;
    var ut;
    try { ut = window.speak(text); } catch (e) { return; }
    if (!ut) return;
    var avatars = document.querySelectorAll('.dh-avatar');
    avatars.forEach(function (n) { n.classList.add('speaking'); });
    var stop = function () { avatars.forEach(function (n) { n.classList.remove('speaking'); }); };
    ut.onend = stop;
    ut.onerror = stop;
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
        if (reply.length > 420) reply = reply.slice(0, 420) + '……';
        if (typing) {
          typing.classList.remove('typing');
          typing.textContent = reply;
        }
        if (data.itinerary && data.itinerary.length) {
          addCta('让鹊渠排成完整行程', function () {
            closePanel();
            if (typeof window.submit === 'function') window.submit(text);
          });
        }
        if (/现在去哪|导览|地图/.test(text)) {
          addCta('打开导览图', function () {
            var guide = $('guideEntry');
            if (guide) guide.click();
          });
        }
        talk(reply.length > 180 ? reply.slice(0, 180) + '……' : reply);
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (typing) {
          typing.classList.remove('typing');
          typing.textContent = err && err.name === 'AbortError'
            ? '这次想得有点久。我先给你一条稳妥建议：打开导览图，按“日出点 + 午后线 + 日落点”走。'
            : '网络有点慢。你可以先打开导览图，我在地图上等你。';
        }
      })
      .then(function () { state.busy = false; });
  }

  function currentSpotFromSheet(sheet) {
    if (window.__dhCurrentSpot) return window.__dhCurrentSpot;
    var h = sheet.querySelector('h4');
    if (!h) return null;
    var name = h.textContent.trim();
    var list = window.stampSpots || [];
    var hit = list.filter(function (s) { return s.name === name; })[0];
    if (hit) return hit;
    var desc = sheet.querySelector('.gs-desc');
    var meta = sheet.querySelector('.gs-meta');
    var img = sheet.querySelector('.gs-media img');
    return {
      name: name,
      desc: desc ? desc.textContent.trim() : '',
      bestTime: meta ? meta.textContent.replace(/^最佳\s*/, '').trim() : '',
      img: img ? img.getAttribute('src') : ''
    };
  }

  function narrateSpot(spot) {
    if (!spot) return;
    openPanel();
    var text = spot.guide || spot.desc || spot.tip || ('这里是' + spot.name);
    addMsg('bot', '【' + spot.name + '】' + text);
    talk(text);
    addCta('把' + spot.name + '排进行程', function () {
      closePanel();
      var q = '把' + spot.name + '排进行程，最好在' + (spot.bestTime || '光线好的时段') + '前后';
      if (typeof window.submit === 'function') window.submit(q);
      var close = $('guideClose');
      if (close) close.click();
    });
    var marker = document.querySelector('#guideMap .gd-marker[data-id="' + spot.id + '"]');
    if (marker) { try { marker.click(); } catch (e) {} }
  }

  function injectSpotButton(spot) {
    var sheet = $('guideSheet');
    if (!sheet || !sheet.classList.contains('open')) return;
    if (!spot) spot = currentSpotFromSheet(sheet);
    if (!spot || sheet.querySelector('#dhSpeakSpot')) return;
    var actions = sheet.querySelector('.gs-actions');
    if (!actions) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gs-btn dh-speak';
    btn.id = 'dhSpeakSpot';
    btn.textContent = '让鹊渠讲';
    btn.addEventListener('click', function () { narrateSpot(spot); });
    actions.insertBefore(btn, actions.firstChild);
  }

  function observeGuideSheet() {
    var sheet = $('guideSheet');
    if (!sheet) return;
    var timer = null;
    var schedule = function () {
      clearTimeout(timer);
      timer = setTimeout(function () { injectSpotButton(null); }, 120);
    };
    new MutationObserver(schedule).observe(sheet, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('dh:spot-open', function (e) {
      clearTimeout(timer);
      timer = setTimeout(function () { injectSpotButton(e.detail); }, 80);
    });
    schedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
