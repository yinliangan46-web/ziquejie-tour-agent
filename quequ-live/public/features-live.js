/* 鹊渠 v66 · 行程节点瘦身 / 海报长图 / 此刻出片卡 / 梯田护照
   本文件在 app.js 之后加载，复用其全局数据（stampSpots/favs/SHOT_SLOTS 等），只覆写渲染。 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  function E(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove(); return Promise.resolve();
  }
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  var SERIF = '"Noto Serif SC","Songti SC","Source Han Serif SC",STSong,serif';
  var SANS = '-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif';

  /* ================= 电子集章册 ================= */
  var STAMP_META = {
    yajizhai:      { glyph: '髻', line: '云海在脚下翻涌' },
    laomadang:     { glyph: '凼', line: '第一缕光落进山坳' },
    yaorenchong:   { glyph: '瑶', line: '瑶寨旧事藏在田垄' },
    baguachong:    { glyph: '卦', line: '八卦田里绕一圈' },
    yueyashan:     { glyph: '月', line: '月牙弯进梯田里' },
    jiulongpo:     { glyph: '龙', line: '龙鳞一直铺到天边' },
    zhenglong:     { glyph: '古', line: '青瓦炊烟慢时光' },
    qinren:        { glyph: '道', line: '石板路踩过千年' },
    changshi:      { glyph: '石', line: '自流渠水养万丘' },
    meishanlonggong:{ glyph: '宫', line: '地下河里听滴水' },
    daxiongshan:   { glyph: '熊', line: '森林把暑气挡在山外' },
    youxi:         { glyph: '溪', line: '峡谷里漂一段清凉' }
  };
  var DATE_KEY = 'quequ_stamp_dates';
  var HIDDEN_ID = 'changshi';
  var HIDDEN_AT = 6;
  var stampFilter = 'all';
  var stampSheet = null;

  function getDates() { try { return JSON.parse(localStorage.getItem(DATE_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function setDate(id, d) { var m = getDates(); m[id] = d || todayStr(); try { localStorage.setItem(DATE_KEY, JSON.stringify(m)); } catch (e) {} }
  function gotSpots() { return (stampSpots || []).filter(function (s) { return favs.has(s.id); }); }
  function isHidden(s) { return s.id === HIDDEN_ID && !favs.has(s.id) && gotSpots().length < HIDDEN_AT; }

  function renderStamps() {
    var grid = $('stampGrid');
    var list = stampSpots || [];
    if (!grid || !list.length) return;
    var dates = getDates();
    var got = gotSpots().length;
    var total = list.length;
    var hc = $('stampHeroCount'); if (hc) hc.textContent = got;
    var sc = $('stampCount'); if (sc) sc.textContent = got + '/' + total;
    var bf = $('stampBarFill'); if (bf) bf.style.width = Math.round(got / total * 100) + '%';
    var un = $('stampUnlock');
    if (un) {
      un.textContent = got === total ? '渠长章已解锁 · 整片梯田都留下了你的脚印' : ('还差 ' + (total - got) + ' 枚 · 集齐解锁「渠长章」');
      un.classList.toggle('done', got === total);
    }
    var cover = document.querySelector('.passport-cover');
    if (cover) cover.classList.toggle('all-done', got === total);
    // 老收藏补记日期
    list.forEach(function (s) {
      if (favs.has(s.id) && !dates[s.id]) { setDate(s.id); dates = getDates(); }
    });

    var shown = list.filter(function (s) {
      if (stampFilter === 'got') return favs.has(s.id);
      if (stampFilter === 'poi') return s.kind !== 'surround';
      if (stampFilter === 'surround') return s.kind === 'surround';
      return true;
    });
    grid.innerHTML = '';
    if (!shown.length) {
      grid.innerHTML = '<p class="passport-empty">这一栏还空着，先去梯田里走走吧。</p>';
      return;
    }
    shown.forEach(function (s) {
      var idx = list.indexOf(s) + 1;
      var on = favs.has(s.id);
      var hidden = isHidden(s);
      var meta = STAMP_META[s.id] || { glyph: '印', line: '到过，才算数' };
      var b = document.createElement('button');
      b.className = 'passport-stamp ' + (on ? 'on' : hidden ? 'locked' : 'off');
      b.dataset.id = s.id;
      b.innerHTML =
        '<span class="ps-top"><span>NO.' + pad(idx) + '</span><span class="ps-state">' +
          (on ? '已盖章' : hidden ? '待解锁' : '未到访') + '</span></span>' +
        '<span class="ps-seal"><span class="ps-glyph">' + (hidden ? '?' : meta.glyph) + '</span>' +
          (on ? '<span class="ps-date">' + E(dates[s.id] || '') + '</span>' : '') + '</span>' +
        '<span class="ps-name">' + E(hidden ? '未解锁点位' : s.name.replace('观景台', '')) + '</span>' +
        '<span class="ps-line">' + E(hidden ? '集满 ' + HIDDEN_AT + ' 枚后显现' : meta.line) + '</span>';
      b.addEventListener('click', function () {
        if (on) { openDetail(s.kind === 'surround' ? 'surround' : 'poi', s); return; }
        if (hidden) { toast('再集 ' + (HIDDEN_AT - got) + ' 枚，这枚隐藏印章才会显现'); return; }
        openStampSheet(s);
      });
      grid.appendChild(b);
    });
  }
  window.renderStamps = renderStamps;
  window.refreshStamps = function () { var m = $('stampModal'); if (m && m.classList.contains('open')) renderStamps(); };

  function stampSpot(id, via) {
    favs.add(id); saveFavs(); setDate(id);
    closeStampSheet();
    renderStamps();
    var s = (stampSpots || []).filter(function (x) { return x.id === id; })[0];
    var label = via === 'gps' ? '定位成功，已盖章' : via === 'photo' ? '照片已存档，盖章完成' : '体验盖章完成';
    toast(label + (s ? ' · ' + s.name : ''));
    var tile = document.querySelector('.passport-stamp[data-id="' + id + '"]');
    if (tile) { tile.classList.add('just-stamped'); setTimeout(function () { tile.classList.remove('just-stamped'); }, 700); }
  }

  function closeStampSheet() {
    if (stampSheet) { stampSheet.remove(); stampSheet = null; }
  }

  function openStampSheet(s) {
    closeStampSheet();
    var meta = STAMP_META[s.id] || { glyph: '印', line: '到过，才算数' };
    var mask = document.createElement('div');
    mask.className = 'stamp-sheet-mask';
    mask.innerHTML =
      '<div class="stamp-sheet">' +
        '<div class="ss-head"><span class="ss-seal">' + meta.glyph + '</span><div><b>' + E(s.name) + '</b><span>' + E(meta.line) + ' · ' + E(s.bestTime || '') + '</span></div></div>' +
        '<div class="ss-methods">' +
          '<button class="ss-method" data-m="gps"><b>定位盖章</b><span>站在点位 1.2 km 内</span></button>' +
          '<button class="ss-method" data-m="photo"><b>照片盖章</b><span>上传一张现场照片</span></button>' +
          '<button class="ss-method" data-m="demo"><b>体验盖章</b><span>先看看集章册的样子</span></button>' +
        '</div>' +
        '<button class="ss-cancel">取消</button>' +
      '</div>';
    document.body.appendChild(mask);
    stampSheet = mask;
    mask.addEventListener('click', function (e) { if (e.target === mask) closeStampSheet(); });
    mask.querySelector('.ss-cancel').addEventListener('click', closeStampSheet);
    mask.querySelectorAll('.ss-method').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.dataset.m;
        if (m === 'demo') { stampSpot(s.id, 'demo'); return; }
        if (m === 'photo') { pickPhoto(s.id); return; }
        gpsStamp(s);
      });
    });
  }

  function pickPhoto(id) {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment');
    inp.addEventListener('change', function () { if (inp.files && inp.files.length) stampSpot(id, 'photo'); });
    inp.click();
  }

  function distanceM(a, b) {
    var R = 6371000, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  function gpsStamp(s) {
    if (!navigator.geolocation) { toast('当前浏览器不支持定位，改用照片盖章吧'); return; }
    toast('正在定位…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      var d = distanceM(me, s);
      if (d <= 1200) { stampSpot(s.id, 'gps'); return; }
      toast('离 ' + s.name + ' 还有 ' + (d / 1000).toFixed(1) + ' km，到了再盖');
    }, function () { toast('定位失败，可以上传照片或体验盖章'); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  }

  function locateNearby() {
    var list = stampSpots || [];
    if (!navigator.geolocation) { toast('当前浏览器不支持定位'); return; }
    toast('正在找附近的点位…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      var sorted = list.map(function (s) { return { s: s, d: distanceM(me, s) }; }).sort(function (a, b) { return a.d - b.d; });
      var near = sorted[0];
      if (near && near.d <= 1200) { stampSpot(near.s.id, 'gps'); return; }
      if (near) toast('最近的是 ' + near.s.name + '，还有 ' + (near.d / 1000).toFixed(1) + ' km');
    }, function () { toast('定位失败，请检查浏览器权限'); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  }

  function shareStamps() {
    var got = gotSpots();
    var total = (stampSpots || []).length || 12;
    var list = got.length ? got.map(function (s) { var m = STAMP_META[s.id] || {}; return s.name + '「' + (m.glyph || '印') + '」'; }).join('、') : '（还没盖章，先去梯田里走走）';
    copy('紫鹊界梯田 · 我的集章册 ' + got.length + '/' + total + '\n' + list).then(function () {
      toast('打卡清单已复制');
    });
  }

  function savePassport() {
    var list = stampSpots || [];
    if (!list.length) { toast('点位数据还没加载好'); return; }
    var W = 1080, H = 1620;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H);
    // 抬头
    var headH = 330;
    var grad = g.createLinearGradient(0, 0, W, headH);
    grad.addColorStop(0, '#16382b'); grad.addColorStop(1, '#2c5342');
    g.fillStyle = grad; g.fillRect(0, 0, W, headH);
    g.save(); g.beginPath(); g.rect(0, 0, W, headH); g.clip();
    g.strokeStyle = 'rgba(247,244,236,.07)'; g.lineWidth = 2;
    for (var i = 0; i < 13; i++) {
      g.beginPath(); g.ellipse(W * 0.86, headH * 0.8, 90 + i * 48, 52 + i * 26, -0.3, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
    g.fillStyle = 'rgba(247,244,236,.6)'; g.font = '500 22px ' + MONO;
    g.fillText('ZIQUEJIE · TERRACE PASSPORT', 72, 76);
    g.fillStyle = '#f7f4ec'; g.font = '700 66px ' + SERIF;
    g.fillText('梯田护照', 72, 176);
    g.fillStyle = '#b08a45'; g.fillRect(72, 204, 58, 4);
    g.fillStyle = 'rgba(247,244,236,.86)'; g.font = '400 28px ' + SANS;
    var got = gotSpots().length;
    g.fillText('已集 ' + got + ' / ' + list.length + ' 枚 · ' + todayStr(), 72, 260);
    // 网格 3×4
    var dates = getDates();
    var cols = 3, rows = Math.ceil(list.length / cols);
    var padX = 64, gapX = 26, top = 390;
    var cellW = (W - padX * 2 - gapX * (cols - 1)) / cols;
    var cellH = 250;
    list.forEach(function (s, i) {
      var col = i % cols, row = Math.floor(i / cols);
      var x = padX + col * (cellW + gapX), y = top + row * (cellH + 22);
      var on = favs.has(s.id);
      var meta = STAMP_META[s.id] || { glyph: '印', line: '' };
      g.strokeStyle = on ? '#9c3b2c' : '#ded8c8';
      g.lineWidth = on ? 3 : 2;
      if (!on) g.setLineDash([8, 9]);
      g.beginPath(); g.arc(x + cellW / 2, y + 96, 76, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      g.textAlign = 'center';
      if (on) {
        g.fillStyle = 'rgba(156,59,44,.06)';
        g.beginPath(); g.arc(x + cellW / 2, y + 96, 74, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#9c3b2c'; g.font = '700 58px ' + SERIF;
        g.fillText(meta.glyph, x + cellW / 2, y + 118);
        g.font = '500 16px ' + MONO; g.fillStyle = '#9c3b2c';
        g.fillText(dates[s.id] || '', x + cellW / 2, y + 148);
      } else {
        g.fillStyle = '#c9c2ad'; g.font = '700 46px ' + SERIF;
        g.fillText('?', x + cellW / 2, y + 114);
      }
      g.fillStyle = '#1d2a24'; g.font = '700 26px ' + SANS;
      g.fillText(clip(s.name.replace('观景台', ''), 8), x + cellW / 2, y + 210);
      g.fillStyle = '#6a756d'; g.font = '400 18px ' + SANS;
      g.fillText(on ? (meta.line || '') : '未到访', x + cellW / 2, y + 240);
    });
    g.textAlign = 'left';
    g.fillStyle = '#b08a45'; g.fillRect(64, H - 118, W - 128, 1);
    g.fillStyle = '#6a756d'; g.font = '400 22px ' + SANS;
    g.fillText('走过一丘一丘，才算真正到过紫鹊界。', 64, H - 70);
    seal(g, W - 168, H - 132, 74, '#9c3b2c', '鹊');
    exportCanvas(c, 'ziquejie-passport.png', '集章长图');
  }

  /* ================= 此刻出片卡 ================= */
  var SUN = {
    1: [7.5, 18.08], 2: [7.25, 18.42], 3: [6.83, 18.67], 4: [6.33, 18.92],
    5: [5.92, 19.17], 6: [5.75, 19.33], 7: [5.83, 19.33], 8: [6.08, 19.08],
    9: [6.33, 18.67], 10: [6.67, 18.25], 11: [7.0, 17.92], 12: [7.25, 17.83]
  };
  var CAM = {
    morning:   { lens: '24–70mm', ap: 'f/8',   sh: '1/125s', iso: 'ISO 100', ev: '-0.3EV' },
    forenoon:  { lens: '70–200mm', ap: 'f/8',  sh: '1/250s', iso: 'ISO 100', ev: '0EV' },
    afternoon: { lens: '24–70mm', ap: 'f/11',  sh: '1/200s', iso: 'ISO 100', ev: '-0.3EV' },
    sunset:    { lens: '70–200mm', ap: 'f/8',  sh: '1/160s', iso: 'ISO 200', ev: '-0.7EV' },
    night:     { lens: '16–35mm', ap: 'f/2.8', sh: '8s',     iso: 'ISO 1600', ev: '0EV' }
  };
  var SLOT_LABEL = { auto: '此刻', morning: '清晨', forenoon: '上午', afternoon: '下午', sunset: '日落', night: '夜拍' };
  var shotIndex = 0;

  function sunMin(now) {
    var t = SUN[now.getMonth() + 1] || SUN[12];
    return { rise: t[0] * 60, set: t[1] * 60 };
  }
  function goldenInfo(now) {
    var s = sunMin(now), m = now.getHours() * 60 + now.getMinutes();
    var wins = [
      { name: '日出黄金光', a: s.rise - 30, b: s.rise + 60 },
      { name: '日落黄金光', a: s.set - 60, b: s.set + 30 }
    ];
    for (var i = 0; i < wins.length; i++) {
      if (m >= wins[i].a && m <= wins[i].b) {
        var left = Math.round(wins[i].b - m);
        return { active: true, name: wins[i].name, left: left };
      }
    }
    var next = null;
    wins.forEach(function (w) { if (w.a > m && (!next || w.a < next.a)) next = w; });
    if (!next) next = wins[0];
    return { active: false, name: next.name, mins: Math.round(next.a - m) };
  }
  function lightPhase(now) {
    var s = sunMin(now), m = now.getHours() * 60 + now.getMinutes();
    if (m < s.rise - 30) return '蓝调前夜';
    if (m <= s.rise + 60) return '日出黄金光';
    if (m < 10 * 60) return '上午侧光';
    if (m < 15 * 60) return '正午硬光';
    if (m < s.set - 60) return '午后暖光';
    if (m <= s.set + 30) return '日落黄金光';
    if (m <= s.set + 90) return '蓝调时刻';
    return '夜色梯田';
  }
  function slotOfHour(h) { if (h >= 5 && h < 8) return 'morning'; if (h >= 8 && h < 11) return 'forenoon'; if (h >= 11 && h < 16) return 'afternoon'; if (h >= 16 && h < 19) return 'sunset'; return 'night'; }
  function seasonOf(month) { if (month >= 3 && month <= 5) return 'spring'; if (month >= 6 && month <= 8) return 'summer'; if (month >= 9 && month <= 11) return 'autumn'; return 'winter'; }
  var SEASON_TEXT = {
    spring: { name: '春·灌水', colors: ['#8fae7e', '#cfe0c2', '#f3eddc'], outfit: '浅苔绿、米白最融进秧田；早晚加一件薄风衣。' },
    summer: { name: '夏·绿浪', colors: ['#4e8c63', '#a7c9a9', '#eef3ea'], outfit: '雾白、浅竹青降温又显干净；避开大面积荧光色。' },
    autumn: { name: '秋·金梯', colors: ['#c99a3f', '#e8c98a', '#f7ecd4'], outfit: '燕麦色、砖红与金色稻浪同调；带一件针织外套。' },
    winter: { name: '冬·水镜', colors: ['#8d9a95', '#c9d2ce', '#f2efe6'], outfit: '炭灰、雾蓝压得住冷调；山风大，防风外层比厚毛衣更实用。' }
  };
  var CROWD = {
    morning: '人流 高 · 三脚架位要早占',
    forenoon: '人流 中 · 观景台还算宽松',
    afternoon: '人流 低 · 光线偏硬，适合拍细节',
    sunset: '人流 中高 · 提前 40 分钟到',
    night: '人流 低 · 带头灯，别走湿滑田埂'
  };

  function shotCandidates(slot, wk) {
    var over = SHOT_WEATHER_SPOTS && SHOT_WEATHER_SPOTS[wk];
    var ids = (over && over.length ? over : (SHOT_SLOTS[slot] ? SHOT_SLOTS[slot].ids : [])) || [];
    var byId = {};
    (stampSpots || []).forEach(function (s) { byId[s.id] = s; });
    return ids.map(function (id) { return byId[id]; }).filter(Boolean);
  }

  function renderShot() {
    var now = new Date();
    var slotKey = shotSlotPref === 'auto' ? slotOfHour(now.getHours()) : shotSlotPref;
    var wk = (weatherKind && weatherKind(liveWeather ? liveWeather.code : null)) || 'unknown';
    var list = shotCandidates(slotKey, wk);
    if (!list.length) return;
    shotIndex = shotIndex % list.length;
    var s = list[shotIndex];
    var sea = SEASON_TEXT[seasonOf(now.getMonth() + 1)];
    var light = lightPhase(now);
    var gold = goldenInfo(now);
    var cam = CAM[slotKey] || CAM.afternoon;
    var cam2 = { lens: cam.lens, ap: cam.ap, sh: cam.sh, iso: cam.iso, ev: cam.ev };
    if (wk === 'fog') { cam2.ev = '+0.7EV'; }
    if (wk === 'rain') { cam2.sh = '1/320s'; cam2.iso = 'ISO 400'; }

    var clock = $('shotClock'); if (clock) clock.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes());
    var nameEl = $('shotSpotName'); if (nameEl) nameEl.textContent = s.name;
    var meta = $('shotMeta');
    if (meta) {
      meta.innerHTML = '<span class="shot-chip">' + E(light) + '</span><span class="shot-chip">' + E(sea.name) + '</span>' +
        (liveWeather ? '<span class="shot-chip weather">' + E(liveWeather.icon || '') + ' ' + E(liveWeather.text || '') + '</span>' : '');
    }
    var cd = $('shotCountdown');
    if (cd) {
      cd.textContent = gold.active
        ? gold.name + '进行中 · 还剩 ' + gold.left + ' 分钟'
        : '距 ' + gold.name + ' ' + Math.floor(gold.mins / 60) + ' 小时 ' + (gold.mins % 60) + ' 分';
    }
    var gps = $('shotGps'); if (gps) gps.textContent = '定位后可估算车程';

    var params = $('shotParams');
    if (params) {
      params.innerHTML = [
        ['焦段', cam2.lens], ['光圈', cam2.ap], ['快门', cam2.sh], ['ISO', cam2.iso.replace('ISO ', '')], ['曝光', cam2.ev]
      ].map(function (x) { return '<div class="sp-cell"><span>' + x[0] + '</span><b>' + E(x[1]) + '</b></div>'; }).join('');
    }
    var pal = $('shotPalette');
    if (pal) pal.innerHTML = sea.colors.map(function (c) { return '<span class="swatch" style="background:' + c + '"></span>'; }).join('');
    var outfit = $('shotOutfitText');
    if (outfit) outfit.textContent = sea.outfit + (wk === 'rain' ? ' 雨天加一件防水外层。' : '');
    var facts = $('shotFacts');
    if (facts) {
      facts.innerHTML = '<span class="shot-fact">最佳 ' + E(s.bestTime || '') + '</span><span class="shot-fact">' + E(CROWD[slotKey] || '') + '</span>';
    }
    var bar = $('shotSlotBar');
    if (bar) {
      bar.innerHTML = Object.keys(SLOT_LABEL).map(function (k) {
        return '<button class="shot-slot-btn ' + (shotSlotPref === k ? 'active' : '') + '" data-slot="' + k + '">' + SLOT_LABEL[k] + '</button>';
      }).join('');
      bar.querySelectorAll('.shot-slot-btn').forEach(function (b) {
        b.addEventListener('click', function () { shotSlotPref = b.dataset.slot; shotIndex = 0; renderShot(); });
      });
    }
    shotCurrent = s;
  }

  var shotCurrent = null;
  window.renderShot = renderShot;

  function locateShot() {
    if (!shotCurrent) return;
    if (!navigator.geolocation) { toast('当前浏览器不支持定位'); return; }
    var s = shotCurrent;
    var gps = $('shotGps'); if (gps) gps.textContent = '定位中…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      var d = distanceM({ lat: pos.coords.latitude, lng: pos.coords.longitude }, s);
      var km = d / 1000;
      var mins = Math.max(5, Math.round(km / 25 * 60 + 8));
      if (gps) gps.textContent = '距 ' + s.name + ' ' + km.toFixed(1) + ' km · 山路约 ' + mins + ' 分钟';
    }, function () { if (gps) gps.textContent = '定位失败，请检查浏览器权限'; }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  }

  /* ================= 海报长图（Canvas） ================= */
  function seal(g, x, y, size, color, text) {
    g.save();
    g.translate(x + size / 2, y + size / 2);
    g.rotate(-0.05);
    g.strokeStyle = color; g.lineWidth = 4;
    g.strokeRect(-size / 2, -size / 2, size, size);
    g.lineWidth = 1.5;
    g.strokeRect(-size / 2 + 6, -size / 2 + 6, size - 12, size - 12);
    g.fillStyle = color; g.font = '700 ' + Math.round(size * 0.56) + 'px ' + SERIF;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 0, 2);
    g.restore();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  }
  function fitText(g, text, maxW) {
    text = String(text || '').replace(/\s+/g, ' ').trim();
    if (g.measureText(text).width <= maxW) return text;
    var lo = 0, hi = text.length;
    while (lo < hi) {
      var mid = Math.ceil((lo + hi) / 2);
      if (g.measureText(text.slice(0, mid) + '…').width <= maxW) lo = mid; else hi = mid - 1;
    }
    return text.slice(0, lo) + '…';
  }
  function wrapLines(g, text, maxW, maxLines) {
    text = String(text || '');
    var out = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var test = cur + text[i];
      if (g.measureText(test).width > maxW && cur) {
        out.push(cur);
        cur = text[i];
        if (out.length === maxLines - 1) { cur = text.slice(i); break; }
      } else cur = test;
    }
    if (cur) out.push(cur);
    if (out.length > maxLines) out = out.slice(0, maxLines);
    if (out.length === maxLines) out[maxLines - 1] = fitText(g, out[maxLines - 1], maxW);
    return out;
  }
  function drawRound(g, x, y, w, h, r) {    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function buildPoster(R, kind) {
    var W = 1080, H = kind === 'long' ? 1920 : 1440;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H);
    var headH = kind === 'long' ? 470 : 410;
    var grad = g.createLinearGradient(0, 0, W, headH);
    grad.addColorStop(0, '#16382b'); grad.addColorStop(1, '#2c5342');
    g.fillStyle = grad; g.fillRect(0, 0, W, headH);
    g.save(); g.beginPath(); g.rect(0, 0, W, headH); g.clip();
    g.strokeStyle = 'rgba(247,244,236,.06)'; g.lineWidth = 2;
    for (var i = 0; i < 15; i++) {
      g.beginPath(); g.ellipse(W * 0.86, headH * 0.78, 110 + i * 46, 60 + i * 24, -0.28, 0, Math.PI * 2); g.stroke();
    }
    g.restore();

    g.fillStyle = 'rgba(247,244,236,.58)'; g.font = '500 22px ' + MONO;
    g.fillText('ZIQUEJIE TERRACE · PRIVATE ITINERARY', 72, 82);
    var days = (R.itinerary || []).filter(function (d) { return d && (d.morning || d.afternoon || d.evening); });
    var pois = R.pois || [];
    var title = R.title || '紫鹊界梯田行程';
    var fs = kind === 'long' ? 82 : 74;
    g.font = '700 ' + fs + 'px ' + SERIF;
    while (g.measureText(title).width > W - 300 && fs > 44) { fs -= 4; g.font = '700 ' + fs + 'px ' + SERIF; }
    g.fillStyle = '#f7f4ec';
    g.fillText(fitText(g, title, W - 300), 72, 190);
    g.fillStyle = '#b08a45'; g.fillRect(72, 222, 64, 4);
    g.fillStyle = 'rgba(247,244,236,.82)'; g.font = '400 30px ' + SANS;
    g.fillText(days.length + ' 天 ' + Math.max(0, days.length - 1) + ' 晚 · ' + pois.length + ' 个点位 · ' + todayStr(), 72, 284);
    g.fillStyle = 'rgba(247,244,236,.62)'; g.font = '400 25px ' + SANS;
    g.fillText(fitText(g, R.summary || '清晨看云海，傍晚拍梯田曲线，顺路把古村与山味串起来。', W - 340), 72, 330);
    seal(g, W - 178, 78, 96, 'rgba(247,244,236,.75)', '渠');

    var bodyTop = headH + 54;
    var footH = kind === 'long' ? 172 : 150;
    var maxDays = kind === 'long' ? 5 : 3;
    var shown = Math.min(days.length, maxDays);
    var gap = 16;
    var reserve = kind === 'long' ? 190 : 130;
    var bh = Math.min(kind === 'long' ? 400 : 300,
      (H - footH - bodyTop - reserve - gap * Math.max(0, shown - 1)) / Math.max(1, shown));
    days.slice(0, shown).forEach(function (d, i) {
      var y = bodyTop + i * (bh + gap);
      g.fillStyle = '#b08a45';
      g.beginPath(); g.arc(90, y + 22, 19, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fdfcf8'; g.font = '700 21px ' + MONO; g.textAlign = 'center';
      g.fillText(String(i + 1), 90, y + 29); g.textAlign = 'left';
      g.fillStyle = '#16382b'; g.font = '700 33px ' + SERIF;
      g.fillText(fitText(g, d.day || ('第 ' + (i + 1) + ' 天'), W - 200), 128, y + 33);
      var rows = [['上午', d.morning], ['下午', d.afternoon], ['傍晚', d.evening]].filter(function (r) { return r[1] && String(r[1]).trim(); });
      g.font = '400 26px ' + SANS;
      rows.forEach(function (r, j) {
        var yy = y + 80 + j * 40;
        g.fillStyle = '#b08a45'; g.font = '600 21px ' + SANS;
        g.fillText(r[0], 128, yy);
        g.fillStyle = '#3f4f47'; g.font = '400 25px ' + SANS;
        g.fillText(fitText(g, r[1], W - 330), 198, yy);
      });
      if (kind === 'long') {
        var facts = [];
        if (d.lodging) facts.push('住 ' + clip(d.lodging, 14));
        if (d.food) facts.push('食 ' + clip(d.food, 24));
        if (facts.length) {
          g.fillStyle = '#7a857d'; g.font = '400 21px ' + SANS;
          g.fillText(fitText(g, facts.join('    ·    '), W - 330), 128, y + 84 + rows.length * 40);
        }
      }
      if (i < shown - 1) {
        g.strokeStyle = '#e2dbca'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(72, y + bh + gap / 2); g.lineTo(W - 72, y + bh + gap / 2); g.stroke();
      }
    });
    var afterY = bodyTop + shown * (bh + gap);
    if (days.length > shown) {
      g.fillStyle = '#8a6d3b'; g.font = '400 24px ' + SANS;
      g.fillText('余下 ' + (days.length - shown) + ' 天见完整行程', 128, afterY + 14);
      afterY += 44;
    }
    // 数据条：把留白变成有效信息
    var remain = H - footH - 30 - afterY;
    if (remain > 120) {
      var cardY = afterY + 8, cardH = 104;
      g.fillStyle = '#f0ebde'; drawRound(g, 72, cardY, W - 144, cardH, 14); g.fill();
      var stats = [['在途', days.length + ' 天'], ['点位', pois.length + ' 处'], ['最佳光', '日出 · 日落']];
      stats.forEach(function (st, k) {
        var cx = 72 + (W - 144) / 6 + k * (W - 144) / 3;
        g.textAlign = 'center';
        g.fillStyle = '#16382b'; g.font = '700 38px ' + SERIF;
        g.fillText(st[1], cx, cardY + 52);
        g.fillStyle = '#8a7a58'; g.font = '400 19px ' + SANS;
        g.fillText(st[0], cx, cardY + 82);
        g.textAlign = 'left';
      });
      afterY = cardY + cardH + 30;
    }
    // 沿途点位
    if (afterY < H - footH - 76 && pois.length) {
      g.fillStyle = '#b08a45'; g.font = '600 20px ' + MONO;
      g.fillText('ALONG THE WAY', 72, afterY);
      g.fillStyle = '#4b5a52'; g.font = '400 22px ' + SANS;
      var routeText = pois.map(function (p) { return String(p.name || '').replace('观景台', ''); }).join(' · ');
      var lines = wrapLines(g, routeText, W - 200, 2);
      lines.forEach(function (ln, k) { g.fillText(ln, 72, afterY + 34 + k * 30); });
    }

    g.strokeStyle = '#ded8c8'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(72, H - footH + 12); g.lineTo(W - 72, H - footH + 12); g.stroke();
    seal(g, 72, H - footH + 48, 72, '#9c3b2c', '鹊');
    g.fillStyle = '#4b5a52'; g.font = '400 23px ' + SANS;
    g.fillText('由鹊渠编排 · 清晨云海 · 傍晚梯田曲线', 168, H - footH + 82);
    g.fillStyle = '#8b948d'; g.font = '400 20px ' + SANS;
    g.fillText('点位与票价以景区当日公示为准 · ' + todayStr(), 168, H - footH + 116);
    return c;
  }

  function exportCanvas(canvas, filename, label) {
    canvas.toBlob(function (blob) {
      if (!blob) { toast('图片生成失败'); return; }
      var isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      var file = new File([blob], filename, { type: 'image/png' });
      if (isMobile && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: '紫鹊界梯田 · 鹊渠' }).catch(function () { showPreview(canvas, label); });
        return;
      }
      if (!isMobile) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a'); a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('已保存' + (label || '图片'));
      } else {
        showPreview(canvas, label);
      }
    }, 'image/png');
  }

  function showPreview(canvas, label) {
    var img = $('imgPreviewImg'), title = $('imgPreviewTitle'), modal = $('imgPreviewModal');
    if (!img || !modal) return;
    img.src = canvas.toDataURL('image/png');
    if (title) title.textContent = (label || '长图') + '预览';
    modal.classList.add('open');
    toast('长按图片即可保存到相册');
  }

  function copyPosterText(R) {
    var lines = [R.title || '紫鹊界梯田行程', R.summary || ''];
    (R.itinerary || []).forEach(function (d) {
      lines.push('');
      lines.push(d.day || '');
      if (d.morning) lines.push('上午：' + d.morning);
      if (d.noon) lines.push('午餐：' + d.noon);
      if (d.afternoon) lines.push('下午：' + d.afternoon);
      if (d.evening) lines.push('傍晚：' + d.evening);
      if (d.lodging) lines.push('住宿：' + d.lodging);
      if (d.food) lines.push('餐饮：' + d.food);
    });
    copy(lines.join('\n')).then(function () { toast('行程文案已复制'); });
  }

  function renderPoster(R) {
    var card = sectionCard('🖼️', TT('poster'), '');
    var shell = document.createElement('div');
    shell.className = 'canvas-poster';
    shell.innerHTML =
      '<div class="cp-frame"><img class="cp-preview" id="posterPreview" alt="行程长图"><span class="cp-hint">点击图片 · 长按可保存</span></div>' +
      '<div class="cp-actions">' +
        '<button class="cp-btn primary" id="cpLong">保存长图 1080×1920</button>' +
        '<button class="cp-btn" id="cpSquare">保存方图 1080×1440</button>' +
        '<button class="cp-btn" id="cpCopy">复制文案</button>' +
      '</div>' +
      '<p class="cp-note">长图为 Canvas 直出，不依赖截图，手机可直接保存到相册。</p>';
    card.appendChild(shell);
    var preview = shell.querySelector('#posterPreview');
    var longCanvas = buildPoster(R, 'long');
    preview.src = longCanvas.toDataURL('image/png');
    preview.addEventListener('click', function () { showPreview(longCanvas, '行程长图'); });
    shell.querySelector('#cpLong').addEventListener('click', function () { exportCanvas(buildPoster(R, 'long'), 'ziquejie-itinerary.png', '行程长图'); });
    shell.querySelector('#cpSquare').addEventListener('click', function () { exportCanvas(buildPoster(R, 'square'), 'ziquejie-itinerary-square.png', '方图'); });
    shell.querySelector('#cpCopy').addEventListener('click', function () { copyPosterText(R); });
    return card;
  }
  window.renderPoster = renderPoster;

  /* ================= 事件绑定 ================= */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var sf = $('stampFilter');
    if (sf) sf.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      stampFilter = b.dataset.filter;
      sf.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderStamps();
    });
    var oldShare = $('stampShare');
    if (oldShare) {
      var n = oldShare.cloneNode(true); oldShare.replaceWith(n);
      n.addEventListener('click', shareStamps);
    }
    var nearby = $('stampNearby'); if (nearby) nearby.addEventListener('click', locateNearby);
    var saveP = $('stampSaveImg'); if (saveP) saveP.addEventListener('click', savePassport);
    var stampEntry = $('stampEntry');
    if (stampEntry) stampEntry.addEventListener('click', function () { setTimeout(renderStamps, 40); });

    var swap = $('shotSwap'); if (swap) swap.addEventListener('click', function () { shotIndex++; renderShot(); });
    var loc = $('shotLocate'); if (loc) loc.addEventListener('click', locateShot);
    var copyBtn = $('shotCopy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      if (!shotCurrent) return;
      var s = shotCurrent, now = new Date();
      var slotKey = shotSlotPref === 'auto' ? slotOfHour(now.getHours()) : shotSlotPref;
      var cam = CAM[slotKey] || CAM.afternoon;
      var text = '紫鹊界 · 此刻出片\n机位：' + s.name + '\n时段：' + (SLOT_LABEL[slotKey] || '') + ' · ' + lightPhase(now) + '\n参数：' + cam.lens + ' ' + cam.ap + ' ' + cam.sh + ' ' + cam.iso + ' ' + cam.ev + '\n最佳：' + (s.bestTime || '');
      copy(text).then(function () { toast('机位参数已复制'); });
    });
    var detailBtn = $('shotDetail');
    if (detailBtn) detailBtn.addEventListener('click', function () {
      if (!shotCurrent) return;
      closeShot();
      openDetail(shotCurrent.kind === 'surround' ? 'surround' : 'poi', shotCurrent);
    });
    var planBtn = $('shotPlan');
    if (planBtn) planBtn.addEventListener('click', function () {
      if (!shotCurrent) return;
      closeShot();
      var inp = $('input');
      if (inp) { inp.value = '把' + shotCurrent.name + '排进行程，最好在' + (shotCurrent.bestTime || '光线好的时段') + '前后'; inp.focus(); }
      toast('已放进输入框，点发送让鹊渠重排');
    });
    var shotEntry = $('shotEntry');
    if (shotEntry) shotEntry.addEventListener('click', function () { setTimeout(renderShot, 40); });
    setInterval(function () { var m = $('shotModal'); if (m && m.classList.contains('open')) renderShot(); }, 45000);
  });
})();
