/* 鹊渠 · 景区导览图（真实地图 + 手绘标记） */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var map = null, layers = null, meLayer = null, activeKey = 'all', currentSheet = null, resizeBound = false;
  var COLORS = { sunrise: '#b08a45', sunset: '#9c3b2c', village: '#2c5342', surround: '#6b756d' };
  var KIND_BY_ID = {
    yajizhai: 'sunrise', laomadang: 'sunrise', changshi: 'sunrise',
    yueyashan: 'sunset', baguachong: 'sunset', jiulongpo: 'sunset',
    zhenglong: 'village', qinren: 'village', yaorenchong: 'village',
    meishanlonggong: 'surround', daxiongshan: 'surround', youxi: 'surround'
  };
  var KIND_LABEL = { sunrise: '日出机位', sunset: '日落机位', village: '古村慢游', surround: '周边' };
  var ROUTES = [
    { key: 'sunrise', ids: ['yajizhai', 'laomadang', 'changshi'], label: '日出线' },
    { key: 'sunset', ids: ['yueyashan', 'baguachong', 'jiulongpo'], label: '日落线' },
    { key: 'village', ids: ['zhenglong', 'qinren', 'yaorenchong'], label: '古村线' }
  ];
  var CHIPS = [['all', '全部'], ['sunrise', '日出线'], ['sunset', '日落线'], ['village', '古村线'], ['surround', '周边']];

  function hasCoord(s) {
    return !!s && typeof s.lng === 'number' && typeof s.lat === 'number' && isFinite(s.lng) && isFinite(s.lat);
  }
  function kindOf(s) {
    if (KIND_BY_ID[s.id]) return KIND_BY_ID[s.id];
    var t = (s.tags || []).join(' ') + ' ' + (s.bestTime || '');
    if (/日出|清晨|晨/.test(t)) return 'sunrise';
    if (/日落|傍晚|夕阳/.test(t)) return 'sunset';
    if (s.kind === 'surround') return 'surround';
    return 'village';
  }
  function shortName(s) { return String(s.name || '').replace('观景台', '').replace('梯田', ''); }
  function byId(id) { return (stampSpots || []).filter(function (s) { return s.id === id; })[0]; }
  function visibleSpots() {
    return (stampSpots || []).filter(function (s) { return activeKey === 'all' || kindOf(s) === activeKey; });
  }

  function tileSources() {
    return [
      { name: '高德路网', url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', sub: ['1', '2', '3', '4'] },
      { name: '腾讯路网', url: 'https://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={y}&styleid=1&scene=0&version=347', sub: ['0', '1', '2', '3'] },
      { name: 'OpenStreetMap', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', sub: ['a', 'b', 'c'] }
    ];
  }

  function attachTiles(L) {
    var sources = tileSources(), idx = 0, active = null, fails = 0;
    var badge = document.createElement('div');
    badge.className = 'guide-badge';
    badge.textContent = '路网示意 · 正在加载';
    $('guideMap').appendChild(badge);
    function next() {
      if (idx >= sources.length) { badge.textContent = '离线线路示意 · 瓦片暂不可用'; return; }
      var src = sources[idx];
      var layer = L.tileLayer(src.url, { subdomains: src.sub, maxZoom: 17, crossOrigin: false });
      fails = 0;
      layer.on('tileerror', function () {
        fails += 1;
        if (fails >= 4 && active) { layer.remove(); active = null; idx += 1; next(); }
      });
      layer.on('tileload', function () { badge.textContent = '© ' + src.name + ' · 导览示意'; });
      layer.addTo(map); active = layer;
      badge.textContent = '路网示意 · ' + src.name;
    }
    next();
  }

  async function initMap() {
    var L = await loadLeaflet();
    map = L.map('guideMap', { zoomControl: false, attributionControl: false, minZoom: 8, maxZoom: 17, zoomSnap: 0.5, zoomDelta: 0.5 });
    map.setView([27.6935, 110.959], 13);
    L.control.zoom({ position: 'topright' }).addTo(map);
    attachTiles(L);
    layers = L.layerGroup().addTo(map);
    map.on('click', function () { closeSheet(); });
    map.on('zoomend moveend', function () { setTimeout(declutterLabels, 60); });
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener('resize', function () {
        if (map && $('guideModal') && $('guideModal').classList.contains('open')) { map.invalidateSize(); }
      });
    }
    return L;
  }

  function iconFor(L, s, num, active) {
    var k = kindOf(s);
    return L.divIcon({
      className: 'gd-icon',
      html: '<div class="gd-marker kind-' + k + (active ? ' active' : '') + '">' +
        '<span class="gd-dot"><span>' + String(num).padStart(2, '0') + '</span></span>' +
        '<span class="gd-name">' + shortName(s) + '</span></div>',
      iconSize: [92, 62],
      iconAnchor: [46, 20]
    });
  }

  function renderChips() {
    var chips = $('guideFilters');
    if (!chips) return;
    chips.innerHTML = CHIPS.map(function (c) {
      return '<button class="guide-chip ' + (c[0] === activeKey ? 'active' : '') + '" data-k="' + c[0] + '">' + c[1] + '</button>';
    }).join('');
    chips.querySelectorAll('.guide-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        activeKey = b.dataset.k;
        if (map && layers) renderGuide(); else fallbackMap();
      });
    });
  }

  function renderOffmap() {
    var box = $('guideOffmap');
    if (!box) {
      box = document.createElement('button');
      box.className = 'guide-offmap';
      box.id = 'guideOffmap';
      $('guideMap').parentNode.appendChild(box);
    }
    var off = visibleSpots().filter(function (s) { return !hasCoord(s); })[0];
    if (!off) { box.style.display = 'none'; box.onclick = null; return; }
    box.style.display = 'inline-flex';
    box.innerHTML = '<span>' + shortName(off) + '</span><em>图外 · 吉庆镇</em>';
    box.onclick = function () {
      var i = (stampSpots || []).indexOf(off) + 1;
      openSheet(off, { getElement: function () { return null; } }, i);
    };
  }

  // 标记名互相压住、或压住别的编号时自动隐藏；放大或选中后名字会回来
  function declutterLabels() {
    var wrap = $('guideMap');
    if (!wrap) return;
    function overlap(a, b, gap) {
      return a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap;
    }
    var dots = Array.prototype.slice.call(wrap.querySelectorAll('.gd-marker')).map(function (m) {
      var d = m.querySelector('.gd-dot');
      return { m: m, r: d ? d.getBoundingClientRect() : null };
    }).filter(function (o) { return o.r; });
    var kept = [];
    Array.prototype.slice.call(wrap.querySelectorAll('.gd-name')).forEach(function (el) {
      el.classList.remove('name-hidden');
      var r = el.getBoundingClientRect();
      if (!r.width) return;
      var own = el.closest('.gd-marker');
      var hitDot = dots.some(function (o) { return o.m !== own && overlap(r, o.r, 2); });
      var hitName = kept.some(function (k) { return overlap(r, k, 3); });
      if (hitDot || hitName) el.classList.add('name-hidden'); else kept.push(r);
    });
  }

  function fitTo(list, singleZoom) {    if (!map || !list.length) return;
    var pts = list.filter(hasCoord).map(function (s) { return [s.lat, s.lng]; });
    if (!pts.length) return;
    var pad = window.innerWidth < 640 ? 26 : 64;
    if (pts.length === 1) map.setView(pts[0], singleZoom || 14);
    else map.fitBounds(pts, { padding: [pad, pad], maxZoom: 14 });
  }

  function renderGuide() {
    if (!map || !layers) return;
    var L = window.L;
    if (!L) return;
    layers.clearLayers();
    closeSheet();
    renderChips();
    renderOffmap();
    var visible = visibleSpots();

    // 路线：先画在标记下面（周边线只在周边筛选中出现，避免跨图长线）
    ROUTES.forEach(function (r) {
      if (activeKey !== 'all' && activeKey !== r.key) return;
      var pts = r.ids.map(byId).filter(hasCoord).map(function (s) { return [s.lat, s.lng]; });
      if (pts.length < 2) return;
      L.polyline(pts, { color: '#f7f4ec', weight: 7, opacity: 0.55 }).addTo(layers);
      L.polyline(pts, { color: COLORS[r.key], weight: 3, opacity: 0.95, dashArray: '7 9', lineCap: 'round' }).addTo(layers);
    });

    visible.filter(hasCoord).forEach(function (s) {
      var num = (stampSpots || []).indexOf(s) + 1;
      var marker = L.marker([s.lat, s.lng], { icon: iconFor(L, s, num, false), riseOnHover: true, zIndexOffset: 200 })
        .addTo(layers);
      marker.on('click', function () { openSheet(s, marker, num); });
      s.__marker = marker;
    });

    // 全部时只框选核心景区，避免被几十公里外的周边点位拉远
    var fitList = activeKey === 'all'
      ? visible.filter(function (s) { return kindOf(s) !== 'surround'; })
      : visible;
    if (fitList.length) fitTo(fitList, 13);
    setTimeout(declutterLabels, 340);
  }

  function openSheet(s, marker, num) {
    var L = window.L;
    currentSheet = s;
    document.querySelectorAll('.gd-marker').forEach(function (el) { el.classList.remove('active'); });
    if (marker && marker.getElement) {
      var el = marker.getElement();
      if (el) { var m = el.querySelector('.gd-marker'); if (m) m.classList.add('active'); }
    }
    var k = kindOf(s);
    var sheet = $('guideSheet');
    if (!sheet) return;
    sheet.innerHTML =
      '<button class="gs-close" id="gsClose">✕</button>' +
      '<div class="gs-media">' + (s.img ? '<img src="' + assetUrl(s.img) + '" alt="">' : '') + '</div>' +
      '<div class="gs-body">' +
        '<span class="gs-kicker">NO.' + String(num).padStart(2, '0') + ' · ' + KIND_LABEL[k] + '</span>' +
        '<h4>' + s.name + '</h4>' +
        '<p class="gs-meta">' + (s.bestTime ? '最佳 ' + s.bestTime : '') + '</p>' +
        '<p class="gs-desc">' + (s.desc || s.tip || '') + '</p>' +
        '<div class="gs-actions">' +
          '<button class="gs-btn" id="gsDetail">看点位详情</button>' +
          '<button class="gs-btn primary" id="gsPlan">排进行程</button>' +
        '</div>' +
      '</div>';
    sheet.classList.add('open');
    var img = sheet.querySelector('.gs-media img');
    if (img) img.onerror = function () { img.parentNode.style.display = 'none'; };
    $('gsClose').addEventListener('click', closeSheet);
    $('gsDetail').addEventListener('click', function () {
      closeGuide();
      setTimeout(function () { openDetail(s.kind === 'surround' ? 'surround' : 'poi', s); }, 140);
    });
    $('gsPlan').addEventListener('click', function () {
      var inp = $('input');
      if (inp) {
        inp.value = '把' + s.name + '排进行程，最好在' + (s.bestTime || '光线好的时段') + '前后';
        closeGuide(); inp.focus();
        toast('已放进输入框，点发送让鹊渠重排');
      }
    });
  }
  function closeSheet() {
    currentSheet = null;
    var sheet = $('guideSheet');
    if (sheet) sheet.classList.remove('open');
    document.querySelectorAll('.gd-marker').forEach(function (el) { el.classList.remove('active'); });
  }

  function fallbackMap() {
    var box = $('guideMap');
    renderChips();
    renderOffmap();
    if (!(stampSpots || []).length) {
      box.innerHTML = '<div class="guide-fallback"><div class="gfb-title">梯田导览</div><p>点位数据暂时没加载出来，请稍后重试。</p></div>';
      return;
    }
    box.innerHTML = '<div class="guide-fallback"><div class="gfb-title">梯田导览 · 离线示意</div><p>地图底图暂不可用，先按方位看点位。</p><div class="gfb-canvas" id="gfbCanvas"></div></div>';
    var canvas = $('gfbCanvas');
    var list = visibleSpots().filter(hasCoord);
    var lngs = list.map(function (s) { return s.lng; }), lats = list.map(function (s) { return s.lat; });
    var minLng = Math.min.apply(null, lngs), maxLng = Math.max.apply(null, lngs);
    var minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
    list.forEach(function (s, i) {
      var b = document.createElement('button');
      b.className = 'gd-marker kind-' + kindOf(s);
      b.style.left = (6 + (s.lng - minLng) / (maxLng - minLng || 1) * 84) + '%';
      b.style.top = (8 + (maxLat - s.lat) / (maxLat - minLat || 1) * 76) + '%';
      b.innerHTML = '<span class="gd-dot"><span>' + String((stampSpots || []).indexOf(s) + 1).padStart(2, '0') + '</span></span><span class="gd-name">' + shortName(s) + '</span>';
      b.addEventListener('click', function () { openSheet(s, { getElement: function () { return null; } }, (stampSpots || []).indexOf(s) + 1); });
      canvas.appendChild(b);
    });
  }

  function locateMe() {
    if (!navigator.geolocation) { toast('当前浏览器不支持定位'); return; }
    if (!map || !window.L) { toast('地图还没准备好'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var L = window.L;
      if (meLayer) meLayer.remove();
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      var icon = L.divIcon({ className: 'gd-icon', html: '<div class="gd-me"><i></i><span>你在这里</span></div>', iconSize: [60, 40], iconAnchor: [30, 20] });
      meLayer = L.layerGroup([
        L.circle([lat, lng], { radius: Math.min(800, pos.coords.accuracy || 400), color: '#2c6fa8', fillColor: '#2c6fa8', fillOpacity: 0.12, weight: 1 }).addTo(map),
        L.marker([lat, lng], { icon: icon, zIndexOffset: 600 }).addTo(map)
      ]).addTo(map);
      map.setView([lat, lng], 14);
    }, function () { toast('定位失败，请检查浏览器权限'); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  }

  function openGuide() {
    var modal = $('guideModal');
    modal.classList.add('open');
    ensureStampSpots().then(function () {
      if (!map) {
        initMap().then(function () {
          map.invalidateSize();
          renderGuide();
          setTimeout(function () { if (map) { map.invalidateSize(); renderGuide(); } }, 160);
        }).catch(function (e) {
          console.warn('[guide] 地图初始化失败，改用离线示意', e);
          fallbackMap();
        });
      } else {
        setTimeout(function () { map.invalidateSize(); renderGuide(); }, 80);
      }
    });
  }
  function closeGuide() {
    closeSheet();
    var modal = $('guideModal');
    if (modal) modal.classList.remove('open');
  }

  function bind() {
    var entry = $('guideEntry');
    if (entry) entry.addEventListener('click', openGuide);
    var close = $('guideClose');
    if (close) close.addEventListener('click', closeGuide);
    var modal = $('guideModal');
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeGuide(); });
    var loc = $('guideLocate');
    if (loc) loc.addEventListener('click', locateMe);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeGuide(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
