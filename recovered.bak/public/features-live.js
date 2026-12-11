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
  var KIND_BY_ID = {
    yajizhai: 'sunrise', laomadang: 'sunrise', changshi: 'sunrise',
    yueyashan: 'sunset', baguachong: 'sunset', jiulongpo: 'sunset',
    zhenglong: 'village', qinren: 'village', yaorenchong: 'village',
    meishanlonggong: 'surround', daxiongshan: 'surround', youxi: 'surround'
  };
  function kindOf(s) { if (s && KIND_BY_ID[s.id]) return KIND_BY_ID[s.id]; if (s && s.kind === 'surround') return 'surround'; return 'village'; }

  // 集章称号：让进度不只是数字，而是一段“从田埂走到渠首”的身份
  var RANKS = [
    { min: 0,  glyph: '苗', name: '初入田垄', next: '集 3 枚升「田埂行者」' },
    { min: 3,  glyph: '行', name: '田埂行者', next: '集 7 枚升「云上常客」' },
    { min: 7,  glyph: '云', name: '云上常客', next: '集 11 枚升「守渠人」' },
    { min: 11, glyph: '渠', name: '守渠人', next: '集满 12 枚解锁「渠长章」' },
    { min: 12, glyph: '长', name: '渠长 · 全章', next: '整片梯田都留下了你的脚印' }
  ];
  function rankOf(got) {
    var r = RANKS[0];
    RANKS.forEach(function (t) { if (got >= t.min) r = t; });
    return r;
  }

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
    if (typeof renderFootMap === 'function') renderFootMap();
    var fy = $('footYear'); if (fy) fy.textContent = new Date().getFullYear();
    var fy2 = $('footYearB'); if (fy2) fy2.textContent = new Date().getFullYear();
    var hc = $('stampHeroCount'); if (hc) hc.textContent = got;
    var sc = $('stampCount'); if (sc) sc.textContent = got + '/' + total;
    var bf = $('stampBarFill'); if (bf) bf.style.width = Math.round(got / total * 100) + '%';
    var un = $('stampUnlock');
    if (un) {
      un.textContent = got === total ? '渠长章已解锁 · 整片梯田都留下了你的脚印' : ('还差 ' + (total - got) + ' 枚 · 集齐解锁「渠长章」');
      un.classList.toggle('done', got === total);
    }
    var cover = document.querySelector('.foot-cover');
    if (cover) cover.classList.toggle('all-done', got === total);
    var rank = rankOf(got);
    var rk = $('stampRank');
    if (rk) rk.innerHTML = '<span class="pr-medal">' + rank.glyph + '</span><span class="pr-text"><b>' + rank.name + '</b><i>' + rank.next + '</i></span>';
    var ter = $('stampTerraces');
    if (ter) {
      var bars = '';
      for (var ti = 0; ti < total; ti++) {
        var filled = ti < got;
        bars += '<i class="' + (filled ? 'on' : '') + '" style="height:' + (34 + ((ti * 37) % 58)) + '%"></i>';
      }
      ter.innerHTML = bars;
    }
    // 分类计数（学习高德足迹：标签上直接显示数量）
    var counts = { all: total, sunrise: 0, sunset: 0, village: 0, surround: 0, got: got };
    list.forEach(function (s) { var k = kindOf(s); if (counts[k] != null) counts[k]++; });
    var tabs = $('stampFilter');
    if (tabs) tabs.querySelectorAll('[data-c]').forEach(function (el) { var k = el.dataset.c; if (counts[k] != null) el.textContent = counts[k]; });
    // 老收藏补记日期
    list.forEach(function (s) {
      if (favs.has(s.id) && !dates[s.id]) { setDate(s.id); dates = getDates(); }
    });

    var shown = list.filter(function (s) {
      if (stampFilter === 'got') return favs.has(s.id);
      if (stampFilter === 'all') return true;
      return kindOf(s) === stampFilter;
    });
    grid.innerHTML = '';
    if (!shown.length) {
      grid.innerHTML = '<p class="foot-empty">这一栏还空着，先去梯田里走走吧。</p>';
      return;
    }
    shown.forEach(function (s) {
      var on = favs.has(s.id);
      var hidden = isHidden(s);
      var meta = STAMP_META[s.id] || { glyph: '印', line: '到过，才算数' };
      var b = document.createElement('button');
      b.className = 'foot-card ' + (on ? 'on' : hidden ? 'locked' : 'off');
      b.dataset.id = s.id;
      var photo = '';
      if (!hidden && s.img && typeof assetUrl === 'function') {
        photo = '<img src="' + E(assetUrl(s.img)) + '" alt="" onerror="this.style.visibility=\'hidden\'">';
      }
      var badge;
      if (on) badge = '<span class="fc-stamp"><i>Arrived</i><b>到达</b></span>';
      else if (hidden) badge = '<span class="fc-lock">?</span>';
      else badge = '<span class="fc-plus">+</span>';
      var dateLine;
      if (on) dateLine = (dates[s.id] ? dates[s.id].slice(5) + ' 首次点亮' : '已点亮');
      else if (hidden) dateLine = '集满 ' + HIDDEN_AT + ' 枚显现';
      else dateLine = '去点亮';
      b.innerHTML =
        '<span class="fc-photo">' + photo + badge + '</span>' +
        '<span class="fc-name">' + E(hidden ? '未解锁点位' : s.name.replace('观景台', '')) + '</span>' +
        '<span class="fc-date">' + E(dateLine) + '</span>';
      b.addEventListener('click', function () {
        if (on) { openDetail(s.kind === 'surround' ? 'surround' : 'poi', s); return; }
        if (hidden) { toast('再点亮 ' + (HIDDEN_AT - got) + ' 处，这个隐藏点位才会显现'); return; }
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
    var label = via === 'gps' ? '定位成功，已点亮' : via === 'photo' ? '照片已存档，点亮完成' : '体验点亮完成';
    toast(label + (s ? ' · ' + s.name : ''));
    var tile = document.querySelector('.foot-card[data-id="' + id + '"]');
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
          '<button class="ss-method" data-m="gps"><b>定位点亮</b><span>站在点位 1.2 km 内</span></button>' +
          '<button class="ss-method" data-m="photo"><b>照片点亮</b><span>上传一张现场照片</span></button>' +
          '<button class="ss-method" data-m="demo"><b>体验点亮</b><span>先看看足迹地图的样子</span></button>' +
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
    if (!navigator.geolocation) { toast('当前浏览器不支持定位，改用照片点亮吧'); return; }
    toast('正在定位…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      var d = distanceM(me, s);
      if (d <= 1200) { stampSpot(s.id, 'gps'); return; }
      toast('离 ' + s.name + ' 还有 ' + (d / 1000).toFixed(1) + ' km，到了再点亮');
    }, function () { toast('定位失败，可以上传照片或体验点亮'); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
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
    var list = got.length ? got.map(function (s) { var m = STAMP_META[s.id] || {}; return s.name + '「' + (m.glyph || '印') + '」'; }).join('、') : '（还没点亮，先去梯田里走走）';
    copy('紫鹊界梯田 · 我的足迹地图 ' + got.length + '/' + total + '\n' + list).then(function () {
      toast('足迹已复制');
    });
  }

  function savePassport() {
    var list = stampSpots || [];
    if (!list.length) { toast('点位数据还没加载好'); return; }
    var dates = getDates();
    var total = list.length;
    var lit = gotSpots().slice().sort(function (a, b) {
      var da = dates[a.id] || '9999', db = dates[b.id] || '9999';
      return da < db ? -1 : (da > db ? 1 : 0);
    });
    var last = lit.length ? lit[lit.length - 1] : null;
    var heroSpot = last || list[0];
    var photos = lit.slice(-4).reverse();
    var unlit = list.filter(function (s) { return !favs.has(s.id); });
    var nextSpot = null, bestD = 1e9;
    unlit.forEach(function (s) {
      var d = last ? distKm(last, s) : 0;
      if (d < bestD) { bestD = d; nextSpot = s; }
    });
    var wanted = {};
    [heroSpot].concat(photos).concat(nextSpot ? [nextSpot] : []).forEach(function (s) {
      if (s && s.img) wanted[s.img] = 1;
    });
    var loaded = {};
    var jobs = Object.keys(wanted).map(function (src) {
      return loadPosterImg(src).then(function (im) { loaded[src] = im; });
    });
    Promise.all(jobs).then(function () {
      try { exportCanvas(paintFootPassport(), 'ziquejie-footprint.png', '足迹长图'); }
      catch (e) { toast('长图生成失败，再试一次'); }
    });

    function paintFootPassport() {
      var W = 1080, PAD = 64, INW = W - PAD * 2;
      var heroH = 560;
      var mapHeadY = heroH + 92;
      var mapY = mapHeadY + 36, mapH = 430, mapX = PAD, mapW = INW;
      var photoRows = Math.ceil(photos.length / 2);
      var photoHeadY = mapY + mapH + 84;
      var photoTop = photoHeadY + 34;
      var statsY = photoRows ? photoTop + photoRows * 356 + 78 : mapY + mapH + 100;
      var statH = 168;
      var nextY = statsY + statH + 92;
      var nextH = 196;
      var footY = nextY + nextH + 62;
      var H = footY + 118;
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var g = c.getContext('2d');
      g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H);

      function pHead(y, no, cn, en) {
        g.textAlign = 'left';
        g.fillStyle = '#b08a45'; g.font = '600 19px ' + MONO; g.fillText(no, PAD, y);
        g.fillStyle = '#16382b'; g.font = '700 34px ' + SERIF; g.fillText(cn, PAD + 56, y + 3);
        g.textAlign = 'right'; g.fillStyle = '#9a917c'; g.font = '400 14px ' + MONO; g.fillText(en, W - PAD, y); g.textAlign = 'left';
        g.strokeStyle = '#ded6c2'; g.lineWidth = 1; g.beginPath(); g.moveTo(PAD, y + 20); g.lineTo(W - PAD, y + 20); g.stroke();
      }
      var KIND_CN = { sunrise: '日出机位', sunset: '日落机位', village: '古村步道', surround: '周边目的地' };

      /* ---------- 首屏 ---------- */
      var hg = g.createLinearGradient(0, 0, W, heroH);
      hg.addColorStop(0, '#10241b'); hg.addColorStop(.55, '#1b3a2c'); hg.addColorStop(1, '#2b5341');
      g.fillStyle = hg; g.fillRect(0, 0, W, heroH);
      var heroImg = heroSpot && loaded[heroSpot.img];
      if (heroImg) {
        g.save(); g.beginPath(); g.rect(0, 0, W, heroH); g.clip();
        g.globalAlpha = .68; coverDraw(g, heroImg, 0, 0, W, heroH); g.globalAlpha = 1;
        var sh = g.createLinearGradient(0, 0, 0, heroH);
        sh.addColorStop(0, 'rgba(7,20,14,.86)'); sh.addColorStop(.42, 'rgba(7,20,14,.40)'); sh.addColorStop(1, 'rgba(7,20,14,.94)');
        g.fillStyle = sh; g.fillRect(0, 0, W, heroH); g.restore();
      }
      var leftShade = g.createLinearGradient(0, 0, W * .68, 0);
      leftShade.addColorStop(0, 'rgba(7,20,14,.72)'); leftShade.addColorStop(.55, 'rgba(7,20,14,.34)'); leftShade.addColorStop(1, 'rgba(7,20,14,0)');
      g.fillStyle = leftShade; g.fillRect(0, 0, W * .68, heroH);
      g.save(); g.beginPath(); g.rect(0, 0, W, heroH); g.clip();
      g.strokeStyle = 'rgba(247,244,236,.075)'; g.lineWidth = 1.6;
      for (var i = 0; i < 15; i++) { g.beginPath(); g.ellipse(W * .8, heroH * .86, 90 + i * 52, 40 + i * 26, -.24, 0, Math.PI * 2); g.stroke(); }
      g.restore();

      g.fillStyle = 'rgba(247,244,236,.62)'; g.font = '500 20px ' + MONO;
      g.fillText('ZIQUEJIE · FOOTPRINT MAP', PAD, 72);
      g.textAlign = 'right'; g.fillText(todayStr(), W - PAD, 72); g.textAlign = 'left';

      g.fillStyle = '#f7f4ec'; g.font = '700 78px ' + SERIF;
      g.fillText('足迹地图', PAD, 190);
      g.fillStyle = 'rgba(247,244,236,.55)'; g.font = '400 15px ' + MONO;
      g.fillText('THE TRAIL YOU LEFT IN THE TERRACES', PAD, 224);

      var big = String(lit.length);
      g.fillStyle = '#f7f4ec'; g.font = '700 150px ' + SERIF;
      g.fillText(big, PAD - 6, 374);
      var bw = g.measureText(big).width;
      g.fillStyle = 'rgba(247,244,236,.8)'; g.font = '400 30px ' + SANS;
      g.fillText('/ ' + total + ' 处', PAD + bw + 14, 368);
      g.fillStyle = 'rgba(247,244,236,.52)'; g.font = '400 17px ' + MONO;
      g.fillText('LIT UP · 2026', PAD + bw + 16, 396);

      var rcX = W - PAD - 76, rcY = 296, rcR = 70;
      g.lineWidth = 10; g.strokeStyle = 'rgba(247,244,236,.16)';
      g.beginPath(); g.arc(rcX, rcY, rcR, 0, Math.PI * 2); g.stroke();
      var pct = total ? lit.length / total : 0;
      if (pct > 0) {
        g.strokeStyle = '#c9a25e'; g.lineCap = 'round';
        g.beginPath(); g.arc(rcX, rcY, rcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); g.stroke();
        g.lineCap = 'butt';
      }
      g.textAlign = 'center'; g.fillStyle = '#f7f4ec'; g.font = '700 34px ' + SERIF;
      g.fillText(Math.round(pct * 100) + '%', rcX, rcY + 4);
      g.fillStyle = 'rgba(247,244,236,.52)'; g.font = '400 13px ' + MONO;
      g.fillText('LIT', rcX, rcY + 26); g.textAlign = 'left';

      var rank = rankOf(lit.length);
      g.font = '500 21px ' + SANS;
      var rankTxt = '称号 · ' + rank.name;
      var pw = g.measureText(rankTxt).width + 30;
      if (lit.length) {
        g.fillStyle = 'rgba(201,162,94,.16)'; drawRound(g, PAD, 424, pw, 48, 24); g.fill();
        g.strokeStyle = 'rgba(201,162,94,.45)'; g.lineWidth = 1; drawRound(g, PAD + .5, 424.5, pw - 1, 47, 23.5); g.stroke();
      }
      g.fillStyle = '#e8c98d'; g.fillText(rankTxt, PAD + 15, 456);
      g.fillStyle = 'rgba(247,244,236,.58)'; g.font = '400 18px ' + SANS;
      g.fillText(lit.length ? rank.next : '还没点亮，去梯田里走第一步', PAD, 522);

      /* ---------- 01 足迹动线 ---------- */
      pHead(mapHeadY, '01', '足迹动线', 'YOUR FOOTPRINT ROUTE');
      g.fillStyle = '#13281f'; drawRound(g, mapX, mapY, mapW, mapH, 20); g.fill();
      var mg = g.createRadialGradient(mapX + mapW * .72, mapY + mapH * .28, 20, mapX + mapW * .72, mapY + mapH * .28, mapW * .72);
      mg.addColorStop(0, 'rgba(58,116,90,.30)'); mg.addColorStop(1, 'rgba(19,40,31,0)');
      g.fillStyle = mg; g.fillRect(mapX, mapY, mapW, mapH);
      g.save(); drawRound(g, mapX, mapY, mapW, mapH, 20); g.clip();
      g.strokeStyle = 'rgba(247,244,236,.055)'; g.lineWidth = 1.2;
      for (var k = 0; k < 18; k++) { g.beginPath(); g.ellipse(mapX + mapW * .8, mapY + mapH * .8, 60 + k * 44, 30 + k * 21, -.22, 0, Math.PI * 2); g.stroke(); }
      g.restore();

      var lngs = list.map(function (s) { return s.lng; }), lats = list.map(function (s) { return s.lat; });
      var minLng = Math.min.apply(null, lngs), maxLng = Math.max.apply(null, lngs);
      var minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
      if (maxLng - minLng < 1e-4) maxLng = minLng + 1e-4;
      if (maxLat - minLat < 1e-4) maxLat = minLat + 1e-4;
      var pos = {};
      list.forEach(function (s) {
        pos[s.id] = {
          x: mapX + 104 + (s.lng - minLng) / (maxLng - minLng) * (mapW - 260),
          y: mapY + 76 + (maxLat - s.lat) / (maxLat - minLat) * (mapH - 152)
        };
      });
      for (var it = 0; it < 120; it++) {
        for (var a1 = 0; a1 < list.length; a1++) {
          for (var b1 = a1 + 1; b1 < list.length; b1++) {
            var pa = pos[list[a1].id], pb = pos[list[b1].id];
            var dx = pb.x - pa.x, dy = pb.y - pa.y;
            var dd = Math.sqrt(dx * dx + dy * dy) || .01;
            if (dd < 116) { var f = (116 - dd) / dd * .5; dx *= f; dy *= f; pa.x -= dx; pa.y -= dy; pb.x += dx; pb.y += dy; }
          }
        }
        list.forEach(function (s) {
          var p = pos[s.id];
          p.x = Math.max(mapX + 42, Math.min(mapX + mapW - 152, p.x));
          p.y = Math.max(mapY + 46, Math.min(mapY + mapH - 46, p.y));
        });
      }
      if (lit.length > 1) {
        g.strokeStyle = 'rgba(201,162,94,.8)'; g.lineWidth = 3; g.setLineDash([10, 10]);
        g.beginPath();
        lit.forEach(function (s, i2) { var p = pos[s.id]; if (i2) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); });
        g.stroke(); g.setLineDash([]);
      }
      list.forEach(function (s) {
        var p = pos[s.id], on = favs.has(s.id);
        if (on) {
          var no = lit.indexOf(s) + 1;
          g.fillStyle = 'rgba(201,162,94,.16)'; g.beginPath(); g.arc(p.x, p.y, 25, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#c9a25e'; g.beginPath(); g.arc(p.x, p.y, 15, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#1a2c22'; g.font = '700 15px ' + MONO; g.textAlign = 'center'; g.fillText(no, p.x, p.y + 5); g.textAlign = 'left';
          g.fillStyle = '#f7f4ec'; g.font = '600 19px ' + SANS; g.fillText(clip(String(s.name).replace('观景台', ''), 7), p.x + 24, p.y + 2);
          g.fillStyle = 'rgba(201,162,94,.98)'; g.font = '500 14px ' + MONO; g.fillText((dates[s.id] || '').slice(5), p.x + 24, p.y + 23);
        } else {
          g.fillStyle = 'rgba(247,244,236,.10)'; g.beginPath(); g.arc(p.x, p.y, 6, 0, Math.PI * 2); g.fill();
          g.strokeStyle = 'rgba(247,244,236,.24)'; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, 6, 0, Math.PI * 2); g.stroke();
        }
      });
      g.fillStyle = 'rgba(201,162,94,.95)'; g.beginPath(); g.arc(mapX + 30, mapY + mapH - 26, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(247,244,236,.6)'; g.font = '400 14px ' + SANS; g.fillText('已点亮', mapX + 44, mapY + mapH - 21);
      g.strokeStyle = 'rgba(247,244,236,.3)'; g.beginPath(); g.arc(mapX + 108, mapY + mapH - 26, 5, 0, Math.PI * 2); g.stroke();
      g.fillText('未点亮', mapX + 120, mapY + mapH - 21);
      g.textAlign = 'right'; g.fillStyle = 'rgba(247,244,236,.5)'; g.font = '400 14px ' + MONO;
      g.fillText('NODE MAP · ' + lit.length + '/' + total, mapX + mapW - 26, mapY + mapH - 21); g.textAlign = 'left';
      if (!lit.length) {
        g.textAlign = 'center';
        g.fillStyle = 'rgba(247,244,236,.88)'; g.font = '700 30px ' + SERIF;
        g.fillText('还没有点亮的脚印', mapX + mapW / 2, mapY + mapH / 2 - 4);
        g.fillStyle = 'rgba(247,244,236,.5)'; g.font = '400 16px ' + SANS;
        g.fillText('到点位 1.2 km 内点亮，或上传一张现场照片', mapX + mapW / 2, mapY + mapH / 2 + 30);
        g.textAlign = 'left';
      }

      /* ---------- 02 点亮时刻 ---------- */
      if (photos.length) {
        pHead(photoHeadY, '02', '点亮时刻', 'MOMENTS YOU STAMPED');
        photos.forEach(function (s, i4) {
          var col = i4 % 2, row = Math.floor(i4 / 2);
          var x = PAD + col * (470 + 14), y = photoTop + row * 356;
          var im = loaded[s.img];
          g.fillStyle = '#efe8d8'; drawRound(g, x, y, 470, 336, 16); g.fill();
          g.save(); drawRound(g, x, y, 470, 232, 16); g.clip();
          if (im) coverDraw(g, im, x, y, 470, 232);
          else {
            var pg = g.createLinearGradient(x, y, x + 470, y + 232);
            pg.addColorStop(0, '#2c5342'); pg.addColorStop(1, '#8aa07c');
            g.fillStyle = pg; g.fillRect(x, y, 470, 232);
          }
          g.restore();
          g.fillStyle = 'rgba(8,20,14,.55)'; drawRound(g, x + 16, y + 16, 78, 30, 15); g.fill();
          g.fillStyle = '#f7f4ec'; g.font = '600 13px ' + MONO; g.fillText('NO.' + pad2(i4 + 1), x + 30, y + 36);
          g.fillStyle = '#16382b'; g.font = '700 28px ' + SERIF; g.fillText(clip(s.name, 12), x + 22, y + 284);
          g.fillStyle = '#b08a45'; g.font = '500 15px ' + MONO; g.textAlign = 'right';
          g.fillText(dates[s.id] || '', x + 448, y + 284); g.textAlign = 'left';
          var meta2 = STAMP_META[s.id] || {};
          g.fillStyle = '#6b6458'; g.font = '400 16px ' + SANS;
          g.fillText(clip(meta2.line || s.bestTime || '', 22), x + 22, y + 315);
        });
      }

      /* ---------- 03 这趟足迹 ---------- */
      var km = 0;
      for (var i5 = 1; i5 < lit.length; i5++) km += distKm(lit[i5 - 1], lit[i5]);
      km = km ? Math.max(1, Math.round(km * 1.35)) : 0;
      var kinds = {};
      lit.forEach(function (s) { kinds[kindOf(s)] = 1; });
      var daySet = {};
      lit.forEach(function (s) { if (dates[s.id]) daySet[dates[s.id]] = 1; });
      var dayCount = Object.keys(daySet).length;
      pHead(statsY - 34, '03', '这趟足迹', 'NUMBERS OF THE TRIP');
      g.fillStyle = '#efe8d8'; drawRound(g, PAD, statsY, INW, statH, 18); g.fill();
      var cells = [
        [lit.length + '/' + total, '点亮进度'],
        [km + ' km', '足迹里程'],
        [Object.keys(kinds).length + '/4', '覆盖片区'],
        [dayCount + ' 天', '到访天数']
      ];
      cells.forEach(function (ce, i6) {
        var cx = PAD + INW / 4 * i6;
        if (i6) { g.strokeStyle = '#ddd4bf'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, statsY + 30); g.lineTo(cx, statsY + statH - 30); g.stroke(); }
        g.textAlign = 'center';
        g.fillStyle = '#16382b'; g.font = '700 46px ' + SERIF; g.fillText(ce[0], cx + INW / 8, statsY + 86);
        g.fillStyle = '#7d7666'; g.font = '400 16px ' + SANS; g.fillText(ce[1], cx + INW / 8, statsY + 122);
        g.textAlign = 'left';
      });

      /* ---------- 04 下一枚印章 ---------- */
      pHead(nextY - 34, '04', '下一枚印章', 'THE NEXT STAMP');
      g.fillStyle = '#13281f'; drawRound(g, PAD, nextY, INW, nextH, 18); g.fill();
      if (nextSpot) {
        var nx = PAD + 22, ny = nextY + 22, ns = nextH - 44;
        g.save(); drawRound(g, nx, ny, ns, ns, 14); g.clip();
        var nim = loaded[nextSpot.img];
        if (nim) coverDraw(g, nim, nx, ny, ns, ns);
        else {
          var ng = g.createLinearGradient(nx, ny, nx + ns, ny + ns);
          ng.addColorStop(0, '#2c5342'); ng.addColorStop(1, '#8aa07c');
          g.fillStyle = ng; g.fillRect(nx, ny, ns, ns);
        }
        g.restore();
        g.fillStyle = 'rgba(247,244,236,.5)'; g.font = '500 13px ' + MONO;
        g.fillText('NEXT · ' + (KIND_CN[kindOf(nextSpot)] || '点位'), nx + ns + 26, nextY + 48);
        g.fillStyle = '#f7f4ec'; g.font = '700 34px ' + SERIF;
        g.fillText(clip(String(nextSpot.name).replace('观景台', ''), 10), nx + ns + 26, nextY + 96);
        g.fillStyle = 'rgba(247,244,236,.6)'; g.font = '400 16px ' + SANS;
        g.fillText(clip(nextSpot.bestTime || '全天可看', 26), nx + ns + 26, nextY + 128);
        g.fillStyle = 'rgba(201,162,94,.95)'; g.font = '400 15px ' + SANS;
        var hint = last ? ('距上一站 ' + (bestD < 1 ? '<1' : bestD.toFixed(1)) + ' km · 点亮后解锁新称号') : '从这里开始你的第一步';
        g.fillText(hint, nx + ns + 26, nextY + 156);
        g.strokeStyle = 'rgba(201,162,94,.75)'; g.lineWidth = 2;
        g.beginPath(); g.arc(W - PAD - 56, nextY + nextH / 2, 26, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#c9a25e'; g.font = '400 26px ' + SANS; g.textAlign = 'center';
        g.fillText('→', W - PAD - 56, nextY + nextH / 2 + 9); g.textAlign = 'left';
      } else {
        g.fillStyle = '#f7f4ec'; g.font = '700 34px ' + SERIF;
        g.fillText('十二枚印章，已经集齐', PAD + 30, nextY + 84);
        g.fillStyle = 'rgba(247,244,236,.6)'; g.font = '400 17px ' + SANS;
        g.fillText('整片梯田都留下了你的脚印，恭喜成为「渠长 · 全章」。', PAD + 30, nextY + 122);
        var badgeTxt = '渠长 · 全章';
        g.font = '600 20px ' + SANS;
        var bw2 = g.measureText(badgeTxt).width + 34;
        g.fillStyle = 'rgba(201,162,94,.18)'; drawRound(g, PAD + 30, nextY + 140, bw2, 40, 20); g.fill();
        g.strokeStyle = 'rgba(201,162,94,.5)'; g.lineWidth = 1; drawRound(g, PAD + 30.5, nextY + 140.5, bw2 - 1, 39, 19.5); g.stroke();
        g.fillStyle = '#e8c98d'; g.fillText(badgeTxt, PAD + 47, nextY + 167);
        seal(g, W - PAD - 116, nextY + 56, 84, '#c9a25e', '长');
      }

      /* ---------- 页脚 ---------- */
      g.strokeStyle = '#d8d0bc'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(PAD, footY); g.lineTo(W - PAD, footY); g.stroke();
      g.fillStyle = '#6a756d'; g.font = '400 20px ' + SANS;
      g.fillText('走过一丘一丘，才算真正到过紫鹊界。', PAD, footY + 46);
      g.fillStyle = '#9a917c'; g.font = '400 13px ' + MONO;
      g.fillText('QUEQU · ZIQUEJIE TERRACE · ' + todayStr(), PAD, footY + 74);
      seal(g, W - PAD - 72, footY + 10, 70, '#9c3b2c', '鹊');
      return c;
    }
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
    var all = stampSpots || [];
    var byId = {};
    all.forEach(function (s) { byId[s.id] = s; });
    // 推荐优先：当前时段 / 天气最契合的机位排最前，其余点位全部保留，可切到任意一个（不止 3 个）
    var over = SHOT_WEATHER_SPOTS && SHOT_WEATHER_SPOTS[wk];
    var pref = (over && over.length ? over : (SHOT_SLOTS[slot] ? SHOT_SLOTS[slot].ids : [])) || [];
    var seen = {}, ordered = [];
    pref.forEach(function (id) { if (byId[id] && !seen[id]) { seen[id] = 1; ordered.push(byId[id]); } });
    all.forEach(function (s) { if (!seen[s.id]) { seen[s.id] = 1; ordered.push(s); } });
    return ordered;
  }

  function renderShot() {
    var now = new Date();
    var slotKey = shotSlotPref === 'auto' ? slotOfHour(now.getHours()) : shotSlotPref;
    var wk = (weatherKind && weatherKind(liveWeather ? liveWeather.code : null)) || 'unknown';
    var list = shotCandidates(slotKey, wk);
    if (!list.length) return;
    shotIndex = shotIndex % list.length;
    var s = list[shotIndex];
    var refImg = $('shotRefImg');
    if (refImg && typeof assetUrl === 'function') refImg.src = assetUrl(s.img);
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
    var needle = $('shotMeterNeedle');
    if (needle) { var score = brightnessScore(now, wk); needle.style.transform = 'rotate(' + ((score * 2 - 1) * 42).toFixed(1) + 'deg)'; }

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
    // 全部点位缩略图选择条：不止 3 个，可任意点选；当前时段推荐排在最前
    var strip = $('shotSpotStrip');
    if (strip) {
      strip.innerHTML = list.map(function (sp, i) {
        var img = sp.img && typeof assetUrl === 'function' ? '<img src="' + E(assetUrl(sp.img)) + '" alt="" loading="lazy">' : '';
        return '<button type="button" class="shot-spot-dot' + (i === shotIndex ? ' active' : '') + '" data-i="' + i + '">' + img + '<span>' + E(sp.name.replace('观景台', '')) + '</span></button>';
      }).join('');
      strip.querySelectorAll('.shot-spot-dot').forEach(function (b) {
        b.addEventListener('click', function () { shotIndex = +b.dataset.i; renderShot(); });
      });
      var act = strip.querySelector('.shot-spot-dot.active');
      if (act && act.scrollIntoView) { try { act.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }
    }
    var vlabel = document.querySelector('#shotModal .vf-label');
    if (vlabel) vlabel.textContent = '机位 ' + (shotIndex + 1) + ' / ' + list.length;
    shotCurrent = s;
  }

  var shotCurrent = null;
  window.renderShot = renderShot;

  // 供景点详情调用：一键跳到指定点位的出片卡
  window.openShotFor = function (id) {
    var m = $('shotModal'); if (m) m.classList.add('open');
    var now = new Date();
    var slotKey = shotSlotPref === 'auto' ? slotOfHour(now.getHours()) : shotSlotPref;
    var wk = (weatherKind && weatherKind(liveWeather ? liveWeather.code : null)) || 'unknown';
    var list = shotCandidates(slotKey, wk);
    var idx = -1;
    list.forEach(function (s, i) { if (s.id === id) idx = i; });
    shotIndex = idx >= 0 ? idx : 0;
    renderShot();
  };
  // 供景点详情调用：实时出片指数（光线 + 天气 + 该点位的时段契合度）
  window.spotShotScore = function (s) {
    var now = new Date();
    var wk = (weatherKind && weatherKind(liveWeather ? liveWeather.code : null)) || 'unknown';
    var base = brightnessScore(now, wk);
    var slot = slotOfHour(now.getHours());
    var kind = kindOf(s);
    var fit = 0.65;
    if (kind === 'sunrise') fit = slot === 'morning' ? 1 : (slot === 'night' ? 0.55 : 0.45);
    else if (kind === 'sunset') fit = slot === 'sunset' ? 1 : (slot === 'afternoon' ? 0.72 : 0.5);
    else if (kind === 'village') fit = (wk === 'rain' || wk === 'overcast') ? 0.95 : 0.78;
    if (wk === 'fog' && kind === 'sunrise') fit = Math.max(fit, 0.92);
    var score = Math.round(Math.max(0.05, Math.min(1, base * 0.45 + fit * 0.55)) * 100);
    var advice;
    if (wk === 'rain') advice = '雨天路滑，檐下与古村人文更出片，注意防滑';
    else if (wk === 'fog') advice = '山间有雾，守一场云海，慢门更出片';
    else if (kind === 'sunrise') advice = slot === 'morning' ? '此刻正是日出机位的黄金期，别错过' : '建议清晨日出前 40 分钟到位占机位';
    else if (kind === 'sunset') advice = slot === 'sunset' ? '此刻正是日落黄金光，曲线最柔和' : '建议傍晚日落前 1 小时到位';
    else advice = '柔和光线下的人文与梯田曲线最耐看';
    return { score: score, phase: lightPhase(now), wk: wk, kind: kind, advice: advice };
  };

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

  // 测光针评分：0=暗（夜色/蓝调），1=亮（正午），黄金光/侧光居中
  function brightnessScore(now, wk) {
    var lp = lightPhase(now);
    var s = 0.5;
    if (lp.indexOf('夜') >= 0 || lp.indexOf('蓝调') >= 0) s = 0.08;
    else if (lp.indexOf('日出') >= 0 || lp.indexOf('日落') >= 0) s = 0.55;
    else if (lp.indexOf('正午') >= 0) s = 0.92;
    else if (lp.indexOf('上午') >= 0) s = 0.72;
    else s = 0.6;
    if (wk === 'rain' || wk === 'fog' || wk === 'overcast') s *= 0.55;
    return Math.max(0, Math.min(1, s));
  }

  var shotStream = null;
  function startShotCamera() {
    var v = $('shotCamera'); if (!v) return;
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { stopShotCamera(); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .then(function (stream) {
        shotStream = stream; v.srcObject = stream; v.classList.add('on');
        var ref = $('shotRefImg'); if (ref) ref.classList.remove('show');
      })
      .catch(function () { stopShotCamera(); });
  }
  function stopShotCamera() {
    var v = $('shotCamera'); if (v) { v.srcObject = null; v.classList.remove('on'); }
    if (shotStream) { shotStream.getTracks().forEach(function (t) { t.stop(); }); shotStream = null; }
    var ref = $('shotRefImg'); if (ref) ref.classList.add('show');
  }
  function drawCover(g, media, w, h) {
    var iw = media.videoWidth || media.naturalWidth || w;
    var ih = media.videoHeight || media.naturalHeight || h;
    if (!iw || !ih) return;
    var scale = Math.max(w / iw, h / ih);
    var dw = iw * scale, dh = ih * scale;
    g.drawImage(media, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }
  function captureShotPhoto() {
    if (!shotCurrent) return;
    var s = shotCurrent, now = new Date();
    var slotKey = shotSlotPref === 'auto' ? slotOfHour(now.getHours()) : shotSlotPref;
    var cam = Object.assign({}, CAM[slotKey] || CAM.afternoon);
    var wk = (weatherKind && weatherKind(liveWeather ? liveWeather.code : null)) || 'unknown';
    if (wk === 'fog') cam.ev = '+0.7EV';
    if (wk === 'rain') { cam.sh = '1/320s'; cam.iso = 'ISO 400'; }
    var sea = SEASON_TEXT[seasonOf(now.getMonth() + 1)];
    var light = lightPhase(now);
    var W = 1080, H = 1350;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#0f1a14'; g.fillRect(0, 0, W, H);
    var v = $('shotCamera');
    var srcImg = null, useVideo = false;
    if (v && v.classList.contains('on') && v.videoWidth > 0) useVideo = true;
    else { var ref = $('shotRefImg'); if (ref && ref.naturalWidth > 0) srcImg = ref; }
    if (useVideo) drawCover(g, v, W, H - 380);
    else if (srcImg) drawCover(g, srcImg, W, H - 380);
    var grad = g.createLinearGradient(0, H - 480, 0, H - 380);
    grad.addColorStop(0, 'rgba(15,26,20,0)'); grad.addColorStop(1, 'rgba(15,26,20,.96)');
    g.fillStyle = grad; g.fillRect(0, H - 480, W, 100);
    g.fillStyle = 'rgba(15,26,20,.55)'; drawRound(g, 44, 44, 250, 60, 14); g.fill();
    g.fillStyle = '#f0d9a6'; g.font = '700 26px ' + SERIF; g.textBaseline = 'middle';
    g.fillText('紫鹊界 · 此刻出片', 64, 74);
    g.fillStyle = 'rgba(15,26,20,.55)'; drawRound(g, W - 230, 44, 186, 60, 14); g.fill();
    g.fillStyle = '#f7f4ec'; g.font = '600 22px ' + MONO; g.textAlign = 'right';
    g.fillText('LIVE  ' + pad(now.getHours()) + ':' + pad(now.getMinutes()), W - 60, 74);
    g.textAlign = 'left';
    g.fillStyle = '#f7f3e8'; g.fillRect(0, H - 380, W, 380);
    g.fillStyle = '#16382b'; g.font = '800 74px ' + SERIF; g.textBaseline = 'alphabetic';
    g.fillText(clip(s.name, 9), 60, H - 280);
    var chip = light + (liveWeather ? '  ·  ' + (liveWeather.text || '') : '');
    var chipW = Math.min(560, 14 * chip.length + 44);
    g.fillStyle = '#eef3ea'; drawRound(g, 60, H - 258, chipW, 40, 20); g.fill();
    g.fillStyle = '#2c5342'; g.font = '600 19px ' + SANS; g.textBaseline = 'middle';
    g.fillText(chip, 82, H - 238); g.textBaseline = 'alphabetic';
    var px = [['焦段', cam.lens], ['光圈', cam.ap], ['快门', cam.sh], ['ISO', cam.iso.replace('ISO ', '')], ['曝光', cam.ev]];
    var cellW = 178, gap2 = 12, startX = 60, cy2 = H - 180;
    px.forEach(function (x, i) {
      var x0 = startX + i * (cellW + gap2);
      g.fillStyle = '#fff'; drawRound(g, x0, cy2, cellW, 92, 14); g.fill();
      g.strokeStyle = '#e3dcc8'; g.lineWidth = 1; drawRound(g, x0, cy2, cellW, 92, 14); g.stroke();
      g.fillStyle = '#9a917c'; g.font = '500 18px ' + SANS; g.fillText(x[0], x0 + 16, cy2 + 34);
      g.fillStyle = '#16382b'; g.font = '700 24px ' + MONO; g.fillText(x[1], x0 + 16, cy2 + 68);
    });
    var swX = W - 60; g.textAlign = 'right';
    g.fillStyle = '#9a917c'; g.font = '500 18px ' + SANS; g.fillText('当季色卡', swX, cy2 + 34);
    for (var i = 0; i < sea.colors.length; i++) {
      g.fillStyle = sea.colors[i]; g.beginPath(); g.arc(swX - (sea.colors.length - 1 - i) * 32, cy2 + 66, 13, 0, Math.PI * 2); g.fill();
    }
    g.textAlign = 'left';
    g.fillStyle = '#9a917c'; g.font = '500 18px ' + SANS;
    g.fillText('最佳时段 ' + (s.bestTime || ''), 60, H - 56);
    g.textAlign = 'right';
    g.fillText(pad(now.getMonth() + 1) + '.' + pad(now.getDate()) + '  鹊渠 · 紫鹊界梯田', W - 60, H - 56);
    g.textAlign = 'left';
    seal(g, W - 210, H - 360, 120, '#9c3b2c', '出片');
    if (typeof presentShotCanvas === 'function') presentShotCanvas(c, '紫鹊界·此刻出片.png', '此刻出片 · 长按保存');
    else toast('出片完成，可在预览中长按保存');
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

  /* ================= v67 拾迹式长图 ================= */
  function pad2(n) { return String(n).padStart(2, '0'); }
  function loadPosterImg(src) {
    return new Promise(function (res) {
      if (!src) return res(null);
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = assetUrl(src);
    });
  }
  /* 真实地图底图：拼接高德瓦片，供海报路线图使用（带 CORS，可导出） */
  function lonToTileX(lng, z) { return (lng + 180) / 360 * Math.pow(2, z); }
  function latToTileY(lat, z) {
    var r = lat * Math.PI / 180;
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z);
  }
  function loadAMapCanvas(pois, w, h) {
    return new Promise(function (resolve) {
      var valid = (pois || []).filter(function (p) { return typeof p.lng === 'number' && typeof p.lat === 'number'; });
      if (!valid.length) return resolve(null);
      var lngs = valid.map(function (p) { return p.lng; });
      var lats = valid.map(function (p) { return p.lat; });
      var minLng = Math.min.apply(null, lngs), maxLng = Math.max.apply(null, lngs);
      var minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
      var padLng = Math.max((maxLng - minLng) * 0.35, 0.004);
      var padLat = Math.max((maxLat - minLat) * 0.35, 0.004);
      minLng -= padLng; maxLng += padLng; minLat -= padLat; maxLat += padLat;

      var z = 16;
      for (; z > 11; z--) {
        var pxW = (lonToTileX(maxLng, z) - lonToTileX(minLng, z)) * 256;
        var pxH = (latToTileY(minLat, z) - latToTileY(maxLat, z)) * 256;
        if (pxW <= w * 0.94 && pxH <= h * 0.94) break;
      }
      if (z < 13) z = 13;

      var tx0 = Math.floor(lonToTileX(minLng, z)) - 1;
      var tx1 = Math.floor(lonToTileX(maxLng, z)) + 1;
      var ty0 = Math.floor(latToTileY(maxLat, z)) - 1;
      var ty1 = Math.floor(latToTileY(minLat, z)) + 1;

      var raw = document.createElement('canvas');
      raw.width = (tx1 - tx0 + 1) * 256;
      raw.height = (ty1 - ty0 + 1) * 256;
      var rg = raw.getContext('2d');
      rg.fillStyle = '#e8e4d8'; rg.fillRect(0, 0, raw.width, raw.height);

      var jobs = [];
      for (var tx = tx0; tx <= tx1; tx++) {
        for (var ty = ty0; ty <= ty1; ty++) {
          (function (tx, ty) {
            jobs.push(new Promise(function (res) {
              var im = new Image();
              im.crossOrigin = 'anonymous';
              im.onload = function () {
                try { rg.drawImage(im, (tx - tx0) * 256, (ty - ty0) * 256); } catch (e) {}
                res();
              };
              im.onerror = function () { res(); };
              im.src = 'https://webrd0' + ((Math.abs(tx + ty) % 4) + 1) +
                '.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=' + tx + '&y=' + ty + '&z=' + z;
            }));
          })(tx, ty);
        }
      }

      Promise.all(jobs).then(function () {
        var centerX = (lonToTileX(minLng, z) + lonToTileX(maxLng, z)) / 2 * 256 - tx0 * 256;
        var centerY = (latToTileY(maxLat, z) + latToTileY(minLat, z)) / 2 * 256 - ty0 * 256;
        var sx = centerX - w / 2, sy = centerY - h / 2;
        var out = document.createElement('canvas');
        out.width = w; out.height = h;
        var og = out.getContext('2d');
        og.fillStyle = '#e8e4d8'; og.fillRect(0, 0, w, h);
        try { og.drawImage(raw, sx, sy, w, h, 0, 0, w, h); } catch (e) {}
        resolve({ canvas: out, z: z, x0: tx0, y0: ty0, sx: sx, sy: sy });
      });
    });
  }
  function coverDraw(g, img, x, y, w, h) {
    if (!img || !img.width) return false;
    var r = Math.max(w / img.width, h / img.height);
    var dw = img.width * r, dh = img.height * r;
    g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    return true;
  }
  function posterBar(g, x, y, w, h, seed) {
    g.fillStyle = '#3a3f38';
    var bx = x;
    for (var i = 0; i < 40 && bx < x + w; i++) {
      var bw = (i * 7 + seed) % 3 + 1.4;
      g.fillRect(bx, y, bw, h);
      bx += bw + 3;
    }
  }
  function secHead(g, y, no, cn, en) {
    g.textAlign = 'left';
    g.fillStyle = '#b08a45'; g.font = '600 20px ' + MONO; g.fillText(no, 72, y);
    g.fillStyle = '#16382b'; g.font = '700 38px ' + SERIF; g.fillText(cn, 132, y + 3);
    g.fillStyle = '#9a917c'; g.font = '400 15px ' + MONO; g.textAlign = 'right'; g.fillText(en, 1008, y - 2);
    g.textAlign = 'left';
    g.strokeStyle = '#d8d0bc'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(72, y + 22); g.lineTo(1008, y + 22); g.stroke();
  }
  function distKm(a, b) {
    if (typeof a.lng !== 'number' || typeof b.lng !== 'number') return 0;
    var R = 6371, toRad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toRad, dLng = (b.lng - a.lng) * toRad;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }
  function routeKm(pois) {
    var total = 0;
    for (var i = 1; i < pois.length; i++) total += distKm(pois[i - 1], pois[i]);
    return total ? Math.max(1, Math.round(total * 1.35)) : 0;
  }
  function sunTimes() {
    var t = [[7,30,18,5],[7,15,18,28],[6,50,18,48],[6,22,19,8],[5,58,19,24],[5,46,19,34],[5,52,19,32],[6,8,19,14],[6,22,18,50],[6,42,18,22],[7,2,17,58],[7,16,17,50]];
    var x = t[new Date().getMonth()];
    return pad2(x[0]) + ':' + pad2(x[1]) + ' / ' + pad2(x[2]) + ':' + pad2(x[3]);
  }
  /* 太阳方位角（正北为 0°，顺时针），用于海报上的光线方向箭头 */
  function sunAzimuth(dateStr, timeStr, lat, lng) {
    var d = new Date(String(dateStr || '') + 'T00:00:00+08:00');
    if (isNaN(d.getTime())) d = new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    var doy = Math.floor((d - start) / 86400000);
    var decl = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + doy) / 365);
    var parts = String(timeStr || '07:00').split(':');
    var hour = Number(parts[0] || 7) + Number(parts[1] || 0) / 60;
    var solarNoon = 12 + (120 - Number(lng || 110.96)) / 15;
    var ha = (hour - solarNoon) * 15 * Math.PI / 180;
    var phi = Number(lat || 27.69) * Math.PI / 180;
    var az = Math.atan2(-Math.sin(ha), Math.tan(decl) * Math.cos(phi) - Math.sin(phi) * Math.cos(ha));
    return (az * 180 / Math.PI + 360) % 360;
  }
  function drawHero(g, W, h, img, pois, days, R, countLabel) {
    var small = h < 500;
    var grad = g.createLinearGradient(0, 0, W, h);
    grad.addColorStop(0, '#12281f'); grad.addColorStop(0.62, '#1c3b2d'); grad.addColorStop(1, '#2c5342');
    g.fillStyle = grad; g.fillRect(0, 0, W, h);
    if (img) {
      g.save(); g.beginPath(); g.rect(0, 0, W, h); g.clip();
      g.globalAlpha = 0.62; coverDraw(g, img, 0, 0, W, h); g.globalAlpha = 1;
      var shade = g.createLinearGradient(0, 0, 0, h);
      shade.addColorStop(0, 'rgba(8,22,16,.82)'); shade.addColorStop(.42, 'rgba(8,22,16,.38)'); shade.addColorStop(1, 'rgba(8,22,16,.9)');
      g.fillStyle = shade; g.fillRect(0, 0, W, h);
      g.restore();
    }
    g.save(); g.beginPath(); g.rect(0, 0, W, h); g.clip();
    g.strokeStyle = 'rgba(247,244,236,.07)'; g.lineWidth = 1.5;
    for (var i = 0; i < 16; i++) {
      g.beginPath(); g.ellipse(W * 0.82, h * 0.82, 80 + i * 48, 42 + i * 26, -0.26, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
    g.fillStyle = 'rgba(247,244,236,.6)'; g.font = '500 19px ' + MONO;
    g.fillText('ZIQUEJIE TERRACE · HUNAN', 72, small ? 58 : 78);
    g.textAlign = 'right'; g.fillText('ENTRY BOOK · ' + todayStr().replace(/-/g, '/'), W - 72, small ? 58 : 78); g.textAlign = 'left';
    g.fillStyle = '#f7f4ec'; g.font = '700 ' + (small ? 104 : 156) + 'px ' + SERIF;
    var big = String(pois.length || 0);
    g.fillText(big, 72, small ? 246 : 318);
    var bw = g.measureText(big).width;
    g.font = '400 ' + (small ? 21 : 26) + 'px ' + SANS; g.fillStyle = 'rgba(247,244,236,.92)';
    g.fillText(countLabel || '处机位', 72 + bw + 20, small ? 226 : 292);
    g.font = '500 ' + (small ? 15 : 19) + 'px ' + MONO; g.fillStyle = 'rgba(247,244,236,.55)';
    g.fillText(days.length + ' 天 ' + Math.max(0, days.length - 1) + ' 晚 · 2026', 72 + bw + 20, small ? 252 : 324);
    g.textAlign = 'right'; g.fillStyle = '#c9a25e'; g.font = '700 ' + (small ? 78 : 112) + 'px ' + SERIF;
    g.fillText('2026', W - 72, small ? 246 : 318);
    g.fillStyle = 'rgba(247,244,236,.5)'; g.font = '400 14px ' + MONO;
    g.fillText('ANNUAL TRAVEL LOG', W - 72, small ? 274 : 352); g.textAlign = 'left';
    var heroTitle = R.title || '紫鹊界梯田拾迹';
    if (small) {
      var tf = 38;
      g.fillStyle = '#f7f4ec'; g.font = '700 ' + tf + 'px ' + SERIF;
      while (tf > 30 && g.measureText(heroTitle).width > W - 190) { tf -= 2; g.font = '700 ' + tf + 'px ' + SERIF; }
      g.fillText(fitText(g, heroTitle, W - 190), 72, h - 96);
    } else {
      var titleSize = 54, titleLines = [];
      while (titleSize >= 28) {
        g.fillStyle = '#f7f4ec'; g.font = '700 ' + titleSize + 'px ' + SERIF;
        titleLines = wrapLines(g, heroTitle, W - 190, 99);
        if (titleLines.length <= 2) break;
        titleSize -= 2;
      }
      g.fillStyle = '#f7f4ec'; g.font = '700 ' + titleSize + 'px ' + SERIF;
      var titleLh = Math.round(titleSize * 1.18);
      var lastTitleY = h - 152;
      var firstTitleY = lastTitleY - (titleLines.length - 1) * titleLh;
      titleLines.forEach(function (line, li) { g.fillText(line, 72, firstTitleY + li * titleLh); });
    }
    var lightPlan = R.photoPlan && R.photoPlan.ok ? R.photoPlan : null;
    var lightBest = null;
    if (lightPlan && lightPlan.bestByDay) {
      for (var bi = 0; bi < lightPlan.bestByDay.length; bi++) {
        var bd = lightPlan.bestByDay[bi];
        var inRoute = false;
        for (var pi = 0; pi < pois.length; pi++) {
          var pp = pois[pi];
          if ((bd.spotId && pp.id === bd.spotId) || String(pp.name || '').indexOf(bd.spotName || '') >= 0) { inRoute = true; break; }
        }
        if (inRoute) { lightBest = bd; break; }
      }
    }
    var subtitle = lightBest
      ? '最佳光线 ' + lightBest.start + '–' + lightBest.end + ' · ' + String(lightBest.spotName || '').replace('观景台', '') + ' ' + lightBest.score + ' 分'
      : '清晨云海 · 傍晚曲线 · 古村与山味';
    g.fillStyle = 'rgba(247,244,236,.66)'; g.font = '400 ' + (small ? 19 : 22) + 'px ' + SANS;
    g.fillText(fitText(g, subtitle, W - 144), 72, h - (small ? 64 : 112));
    g.strokeStyle = 'rgba(247,244,236,.22)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(72, h - (small ? 42 : 72)); g.lineTo(W - 72, h - (small ? 42 : 72)); g.stroke();
    g.fillStyle = 'rgba(247,244,236,.5)'; g.font = '400 14px ' + MONO;
    g.fillText('PRIVATE ITINERARY · BY QUEQU', 72, h - (small ? 16 : 34));
  }
  function cardDesc(t) {
    var parts = String(t || '').replace(/（[^）]*）/g, '').split(/[，。；]/).filter(Boolean);
    var out = parts[0] || '';
    var i = 1;
    while (out.length < 12 && i < parts.length) { out += '，' + parts[i]; i += 1; }
    return out.slice(0, 46);
  }
  // 把景点按行程文本归到每一天，并按上午/下午/傍晚标注，供海报动线图使用
  function daySpotGroups(pois, days) {
    var groups = days.map(function (d) { return { day: d, items: [] }; });
    if (!groups.length) groups = [{ day: { day: '行程' }, items: [] }];
    pois.forEach(function (p, i) {
      var short = String(p.name || '').replace('观景台', '');
      var hit = -1, slot = '';
      groups.forEach(function (grp, di) {
        var d = grp.day || {};
        [['上午', d.morning], ['下午', d.afternoon], ['傍晚', d.evening]].forEach(function (f) {
          var txt = String(f[1] || '');
          if (hit < 0 && (txt.indexOf(p.name) >= 0 || (short.length >= 2 && txt.indexOf(short) >= 0))) { hit = di; slot = f[0]; }
        });
      });
      if (hit < 0) hit = Math.min(groups.length - 1, Math.floor(i * groups.length / Math.max(1, pois.length)));
      groups[hit].items.push({ p: p, slot: slot, idx: i });
    });
    return groups;
  }
  function buildLongPoster(R) {
    var W = 1080;
    var pois = (R.pois || []).slice(0, 9);
    var days = (R.itinerary || []).filter(function (d) { return d && (d.morning || d.afternoon || d.evening); });
    var n = Math.max(1, pois.length);
    var groups = daySpotGroups(pois, days);
    var plan = R.photoPlan && R.photoPlan.ok ? R.photoPlan : null;
    var fromNJ = /南京/.test(JSON.stringify(R));
    var cardRows = Math.max(1, Math.ceil(n / 3));
    var sealRows = Math.ceil(n / 4);
    var indexRows = Math.ceil(n / 2);
    var cardsTop = 852, cardH = 430, cardGap = 24;
    var cardsBottom = cardsTop + cardRows * cardH + (cardRows - 1) * cardGap;
    var mapHead = cardsBottom + 66, mapTop = mapHead + 64, mapH = 500;
    var routeHead = mapTop + mapH + (plan ? 122 : 66);
    var routeTop = routeHead + (fromNJ ? 84 : 54);
    var routeRowH = 138;
    var routeH = groups.length * routeRowH + 8;
    var ledgerHead = routeTop + routeH + 30, ledgerTop = ledgerHead + 56, ledgerH = 4 * 64;
    var sealHead = ledgerTop + ledgerH + 62, sealTop = sealHead + 58, sealH = sealRows * 178;
    var indexHead = sealTop + sealH + 56, indexTop = indexHead + 56, indexH = indexRows * 52 + 8;
    var footTop = indexTop + indexH + 46;
    var H = footTop + 190;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    var imgs = {};
    var mapInfo = null;
    var paint = function () {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H);
      var heroImg = imgs[(pois[0] && pois[0].img) || ''] || null;
      drawHero(g, W, 640, heroImg, pois, days, R);
      g.fillStyle = '#3d5a49'; g.font = '400 36px ' + SERIF;
      g.fillText('有些田垄，不是看一眼，是等它第二次发光。', 72, 700);
      g.fillStyle = '#b08a45'; g.font = '400 14px ' + MONO;
      g.fillText('A NOTE ON SLOW TRAVEL · 紫鹊界', 72, 730);

      secHead(g, 790, '01', '行程票根', 'STAMPS · ' + n + ' STOPS');
      pois.forEach(function (p, i) {
        var col = i % 3, row = Math.floor(i / 3);
        var x = 66 + col * (300 + 24), y = cardsTop + row * (cardH + cardGap);
        g.fillStyle = '#f2ecdd'; drawRound(g, x, y, 300, 430, 4); g.fill();
        g.strokeStyle = '#d8d0bc'; g.lineWidth = 1; drawRound(g, x + .5, y + .5, 299, 429, 4); g.stroke();
        g.fillStyle = '#b08a45'; g.font = '500 13px ' + MONO;
        g.fillText('NO.' + pad2(i + 1), x + 16, y + 30);
        g.textAlign = 'right'; g.fillStyle = '#8a8170'; g.font = '400 13px ' + SANS;
        g.fillText(fitText(g, p.category || '点位', 100), x + 284, y + 30); g.textAlign = 'left';
        g.fillStyle = '#16382b'; g.font = '700 29px ' + SERIF;
        g.fillText(fitText(g, p.name || '梯田点位', 264), x + 16, y + 68);
        g.fillStyle = '#7d7666'; g.font = '400 12px ' + MONO;
        g.fillText(fitText(g, p.bestTime || '全天可看', 264), x + 16, y + 92);
        var ix = x + 14, iy = y + 104, iw = 272, ih = 200;
        g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
        if (!coverDraw(g, imgs[p.img] || null, ix, iy, iw, ih)) {
          var pg = g.createLinearGradient(ix, iy, ix + iw, iy + ih);
          pg.addColorStop(0, '#2c5342'); pg.addColorStop(1, '#8aa07c');
          g.fillStyle = pg; g.fillRect(ix, iy, iw, ih);
          g.strokeStyle = 'rgba(247,244,236,.22)'; g.lineWidth = 1;
          for (var k = 0; k < 9; k++) {
            g.beginPath(); g.ellipse(ix + iw * .55, iy + ih * .9, 36 + k * 24, 16 + k * 11, -.24, 0, Math.PI * 2); g.stroke();
          }
          var meta = STAMP_META[p.id] || {};
          g.fillStyle = 'rgba(247,244,236,.9)'; g.font = '700 54px ' + SERIF; g.textAlign = 'center';
          g.fillText(meta.glyph || '田', ix + iw / 2, iy + ih / 2 + 18); g.textAlign = 'left';
        }
        g.restore();
        g.fillStyle = '#4b5a52'; g.font = '400 14px ' + SANS;
        var dl = wrapLines(g, cardDesc(p.desc || p.tip || '梯田深处的一段路，值得慢一点走。'), iw, 2);
        dl.forEach(function (ln, k) { g.fillText(ln, x + 14, y + 330 + k * 22); });
        posterBar(g, x + 16, y + 380, 156, 22, i);
        g.fillStyle = '#8a8170'; g.font = '400 10px ' + MONO;
        g.fillText('QQ-ZQJ-' + pad2(i + 1), x + 184, y + 398);
      });

      secHead(g, mapHead, '02', '走过的田垄', (plan ? 'LIGHT MAP · ' : 'ROUTE MAP · ') + n + ' STOPS');
      g.fillStyle = '#13261d'; g.fillRect(72, mapTop, 936, mapH);
      g.save(); g.beginPath(); g.rect(72, mapTop, 936, mapH); g.clip();
      if (mapInfo && mapInfo.canvas) {
        g.drawImage(mapInfo.canvas, 72, mapTop, 936, mapH);
        g.fillStyle = 'rgba(9,24,17,.58)'; g.fillRect(72, mapTop, 936, mapH);
      } else {
        g.strokeStyle = 'rgba(247,244,236,.06)'; g.lineWidth = 1;
        for (var q = 0; q < 13; q++) {
          g.beginPath(); g.ellipse(690, 300 + mapTop, 92 + q * 40, 38 + q * 18, -.3, 0, Math.PI * 2); g.stroke();
        }
      }
      g.restore();
      g.fillStyle = 'rgba(247,244,236,.75)'; g.font = '400 14px ' + MONO;
      g.fillText('MAP · ZIQUEJIE', 100, mapTop + 38);
      g.textAlign = 'right'; g.fillText('N ↑', 980, mapTop + 38); g.textAlign = 'left';
      var lngs = pois.filter(function (p) { return typeof p.lng === 'number'; });
      var pts = [];
      if (mapInfo && lngs.length) {
        pois.forEach(function (p, i) {
          if (typeof p.lng !== 'number' || typeof p.lat !== 'number') return;
          var mx = lonToTileX(p.lng, mapInfo.z) * 256 - mapInfo.x0 * 256 - mapInfo.sx;
          var my = latToTileY(p.lat, mapInfo.z) * 256 - mapInfo.y0 * 256 - mapInfo.sy;
          pts.push({
            x: Math.max(104, Math.min(976, 72 + mx)),
            y: Math.max(mapTop + 62, Math.min(mapTop + mapH - 46, mapTop + my)),
            i: i, name: p.name
          });
        });
      } else if (lngs.length >= 2) {
        var minLng = Math.min.apply(null, lngs.map(function (p) { return p.lng; }));
        var maxLng = Math.max.apply(null, lngs.map(function (p) { return p.lng; }));
        var minLat = Math.min.apply(null, lngs.map(function (p) { return p.lat; }));
        var maxLat = Math.max.apply(null, lngs.map(function (p) { return p.lat; }));
        pois.forEach(function (p, i) {
          var px = 150 + ((p.lng - minLng) / (maxLng - minLng || 1)) * 780;
          var py = mapTop + 110 + ((maxLat - p.lat) / (maxLat - minLat || 1)) * 280;
          pts.push({ x: px, y: py, i: i, name: p.name });
        });
      } else {
        pois.forEach(function (p, i) {
          pts.push({ x: 170 + (i / Math.max(1, n - 1)) * 740, y: mapTop + 250 + Math.sin(i * 1.4) * 70, i: i, name: p.name });
        });
      }
      g.strokeStyle = '#c9a25e'; g.lineWidth = 2; g.setLineDash([7, 9]);
      g.beginPath();
      pts.forEach(function (pt, k) { k ? g.lineTo(pt.x, pt.y) : g.moveTo(pt.x, pt.y); });
      g.stroke(); g.setLineDash([]);
      pts.forEach(function (pt) {
        g.fillStyle = '#f7f4ec'; g.beginPath(); g.arc(pt.x, pt.y, 16, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#c9a25e'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#16382b'; g.font = '700 12px ' + MONO; g.textAlign = 'center';
        g.fillText(String(pt.i + 1), pt.x, pt.y + 4); g.textAlign = 'left';
      });
      [0, Math.floor(n / 2), n - 1].filter(function (v, k, a) { return a.indexOf(v) === k && pts[v]; }).forEach(function (idx) {
        var pt = pts[idx], label = fitText(g, pt.name || '', 150);
        g.font = '400 14px ' + SANS;
        var tw = g.measureText(label).width + 20;
        var lx = Math.min(Math.max(pt.x - tw / 2, 90), 1000 - tw);
        var ly = pt.y < mapTop + 270 ? pt.y - 46 : pt.y + 26;
        g.fillStyle = 'rgba(247,244,236,.92)'; drawRound(g, lx, ly, tw, 28, 4); g.fill();
        g.fillStyle = '#16382b'; g.fillText(label, lx + 10, ly + 19);
      });
      g.fillStyle = 'rgba(247,244,236,.4)'; g.font = '400 11px ' + MONO;
      g.fillText('● 途经点位   ---- 建议动线   ☀ 太阳方位', 100, mapTop + mapH - 24);
      g.textAlign = 'right'; g.fillStyle = 'rgba(247,244,236,.55)';
      g.fillText('© 高德地图', 980, mapTop + mapH - 24); g.textAlign = 'left';

      if (plan && plan.bestByDay && plan.bestByDay.length) {
        var matched = [];
        plan.bestByDay.forEach(function (d) {
          var poi = null;
          pois.forEach(function (p) {
            if (!poi && ((d.spotId && p.id === d.spotId) || String(p.name || '').indexOf(d.spotName || '') >= 0)) poi = p;
          });
          if (!poi) return;
          var idx = pois.indexOf(poi), pt = null;
          pts.forEach(function (x) { if (x.i === idx) pt = x; });
          if (pt) matched.push({ d: d, pt: pt, poi: poi });
        });
        matched.forEach(function (m) {
          var az = sunAzimuth(m.d.date, m.d.start, m.poi.lat, m.poi.lng);
          var rad = az * Math.PI / 180;
          var dx = Math.sin(rad), dy = -Math.cos(rad);
          g.strokeStyle = '#f3d9a4'; g.lineWidth = 2.5;
          g.beginPath();
          g.moveTo(m.pt.x + dx * 22, m.pt.y + dy * 22);
          g.lineTo(m.pt.x + dx * 48, m.pt.y + dy * 48);
          g.stroke();
          g.fillStyle = '#f3d9a4';
          g.beginPath(); g.arc(m.pt.x + dx * 48, m.pt.y + dy * 48, 5, 0, Math.PI * 2); g.fill();
          var tag = 'D' + m.d.day + ' ' + m.d.start + '–' + m.d.end + ' · ' + m.d.score;
          g.font = '700 12px ' + MONO;
          var tw = g.measureText(tag).width + 16;
          var tx = Math.min(Math.max(m.pt.x - tw / 2, 84), 1008 - tw);
          var ty = m.pt.y > mapTop + mapH / 2 ? m.pt.y - 60 : m.pt.y + 32;
          g.fillStyle = 'rgba(9,24,17,.88)'; drawRound(g, tx, ty, tw, 24, 6); g.fill();
          g.strokeStyle = 'rgba(243,217,164,.7)'; g.lineWidth = 1; g.stroke();
          g.fillStyle = '#f3d9a4'; g.fillText(tag, tx + 8, ty + 16);
        });
        var stripY = mapTop + mapH + 22;
        g.fillStyle = 'rgba(19,38,29,.96)'; drawRound(g, 72, stripY, 936, 62, 10); g.fill();
        g.fillStyle = 'rgba(243,217,164,.9)'; g.font = '700 10px ' + MONO;
        g.fillText('LIGHT WINDOWS · 黄金光线时刻', 92, stripY + 18);
        plan.bestByDay.slice(0, 3).forEach(function (d, si) {
          var x = 92 + si * 294;
          g.fillStyle = '#f3d9a4'; g.font = '700 15px ' + MONO;
          g.fillText('D' + d.day + ' ' + d.start + '–' + d.end, x, stripY + 45);
          g.fillStyle = '#f7f4ec'; g.font = '700 12px ' + SANS;
          g.fillText(fitText(g, String(d.spotName || '').replace('观景台', ''), 78) + ' · ' + d.score + '分', x + 142, stripY + 45);
        });
      }

      secHead(g, routeHead, '03', '行程动线', 'DAY BY DAY · ' + n + ' STOPS');
      if (fromNJ) {
        g.fillStyle = '#8a8170'; g.font = '400 15px ' + SANS;
        g.fillText('南京南 → 新化南 · 高铁约 6h · 转景区包车约 1h', 72, routeHead + 48);
      }
      groups.forEach(function (grp, di) {
        var cy = routeTop + di * routeRowH + 56;
        var color = di === 0 ? '#2c5342' : di === 1 ? '#9c3b2c' : '#b08a45';
        g.fillStyle = color; drawRound(g, 72, cy - 22, 102, 44, 22); g.fill();
        g.fillStyle = '#f7f4ec'; g.font = '700 19px ' + MONO; g.textAlign = 'center';
        g.fillText('DAY ' + pad2(di + 1), 123, cy + 7); g.textAlign = 'left';
        var x1 = 196, x2 = 980;
        g.strokeStyle = 'rgba(22,56,43,.22)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x1, cy); g.lineTo(x2, cy); g.stroke();
        g.fillStyle = 'rgba(22,56,43,.32)';
        g.beginPath(); g.moveTo(x2 + 2, cy); g.lineTo(x2 - 7, cy - 5); g.lineTo(x2 - 7, cy + 5); g.fill();
        if (di < groups.length - 1) {
          g.strokeStyle = '#d8d0bc'; g.lineWidth = 1; g.setLineDash([4, 5]);
          g.beginPath(); g.moveTo(123, cy + 24); g.lineTo(123, cy + routeRowH - 22); g.stroke(); g.setLineDash([]);
        }
        var items = grp.items;
        if (!items.length) {
          g.fillStyle = '#8a8170'; g.font = '400 14px ' + SANS;
          g.fillText('机动 / 休整，按天气与体力调整', x1 + 20, cy + 4);
          return;
        }
        var gap = (x2 - x1 - 40) / Math.max(1, items.length - 1);
        var maxName = Math.max(66, Math.min(132, gap - 14));
        items.forEach(function (it, k) {
          var x = items.length === 1 ? (x1 + x2) / 2 : x1 + 20 + k * gap;
          g.fillStyle = '#f7f4ec'; g.beginPath(); g.arc(x, cy, 15, 0, Math.PI * 2); g.fill();
          g.strokeStyle = color; g.lineWidth = 3; g.stroke();
          g.fillStyle = color; g.font = '700 11px ' + MONO; g.textAlign = 'center';
          g.fillText(pad(it.idx + 1), x, cy + 4);
          g.fillStyle = '#b08a45'; g.font = '600 12px ' + SANS;
          g.fillText(it.slot || '途经', x, cy - 25);
          g.fillStyle = '#16382b'; g.font = '700 15px ' + SERIF;
          g.fillText(fitText(g, String(it.p.name || '').replace('观景台', ''), maxName), x, cy + 38);
          g.textAlign = 'left';
        });
      });

      secHead(g, ledgerHead, '04', '这一程的数', 'LEDGER');
      var km = routeKm(pois);
      var rows = [
        [days.length + ' 天', '行程节奏'],
        [n + ' 处', '停留机位'],
        [(km ? km : '—') + (km ? ' km' : ''), '估算山路车程'],
        [sunTimes(), '日出 / 日落']
      ];
      rows.forEach(function (r, i) {
        var ry = ledgerTop + i * 64;
        g.fillStyle = '#16382b'; g.font = (i === 3 ? '700 30px ' : '700 44px ') + SERIF;
        g.fillText(r[0], 72, ry + 30);
        g.textAlign = 'right'; g.fillStyle = '#9a917c'; g.font = '400 16px ' + MONO;
        g.fillText(r[1], 1008, ry - 2); g.textAlign = 'left';
        g.strokeStyle = '#e3dccb'; g.beginPath(); g.moveTo(72, ry + 46); g.lineTo(1008, ry + 46); g.stroke();
      });

      secHead(g, sealHead, '05', '田垄印章', 'SEALS');
      pois.forEach(function (p, i) {
        var perRow = Math.min(4, n), col = i % 4, row = Math.floor(i / 4);
        var rowCount = Math.min(4, n - row * 4);
        var totalW = rowCount * 120 + (rowCount - 1) * 52;
        var startX = (W - totalW) / 2 + 60;
        var cx = startX + col * 172, cy = sealTop + 64 + row * 178;
        var meta = STAMP_META[p.id] || { glyph: '印' };
        g.strokeStyle = '#9c3b2c'; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, cy, 56, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 47, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#9c3b2c'; g.font = '700 38px ' + SERIF; g.textAlign = 'center';
        g.fillText(meta.glyph || '印', cx, cy + 13);
        g.fillStyle = '#3f2a22'; g.font = '400 14px ' + SANS;
        g.fillText(fitText(g, String(p.name || '').replace('观景台', ''), 120), cx, cy + 80);
        g.fillStyle = '#9a917c'; g.font = '400 9px ' + MONO;
        g.fillText('ZIQUEJIE · ' + pad2(i + 1), cx, cy + 98); g.textAlign = 'left';
      });

      secHead(g, indexHead, '06', '目录', 'INDEX · 食 / 宿 / 点');
      pois.forEach(function (p, i) {
        var col = i % 2, row = Math.floor(i / 2);
        var x = 72 + col * 476, y = indexTop + row * 52;
        g.fillStyle = '#b08a45'; g.font = '400 13px ' + MONO;
        g.fillText(pad2(i + 1), x, y + 20);
        g.fillStyle = '#16382b'; g.font = '700 22px ' + SERIF;
        g.fillText(fitText(g, p.name || '', 250), x + 42, y + 20);
        g.textAlign = 'right'; g.fillStyle = '#8a8170'; g.font = '400 13px ' + SANS;
        g.fillText(fitText(g, p.category || p.bestTime || '', 150), x + 460, y + 19); g.textAlign = 'left';
        g.strokeStyle = '#e3dccb'; g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x + 460, y + 34); g.stroke();
      });

      g.fillStyle = '#13261d'; g.fillRect(0, footTop, W, 190);
      seal(g, 72, footTop + 58, 64, '#c9a25e', '鹊');
      g.fillStyle = '#f7f4ec'; g.font = '400 24px ' + SERIF;
      g.fillText('鹊渠 · 紫鹊界梯田拾迹', 162, footTop + 82);
      g.fillStyle = 'rgba(247,244,236,.45)'; g.font = '400 13px ' + MONO;
      g.fillText('quequ.us.ci · 由本地知识库编排', 162, footTop + 112);
      g.textAlign = 'right'; g.fillStyle = 'rgba(247,244,236,.55)'; g.font = '400 13px ' + MONO;
      g.fillText(todayStr(), W - 72, footTop + 82);
      g.fillStyle = 'rgba(247,244,236,.3)'; g.fillText('PAGE 01 / 01', W - 72, footTop + 112); g.textAlign = 'left';
    };
    paint();
    var seen = {}, jobs = [];
    function want(src) {
      if (!src || seen[src]) return; seen[src] = 1;
      jobs.push(loadPosterImg(src).then(function (im) { imgs[src] = im; }));
    }
    want((pois[0] && pois[0].img) || '');
    pois.forEach(function (p) { want(p.img); });
    jobs.push(loadAMapCanvas(pois, 936, mapH).then(function (info) { if (info) mapInfo = info; }));
    c._ready = Promise.all(jobs).then(function () { paint(); if (c._onUpdate) c._onUpdate(); });
    return c;
  }
  function buildSquarePoster(R) {
    var W = 1080, H = 1440;
    var pois = (R.pois || []).slice(0, 6);
    var days = (R.itinerary || []).filter(function (d) { return d && (d.morning || d.afternoon || d.evening); }).slice(0, 3);
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    var imgs = {};
    function paint() {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H);
      drawHero(g, W, 400, imgs[(pois[0] && pois[0].img) || ''] || null, pois, days, R, '处精选');
      var y = 452;
      days.forEach(function (d, i) {
        g.fillStyle = '#b08a45'; g.font = '400 13px ' + MONO;
        g.fillText('DAY ' + pad2(i + 1), 72, y + 16);
        g.fillStyle = '#16382b'; g.font = '700 25px ' + SERIF;
        g.fillText(fitText(g, d.day || '', 560), 168, y + 18);
        var rows = [['上午', d.morning], ['下午', d.afternoon], ['傍晚', d.evening]].filter(function (r) { return r[1]; });
        rows.forEach(function (r, k) {
          var yy = y + 52 + k * 30;
          g.fillStyle = '#b08a45'; g.font = '600 14px ' + SANS; g.fillText(r[0], 168, yy);
          g.fillStyle = '#42524a'; g.font = '400 16px ' + SANS;
          g.fillText(fitText(g, r[1], 760), 232, yy);
        });
        y += 52 + rows.length * 30 + 26;
        g.strokeStyle = '#e3dccb'; g.beginPath(); g.moveTo(72, y - 16); g.lineTo(1008, y - 16); g.stroke();
      });
      var km = routeKm(pois);
      g.fillStyle = '#efe9da'; g.fillRect(72, 1010, 936, 96);
      var stats = [[days.length + ' 天', '在途'], [pois.length + ' 处', '机位'], [(km || '—') + (km ? ' km' : ''), '车程'], [sunTimes(), '日出 / 日落']];
      stats.forEach(function (s, i) {
        var cx = 72 + 117 + i * 234;
        g.textAlign = 'center'; g.fillStyle = '#16382b'; g.font = (i === 3 ? '700 24px ' : '700 34px ') + SERIF;
        g.fillText(s[0], cx, 1055);
        g.fillStyle = '#8a8170'; g.font = '400 12px ' + MONO; g.fillText(s[1], cx, 1082); g.textAlign = 'left';
      });
      var sealY = 1150;
      g.fillStyle = '#b08a45'; g.font = '400 13px ' + MONO; g.fillText('SEALS · 田垄印章', 72, sealY - 18);
      pois.forEach(function (p, i) {
        var cx = 72 + 70 + i * 158, cy = sealY + 60;
        var meta = STAMP_META[p.id] || { glyph: '印' };
        g.strokeStyle = '#9c3b2c'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 46, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 38, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#9c3b2c'; g.font = '700 30px ' + SERIF; g.textAlign = 'center';
        g.fillText(meta.glyph || '印', cx, cy + 10);
        g.fillStyle = '#3f2a22'; g.font = '400 12px ' + SANS;
        g.fillText(fitText(g, String(p.name || '').replace('观景台', ''), 110), cx, cy + 66); g.textAlign = 'left';
      });
      g.fillStyle = '#13261d'; g.fillRect(0, 1340, W, 100);
      seal(g, 72, 1358, 52, '#c9a25e', '鹊');
      g.fillStyle = '#f7f4ec'; g.font = '400 20px ' + SERIF; g.fillText('鹊渠 · 紫鹊界梯田', 140, 1390);
      g.fillStyle = 'rgba(247,244,236,.45)'; g.font = '400 11px ' + MONO; g.fillText('quequ.us.ci', 140, 1412);
      g.textAlign = 'right'; g.fillStyle = 'rgba(247,244,236,.5)'; g.font = '400 11px ' + MONO;
      g.fillText(todayStr(), W - 72, 1390); g.textAlign = 'left';
    }
    paint();
    var seen = {}, jobs = [];
    function want(src) {
      if (!src || seen[src]) return; seen[src] = 1;
      jobs.push(loadPosterImg(src).then(function (im) { imgs[src] = im; }));
    }
    want((pois[0] && pois[0].img) || '');
    c._ready = Promise.all(jobs).then(function () { paint(); if (c._onUpdate) c._onUpdate(); });
    return c;
  }
  function buildPoster(R, kind) {
    return kind === 'square' ? buildSquarePoster(R) : buildLongPoster(R);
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
        '<button class="cp-btn primary" id="cpLong">保存长图</button>' +
        '<button class="cp-btn" id="cpSquare">保存方图</button>' +
        '<button class="cp-btn" id="cpCopy">复制文案</button>' +
      '</div>' +
      '<p class="cp-note">票根长图由 Canvas 直出：1080 宽长图含点位票根、路线图、逐日动线、数据账、印章与目录；手机可长按保存。</p>';
    card.appendChild(shell);
    var preview = shell.querySelector('#posterPreview');
    var longCanvas = buildPoster(R, 'long');
    var refresh = function () { try { preview.src = longCanvas.toDataURL('image/png'); } catch (e) {} };
    longCanvas._onUpdate = refresh;
    refresh();
    if (longCanvas._ready) longCanvas._ready.then(refresh);
    preview.addEventListener('click', function () {
      if (longCanvas._ready) longCanvas._ready.then(function () { showPreview(longCanvas, '行程长图'); });
      else showPreview(longCanvas, '行程长图');
    });
    shell.querySelector('#cpLong').addEventListener('click', function () {
      if (longCanvas._ready) longCanvas._ready.then(function () { exportCanvas(longCanvas, 'ziquejie-itinerary.png', '行程长图'); });
      else exportCanvas(longCanvas, 'ziquejie-itinerary.png', '行程长图');
    });
    shell.querySelector('#cpSquare').addEventListener('click', function () {
      var sq = buildPoster(R, 'square');
      if (sq._ready) sq._ready.then(function () { exportCanvas(sq, 'ziquejie-itinerary-square.png', '方图'); });
      else exportCanvas(sq, 'ziquejie-itinerary-square.png', '方图');
    });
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
    var shutter = $('shotShutter'); if (shutter) shutter.addEventListener('click', captureShotPhoto);
    var cmp = $('shotCompare');
    if (cmp) cmp.addEventListener('click', function () {
      var vf = document.querySelector('#shotModal .vf');
      if (vf) { vf.classList.toggle('compare'); cmp.classList.toggle('active'); }
    });
    var sm = $('shotModal');
    if (sm) {
      new MutationObserver(function () {
        if (sm.classList.contains('open')) startShotCamera(); else stopShotCamera();
      }).observe(sm, { attributes: true, attributeFilter: ['class'] });
      if (sm.classList.contains('open')) startShotCamera();
    }
    setInterval(function () { var m = $('shotModal'); if (m && m.classList.contains('open')) renderShot(); }, 45000);
  });
  /* ================= v96 · 可交互 3D 全景 ================= */
  var pvState = { open: false, scene: 0, yaw: 0, pitch: 0, fov: 88, vel: 0, tex: null, canvas: null, ctx: null, raf: 0, dragging: false, pointers: {}, lastX: 0, lastY: 0, lastT: 0, pinch: 0, pinchFov: 88 };
  var pvSceneCache = {};
  function pvClamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pvLoadImg(src) {
    return new Promise(function (res) {
      if (!src) { res(null); return; }
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = (typeof assetUrl === 'function' ? assetUrl(src) : src);
    });
  }
  function pvScenes() {
    var byId = {};
    (stampSpots || []).forEach(function (s) { byId[s.id] = s; });
    var defs = [
      { id: 'sunrise', name: '日出机位 · 丫髻寨', icon: '🌅', img: 'assets/scenic/sunrise.jpg', ids: ['yajizhai', 'laomadang', 'changshi'] },
      { id: 'sunset', name: '日落梯田 · 月牙山', icon: '🌇', img: 'assets/scenic/autumn.jpg', ids: ['yueyashan', 'baguachong', 'jiulongpo'] },
      { id: 'village', name: '古村慢游 · 正龙村', icon: '🏘️', img: 'assets/scenic/morning.jpg', ids: ['zhenglong', 'qinren', 'yaorenchong'] },
      { id: 'surround', name: '周边山水 · 梅山龙宫', icon: '🌊', img: 'assets/scenic/meishan.jpg', ids: ['meishanlonggong', 'daxiongshan', 'youxi'] }
    ];
    return defs.map(function (d) {
      var spots = d.ids.map(function (id) { return byId[id]; }).filter(Boolean);
      return { id: d.id, name: d.name, icon: d.icon, img: d.img, spots: spots };
    }).filter(function (d) { return d.spots.length; });
  }
  function pvCompose(scene) {
    return new Promise(function (resolve) {
      var W = 3072, H = 768, half = W / 2;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#0c1b13'; ctx.fillRect(0, 0, W, H);
      var lead = scene.img || (scene.spots.filter(function (s) { return s.img; })[0] || {}).img;
      pvLoadImg(lead).then(function (im) {
        if (im) {
          var draw = function (ox, flip) {
            var sc = Math.max(half / im.width, H / im.height);
            var dw = im.width * sc, dh = im.height * sc;
            ctx.save();
            ctx.translate(ox + (flip ? half : 0), 0);
            if (flip) ctx.scale(-1, 1);
            ctx.drawImage(im, (half - dw) / 2, (H - dh) * 0.42, dw, dh);
            ctx.restore();
          };
          draw(0, false);
          draw(half, true);
          ctx.fillStyle = 'rgba(18,42,30,.08)'; ctx.fillRect(0, 0, W, H);
          var sky = ctx.createLinearGradient(0, 0, 0, H * 0.4);
          sky.addColorStop(0, 'rgba(120,160,190,.14)'); sky.addColorStop(1, 'rgba(120,160,190,0)');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.4);
        }
        resolve(cv);
      });
    });
  }
  function pvResize() {
    var s = pvState; if (!s.canvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = s.canvas.clientWidth || window.innerWidth;
    var h = s.canvas.clientHeight || window.innerHeight;
    var nw = Math.max(1, Math.round(w * dpr)), nh = Math.max(1, Math.round(h * dpr));
    if (s.canvas.width === nw && s.canvas.height === nh) return;
    s.canvas.width = nw;
    s.canvas.height = nh;
    pvRequest();
  }
  function pvUpdateCompass() {
    var c = $('pvCompass');
    if (!c) return;
    var deg = (pvState.yaw * 180 / Math.PI) % 360;
    var el = c.querySelector('span');
    if (el) el.style.transform = 'rotate(' + (-deg) + 'deg)';
  }
  function pvHotspots() {
    var box = $('pvHotspots'); if (!box) return;
    var scenes = pvScenes();
    box.innerHTML = '';
    var angles = [-62, 38, 148];
    var idxs = [];
    for (var i = 0; i < scenes.length; i++) if (i !== pvState.scene) idxs.push(i);
    idxs.slice(0, 3).forEach(function (si, k) {
      var b = document.createElement('button');
      b.className = 'pv-hotspot';
      b.type = 'button';
      b.dataset.angle = angles[k] || 0;
      b.dataset.scene = si;
      b.innerHTML = '<i>' + scenes[si].icon + '</i><b>' + E(scenes[si].name.split(' · ')[0]) + '</b>';
      b.addEventListener('click', function () { pvLoadScene(+b.dataset.scene); });
      box.appendChild(b);
    });
  }
  function pvPlaceHotspots() {
    var s = pvState; if (!s.canvas) return;
    var W = s.canvas.clientWidth || 1;
    var fovR = s.fov * Math.PI / 180;
    var focal = (W / 2) / Math.tan(fovR / 2);
    var list = $('pvHotspots').querySelectorAll('.pv-hotspot');
    for (var i = 0; i < list.length; i++) {
      var a = (+list[i].dataset.angle) * Math.PI / 180;
      var d = Math.atan2(Math.sin(a - s.yaw), Math.cos(a - s.yaw));
      var half = fovR / 2 + 0.08;
      if (Math.abs(d) > half) { list[i].style.display = 'none'; continue; }
      list[i].style.display = 'flex';
      var x = W / 2 + focal * Math.tan(d);
      list[i].style.left = x.toFixed(1) + 'px';
      list[i].style.top = (s.canvas.clientHeight * (0.56 + s.pitch * 0.5)).toFixed(1) + 'px';
      list[i].style.opacity = Math.max(0.25, 1 - Math.abs(d) / half).toFixed(2);
    }
  }
  function pvDraw() {
    var s = pvState;
    if (!s.tex || !s.ctx) return;
    var ctx = s.ctx, W = s.canvas.width, H = s.canvas.height;
    var tex = s.tex, tw = tex.width, th = tex.height;
    var fovR = s.fov * Math.PI / 180;
    var focal = (W / 2) / Math.tan(fovR / 2);
    var step = Math.max(2, Math.round(W / 460));
    ctx.fillStyle = '#07120c'; ctx.fillRect(0, 0, W, H);
    var destH = H * 1.16;
    var destY = (H - destH) / 2 - s.pitch * focal * 0.55;
    for (var x = -step; x < W; x += step) {
      var cx = x + step / 2 - W / 2;
      var ang = s.yaw + Math.atan(cx / focal);
      var u = ((ang / (Math.PI * 2)) % 1 + 1) % 1 * tw;
      var srcW = tw * step * focal / ((Math.PI * 2) * (focal * focal + cx * cx));
      srcW = Math.min(srcW, tw);
      if (u + srcW > tw) {
        var partW = tw - u;
        var dW = step * partW / srcW;
        ctx.drawImage(tex, u, 0, partW, th, x, destY, dW, destH);
        ctx.drawImage(tex, 0, 0, srcW - partW, th, x + dW, destY, step - dW, destH);
      } else {
        ctx.drawImage(tex, u, 0, srcW, th, x, destY, step, destH);
      }
    }
    pvPlaceHotspots();
    pvUpdateCompass();
  }
  function pvLoop() {
    pvState.raf = 0;
    if (!pvState.open) return;
    if (!pvState.dragging && Math.abs(pvState.vel) > 0.0002) {
      pvState.yaw += pvState.vel;
      pvState.vel *= 0.93;
    }
    pvDraw();
    if (!pvState.dragging && Math.abs(pvState.vel) > 0.0002) pvRequest();
  }
  function pvRequest() { if (!pvState.raf) pvState.raf = requestAnimationFrame(pvLoop); }
  function pvLoadScene(i) {
    var scenes = pvScenes();
    if (!scenes[i]) return;
    pvState.scene = i;
    pvState.yaw = Math.PI / 2; pvState.pitch = 0; pvState.vel = 0;
    var chips = $('pvChips');
    if (chips) chips.querySelectorAll('.pv-chip').forEach(function (b, k) { b.classList.toggle('active', k === i); });
    var nm = $('pvSpotName'); if (nm) nm.textContent = '加载实景中…';
    pvHotspots();
    var key = scenes[i].id;
    var done = function (cv) {
      if (!pvState.open || pvState.scene !== i) return;
      pvState.tex = cv;
      if (nm) nm.textContent = scenes[i].name;
      pvRequest();
    };
    if (pvSceneCache[key]) { done(pvSceneCache[key]); return; }
    pvCompose(scenes[i]).then(function (cv) { pvSceneCache[key] = cv; done(cv); });
  }
  function pvBind() {
    if (pvState.bound) return;
    pvState.bound = true;
    var cv = $('panoCanvas');
    pvState.canvas = cv; pvState.ctx = cv.getContext('2d');
    var dist = function () {
      var ids = Object.keys(pvState.pointers);
      if (ids.length < 2) return 0;
      var a = pvState.pointers[ids[0]], b = pvState.pointers[ids[1]];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    cv.addEventListener('pointerdown', function (e) {
      cv.setPointerCapture(e.pointerId);
      pvState.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(pvState.pointers).length;
      if (n === 1) {
        pvState.dragging = true; pvState.vel = 0;
        pvState.lastX = e.clientX; pvState.lastY = e.clientY; pvState.lastT = performance.now();
        cv.classList.add('dragging');
        var hint = $('pvHint'); if (hint) hint.classList.add('hide');
      } else if (n === 2) {
        pvState.pinch = dist(); pvState.pinchFov = pvState.fov;
      }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!pvState.pointers[e.pointerId]) return;
      pvState.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pvState.pointers).length >= 2) {
        var d = dist();
        if (pvState.pinch && d) { pvState.fov = pvClamp(pvState.pinchFov * pvState.pinch / d, 55, 115); pvRequest(); }
        return;
      }
      if (!pvState.dragging) return;
      var dx = e.clientX - pvState.lastX, dy = e.clientY - pvState.lastY;
      var now = performance.now(), dt = Math.max(16, now - pvState.lastT);
      pvState.lastX = e.clientX; pvState.lastY = e.clientY; pvState.lastT = now;
      var w = cv.clientWidth || 1, h = cv.clientHeight || 1;
      pvState.yaw -= dx / w * (pvState.fov * Math.PI / 180);
      pvState.pitch = pvClamp(pvState.pitch + dy / h * 0.5, -0.32, 0.32);
      pvState.vel = (-dx / w * (pvState.fov * Math.PI / 180)) * (16 / dt) * 0.9;
      pvRequest();
    });
    var up = function (e) {
      delete pvState.pointers[e.pointerId];
      if (!Object.keys(pvState.pointers).length) { pvState.dragging = false; cv.classList.remove('dragging'); }
      if (Object.keys(pvState.pointers).length < 2) pvState.pinch = 0;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      pvState.fov = pvClamp(pvState.fov + e.deltaY * 0.05, 55, 115);
      pvRequest();
    }, { passive: false });
    cv.addEventListener('dblclick', function () { pvState.fov = 88; pvState.pitch = 0; pvRequest(); });
    window.addEventListener('resize', function () { if (pvState.open) { pvResize(); pvRequest(); } });
    var close = $('pvClose'); if (close) close.addEventListener('click', pvClose);
    var reset = $('pvReset'); if (reset) reset.addEventListener('click', function () { pvState.yaw = Math.PI / 2; pvState.pitch = 0; pvState.fov = 88; pvState.vel = 0; pvRequest(); });
    var full = $('pvFull'); if (full) full.addEventListener('click', function () {
      var v = $('panoViewer');
      if (!document.fullscreenElement) { (v.requestFullscreen || v.webkitRequestFullscreen || function () {}).call(v); }
      else { document.exitFullscreen(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pvState.open) pvClose(); });
  }
  function pvClose() {
    pvState.open = false;
    pvState.dragging = false;
    var v = $('panoViewer'); if (v) v.classList.remove('open');
    document.body.style.overflow = '';
    if (pvState.raf) { cancelAnimationFrame(pvState.raf); pvState.raf = 0; }
  }
  function pvOpen(sceneIdx) {
    var scenes = pvScenes();
    if (!scenes.length) { toast('实景素材加载中，稍后再试'); return; }
    pvBind();
    var v = $('panoViewer'); if (!v) return;
    v.classList.add('open');
    document.body.style.overflow = 'hidden';
    pvState.open = true;
    var chips = $('pvChips');
    if (chips) {
      chips.innerHTML = scenes.map(function (s, i) {
        return '<button type="button" class="pv-chip' + (i === sceneIdx ? ' active' : '') + '" data-i="' + i + '">' + s.icon + ' ' + E(s.name.split(' · ')[0]) + '</button>';
      }).join('');
      chips.querySelectorAll('.pv-chip').forEach(function (b) {
        b.addEventListener('click', function () { pvLoadScene(+b.dataset.i); });
      });
    }
    pvResize();
    setTimeout(pvResize, 60);
    pvLoadScene(sceneIdx || 0);
    var hint = $('pvHint'); if (hint) { hint.classList.remove('hide'); setTimeout(function () { hint.classList.add('hide'); }, 4200); }
  }
  window.openPano360 = function (spotId) {
    var go = function () {
      var scenes = pvScenes();
      var idx = 0;
      if (spotId) {
        for (var i = 0; i < scenes.length; i++) {
          if (scenes[i].spots.some(function (s) { return s.id === spotId; })) { idx = i; break; }
        }
      }
      pvOpen(idx);
    };
    if (!(stampSpots || []).length && typeof ensureStampSpots === 'function') {
      ensureStampSpots().then(go).catch(go);
    } else go();
  };
  function refreshPanoSpots() { pvSceneCache = {}; }

  /* ================= v96 · 足迹地图（地图点亮） ================= */
  function fmHaversine(a, b) {
    var R = 6371, toR = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function renderFootMap() {
    var box = $('footMap');
    if (!box) return;
    var list = stampSpots || [];
    if (!list.length) { box.innerHTML = '<div class="fm-empty">足迹地图加载中…</div>'; return; }
    var dates = getDates();
    var lit = list.filter(function (s) { return favs.has(s.id); });
    var lngs = list.map(function (s) { return s.lng; }), lats = list.map(function (s) { return s.lat; });
    var minLng = Math.min.apply(null, lngs), maxLng = Math.max.apply(null, lngs);
    var minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
    if (maxLng - minLng < 0.001) maxLng = minLng + 0.001;
    if (maxLat - minLat < 0.001) maxLat = minLat + 0.001;
    var VW = 320, VH = 190;
    var pos = {};
    list.forEach(function (s) {
      pos[s.id] = {
        x: 18 + (s.lng - minLng) / (maxLng - minLng) * (VW - 36),
        y: 20 + (maxLat - s.lat) / (maxLat - minLat) * (VH - 44)
      };
    });
    for (var it = 0; it < 90; it++) {
      for (var i1 = 0; i1 < list.length; i1++) {
        for (var j1 = i1 + 1; j1 < list.length; j1++) {
          var pa = pos[list[i1].id], pb = pos[list[j1].id];
          var dx = pb.x - pa.x, dy = pb.y - pa.y;
          var dd = Math.sqrt(dx * dx + dy * dy) || 0.01;
          if (dd < 17) {
            var f = (17 - dd) / dd * 0.5;
            dx *= f; dy *= f;
            pa.x -= dx; pa.y -= dy; pb.x += dx; pb.y += dy;
          }
        }
      }
      list.forEach(function (s) {
        var pp = pos[s.id];
        pp.x = Math.max(14, Math.min(VW - 14, pp.x));
        pp.y = Math.max(18, Math.min(VH - 14, pp.y));
      });
    }
    var px = function (s) { return pos[s.id].x; };
    var py = function (s) { return pos[s.id].y; };
    var ordered = lit.slice().sort(function (a, b) {
      var da = dates[a.id] || '9999', db = dates[b.id] || '9999';
      return da < db ? -1 : (da > db ? 1 : 0);
    });
    var path = ordered.map(function (s, i) { return (i ? 'L' : 'M') + px(s).toFixed(1) + ' ' + py(s).toFixed(1); }).join(' ');
    var nodes = list.map(function (s) {
      var on = favs.has(s.id);
      var x = px(s), y = py(s);
      var no = ordered.indexOf(s) + 1;
      var label = (on && no > 0) ? '<text x="' + x.toFixed(1) + '" y="' + (y + 2.2).toFixed(1) + '" text-anchor="middle" style="font-size:6.4px;font-weight:800;fill:#16241a;pointer-events:none">' + no + '</text>' : '';
      return '<g class="fm-node' + (on ? ' lit' : '') + '" data-id="' + E(s.id) + '" style="cursor:pointer">' +
        (on ? '<circle class="fm-pulse" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="8" fill="none" stroke="#ffd479" stroke-width="1.2"/>' +
              '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" fill="rgba(255,212,121,.14)"/>' +
              '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5.6" fill="#ffd479" stroke="#fff" stroke-width="1"/>'
            : '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.4" fill="#32463b" stroke="rgba(255,255,255,.22)" stroke-width=".8"/>') +
        label + '</g>';
    }).join('');
    var recent = ordered.length ? ordered[ordered.length - 1].name : '';
    box.innerHTML =
      (recent ? '<div class="fm-chip">最近点亮 · ' + E(recent.replace('观景台', '')) + '</div>' : '') +
      '<svg viewBox="0 0 ' + VW + ' ' + VH + '" preserveAspectRatio="xMidYMid slice">' +
        '<defs>' +
          '<radialGradient id="fmBg" cx="50%" cy="20%" r="90%"><stop offset="0" stop-color="#1b4435"/><stop offset="1" stop-color="#0a1710"/></radialGradient>' +
          '<filter id="fmGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '</defs>' +
        '<rect width="' + VW + '" height="' + VH + '" fill="url(#fmBg)"/>' +
        '<g fill="none" stroke="rgba(255,255,255,.055)" stroke-width="1">' +
          '<path d="M-10 42 Q 84 18 160 44 T 330 36"/>' +
          '<path d="M-10 70 Q 92 46 168 72 T 330 64"/>' +
          '<path d="M-10 100 Q 88 78 164 102 T 330 94"/>' +
          '<path d="M-10 132 Q 96 112 170 134 T 330 126"/>' +
          '<path d="M-10 162 Q 90 146 166 164 T 330 158"/>' +
        '</g>' +
        '<path d="M-6 150 Q 60 132 108 146 T 210 138 T 326 150" fill="none" stroke="#2f8f86" stroke-opacity=".30" stroke-width="9" stroke-linecap="round"/>' +
        (path ? '<path class="fm-path" d="' + path + '" fill="none" stroke="#ffd479" stroke-width="1.7" stroke-linecap="round" filter="url(#fmGlow)"/>' : '') +
        nodes +
      '</svg>';
    box.querySelectorAll('.fm-node').forEach(function (g) {
      g.addEventListener('click', function () {
        var id = g.dataset.id;
        var s = (stampSpots || []).filter(function (x) { return x.id === id; })[0];
        if (!s) return;
        if (favs.has(id)) openDetail(s.kind === 'surround' ? 'surround' : 'poi', s);
        else openStampSheet(s);
      });
    });
    var lc = $('fmLitCount'); if (lc) lc.textContent = lit.length;
    var tc = $('fmTotalCount'); if (tc) tc.textContent = list.length;
    var kinds = {};
    lit.forEach(function (s) { kinds[kindOf(s)] = 1; });
    var area = $('fmAreaPill'); if (area) area.textContent = Object.keys(kinds).length + ' 个片区';
    var km = 0;
    for (var i = 1; i < ordered.length; i++) km += fmHaversine(ordered[i - 1], ordered[i]);
    var stats = $('fmStats');
    if (stats) {
      stats.innerHTML =
        '<div class="fm-stat"><b>' + lit.length + '/' + list.length + '</b><span>点亮进度</span></div>' +
        '<div class="fm-stat"><b>' + (km >= 10 ? km.toFixed(0) : km.toFixed(1)) + ' km</b><span>足迹里程</span></div>' +
        '<div class="fm-stat"><b>' + Object.keys(kinds).length + '/4</b><span>覆盖片区</span></div>';
    }
  }

})();
