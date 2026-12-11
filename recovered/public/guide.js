/* 鹊渠 · 景区导览图（高德地图 + 手绘标记，Leaflet / 离线图兜底） */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var AMAP_KEY = '5aa1d635cf377d397c88f86d917b0a90';
  var engine = null, map = null, amapOverlays = [], leafletLayers = null, meOverlays = [], currentSheet = null, resizeBound = false, activeKey = 'all';
  var focusIds = null, focusLabel = '', focusDays = null;
  var trafficLayer = null, satLayer = null, roadNetLayer = null, is3D = false;
  var layerSheet = null, heatLayer = null, weatherTint = null, mapStyleMode = 'classic';
  var layerOn = { fav: false, heat: false, weather: false };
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
    var list = (stampSpots || []).filter(function (s) { return activeKey === 'all' || kindOf(s) === activeKey; });
    if (focusIds && focusIds.length) list = list.filter(function (s) { return focusIds.indexOf(s.id) >= 0; });
    return list;
  }
  /* ---------------- 地图加载 ---------------- */  var amapPromise = null;
  function loadAMap() {
    if (window.AMap && window.AMap.Map) return Promise.resolve(window.AMap);
    if (amapPromise) return amapPromise;
    amapPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://webapi.amap.com/maps?v=2.0&key=' + AMAP_KEY;
      s.onload = function () {
        if (window.AMap && window.AMap.Map) resolve(window.AMap);
        else reject(new Error('AMap 未就绪'));
      };
      s.onerror = function () { reject(new Error('AMap 脚本加载失败')); };
      document.head.appendChild(s);
      setTimeout(function () {
        if (window.AMap && window.AMap.Map) resolve(window.AMap);
        else reject(new Error('AMap 加载超时'));
      }, 12000);
    });
    return amapPromise;
  }

  function tileSources() {
    return [
      { name: '高德路网', url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', sub: ['1', '2', '3', '4'] },
      { name: '腾讯路网', url: 'https://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={y}&styleid=1&scene=0&version=347', sub: ['0', '1', '2', '3'] },
      { name: 'OpenStreetMap', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', sub: ['a', 'b', 'c'] }
    ];
  }

  function setBadge(text) {
    var badge = $('guideBadge');
    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'guide-badge';
      badge.id = 'guideBadge';
      $('guideMap').parentNode.appendChild(badge);
    }
    badge.textContent = text;
  }

  function addZoomCtl() {
    if ($('guideZoom')) return;
    var box = document.createElement('div');
    box.className = 'guide-zoom';
    box.id = 'guideZoom';
    box.innerHTML = '<button type="button" data-z="in" aria-label="放大">+</button><button type="button" data-z="out" aria-label="缩小">−</button>';
    $('guideMap').parentNode.appendChild(box);
    box.querySelector('[data-z="in"]').addEventListener('click', function () { map && map.zoomIn(); });
    box.querySelector('[data-z="out"]').addEventListener('click', function () { map && map.zoomOut(); });
  }

  function initAMap(AMap) {
    engine = 'amap';
    map = new AMap.Map('guideMap', {
      zoom: 13,
      center: [110.959, 27.6935],
      zooms: [8, 17],
      viewMode: '3D',
      mapStyle: 'amap://styles/whitesmoke',
      showLabel: true
    });
    map.on('click', function () { if (Date.now() < suppressMapClick) return; closeSheet(); closeLayerSheet(); });
    setBadge('© 高德地图 · 导览示意');
    addZoomCtl();
    addTools(AMap);
    try { map.addControl(new AMap.Scale()); } catch (e) {}
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener('resize', function () {
        if (map && $('guideModal') && $('guideModal').classList.contains('open')) {
          if (engine === 'amap') map.resize(); else map.invalidateSize();
        }
      });
    }
  }

  // 3D 视角 / 实时路况 / 卫星图
  function addTools(AMap) {
    if ($('guideTools')) return;
    var box = document.createElement('div');
    box.className = 'guide-tools';
    box.id = 'guideTools';
    box.innerHTML =
      '<button type="button" data-t="3d" title="3D 视角">3D</button>' +
      '<button type="button" data-t="traffic" title="实时路况">路况</button>' +
      '<button type="button" data-t="sat" title="卫星影像">卫星</button>' +
      '<button type="button" data-t="layer" title="图层">图层</button>';
    $('guideMap').parentNode.appendChild(box);
    box.querySelector('[data-t="3d"]').addEventListener('click', function () {
      if (!map) return;
      is3D = !is3D;
      if (is3D) {
        try {
          map.setStatus({ rotateEnable: true, pitchEnable: true });
          map.setPitch(52);
          map.setRotation(16);
        } catch (e) {}
        setTimeout(function () {
          var p = 0;
          try { p = map.getPitch(); } catch (e) {}
          if (p < 5) {
            // 终端不支持 WebGL 3D 时高德会自动退回 2D，这里同步按钮状态
            is3D = false;
            try { map.setPitch(0); map.setRotation(0); } catch (e) {}
            syncTools();
            toast('当前浏览器不支持 3D 视角，已保持平面地图');
          }
        }, 900);
      } else {
        try { map.setPitch(0); map.setRotation(0); } catch (e) {}
      }
      syncTools();
    });
    box.querySelector('[data-t="traffic"]').addEventListener('click', toggleTraffic);
    box.querySelector('[data-t="sat"]').addEventListener('click', toggleSat);
    box.querySelector('[data-t="layer"]').addEventListener('click', openLayerSheet);
  }

  function syncTools() {
    var box = $('guideTools');
    if (!box) return;
    box.querySelector('[data-t="3d"]').classList.toggle('active', is3D);
    box.querySelector('[data-t="traffic"]').classList.toggle('active', !!(trafficLayer && trafficLayer.getMap()));
    box.querySelector('[data-t="sat"]').classList.toggle('active', !!(satLayer && satLayer.getMap()));
    box.querySelector('[data-t="layer"]').classList.toggle('active', !!(layerSheet && layerSheet.classList.contains('open')));
    if (satLayer && satLayer.getMap()) setBadge('© 高德地图 · 卫星影像');
    else if (trafficLayer && trafficLayer.getMap()) setBadge('© 高德地图 · 实时路况');
    else setBadge('© 高德地图 · 导览示意');
  }

  /* ---------- 图层面板（学习高德「图层」：风格切换 + 路况/卫星/收藏/热力/天气） ---------- */
  function toggleTraffic() {
    if (!map) return;
    if (!trafficLayer) { trafficLayer = new window.AMap.TileLayer.Traffic({ autoRefresh: true, interval: 180, zIndex: 10 }); }
    var on = !trafficLayer.getMap();
    trafficLayer.setMap(on ? map : null);
    if (on) toast('已叠加实时路况 · 山区路段数据可能较少');
    syncTools(); syncLayerSheet();
  }
  function toggleSat() {
    if (!map) return;
    if (!satLayer) { satLayer = new window.AMap.TileLayer.Satellite({ zIndex: 5 }); roadNetLayer = new window.AMap.TileLayer.RoadNet({ zIndex: 6 }); }
    var on = !satLayer.getMap();
    satLayer.setMap(on ? map : null); roadNetLayer.setMap(on ? map : null);
    syncTools(); syncLayerSheet();
  }
  function toggleStyle(name) {
    if (engine !== 'amap' || !map) { toast('地图风格切换需高德地图'); return; }
    mapStyleMode = name;
    try { map.setMapStyle(name === 'dark' ? 'amap://styles/dark' : 'amap://styles/whitesmoke'); } catch (e) {}
    var shell = $('guideShell'); if (shell) shell.classList.toggle('guide-dark', name === 'dark');
    syncLayerSheet();
  }
  function applyFavHighlight(on) {
    var wrap = $('guideMap'); if (!wrap) return;
    var lit = typeof favs !== 'undefined' && favs;
    wrap.querySelectorAll('.gd-marker').forEach(function (m) {
      var id = m.dataset.id;
      m.classList.toggle('fav', !!on && !!lit && !!id && favs.has(id));
    });
  }
  window.guideRefreshFavs = applyFavHighlight;
  function toggleFavHighlight() {
    layerOn.fav = !layerOn.fav;
    applyFavHighlight(layerOn.fav);
    syncLayerSheet();
  }
  function ensureHeatLegend() {
    if ($('guideHeatLegend')) return;
    var body = document.querySelector('#guideModal .guide-body'); if (!body) return;
    var lg = document.createElement('div');
    lg.className = 'heat-legend'; lg.id = 'guideHeatLegend';
    lg.innerHTML = '<span class="hl-t hot">热</span><div class="hl-bar"></div><span class="hl-t cold">冷</span><span class="hl-cap">点亮热度</span>';
    body.appendChild(lg);
  }
  function toggleHeat() {
    if (engine !== 'amap' || !map) { toast('热力图需高德地图'); return; }
    layerOn.heat = !layerOn.heat;
    if (layerOn.heat) {
      var AMap = window.AMap;
      var lit = typeof favs !== 'undefined' && favs;
      var show = function () {
        if (!heatLayer) { heatLayer = new AMap.HeatMap(map, { radius: 40, opacity: [0, 0.8], gradient: { 0.35: '#35c0a0', 0.55: '#8fd14f', 0.75: '#f4d03f', 1.0: '#e8543d' } }); }
        var data = (stampSpots || []).filter(hasCoord).map(function (s) { return { lng: s.lng, lat: s.lat, count: (lit && lit.has(s.id)) ? 3 : 1 }; });
        heatLayer.setDataSet({ data: data, max: 3 });
        heatLayer.show();
      };
      if (AMap.HeatMap) show(); else AMap.plugin(['AMap.HeatMap'], show);
      ensureHeatLegend();
      var lg = $('guideHeatLegend'); if (lg) lg.style.display = 'flex';
    } else {
      if (heatLayer) heatLayer.hide();
      var lg2 = $('guideHeatLegend'); if (lg2) lg2.style.display = 'none';
    }
    syncLayerSheet();
  }
  // 天气图层：按实时天气在地图上叠加真实动效（晴出太阳、多云/阴出云、雾起雾带、雨落雨丝、雪飘雪）
  function renderWeatherFx() {
    if (!weatherTint) return;
    var w = weatherNow();
    var code = w && typeof w.code === 'number' ? w.code : null;
    var hr = new Date().getHours();
    var night = hr >= 19 || hr < 6;
    var clouds = 0, rain = 0, snow = 0, fog = 0, sun = false, dim = 0;
    if (code === 0 || code === 1) { sun = !night; clouds = night ? 0 : 1; }
    else if (code === 2) { sun = !night; clouds = 2; }
    else if (code === 3) { clouds = 4; dim = 0.12; }
    else if (code === 45 || code === 48) { fog = 3; dim = 0.06; }
    else if (code != null && code >= 71 && code <= 77) { clouds = 3; snow = 26; dim = 0.08; }
    else if (code != null && code >= 95) { clouds = 4; rain = 40; dim = 0.16; }
    else if (code != null && code >= 51 && code <= 99) { clouds = 3; rain = 30; dim = 0.12; }
    else { clouds = night ? 0 : 2; sun = !night; }
    var html = '';
    if (dim) html += '<div class="wx-dim" style="opacity:' + dim + '"></div>';
    if (night) html += '<div class="wx-night"></div>';
    if (sun) html += '<div class="wx-sun"></div>';
    for (var i = 0; i < clouds; i++) {
      var top = 30 + (i * 11) % 26;
      var scale = (0.7 + (i % 3) * 0.25).toFixed(2);
      var dur = 46 + i * 12;
      var delay = -i * 9;
      var op = (0.55 + (i % 2) * 0.2).toFixed(2);
      html += '<div class="wx-cloud" style="top:' + top + '%;animation-duration:' + dur + 's;animation-delay:' + delay + 's;opacity:' + op + ';transform:scale(' + scale + ')"></div>';
    }
    for (var f = 0; f < fog; f++) {
      html += '<div class="wx-fogband" style="top:' + (18 + f * 22) + '%;animation-duration:' + (16 + f * 6) + 's;animation-delay:' + (-f * 4) + 's"></div>';
    }
    if (rain) {
      var drops = '';
      for (var r = 0; r < rain; r++) {
        var left = (r * 37 % 100);
        var dur2 = (0.6 + (r % 5) * 0.12).toFixed(2);
        var delay2 = (-(r % 20) * 0.07).toFixed(2);
        drops += '<i class="wx-drop" style="left:' + left + '%;animation-duration:' + dur2 + 's;animation-delay:' + delay2 + 's"></i>';
      }
      html += '<div class="wx-rain">' + drops + '</div>';
    }
    if (snow) {
      var flakes = '';
      for (var s2 = 0; s2 < snow; s2++) {
        var left2 = (s2 * 53 % 100);
        var dur3 = (4 + (s2 % 6)).toFixed(1);
        var delay3 = (-(s2 % 12) * 0.5).toFixed(2);
        flakes += '<i class="wx-flake" style="left:' + left2 + '%;animation-duration:' + dur3 + 's;animation-delay:' + delay3 + 's"></i>';
      }
      html += '<div class="wx-snow">' + flakes + '</div>';
    }
    var label = w ? ((w.icon || '') + ' ' + (w.text || '')) : '天气';
    html += '<div class="wx-badge">' + label + ' · 天气图层</div>';
    weatherTint.innerHTML = html;
  }
  function toggleWeather() {
    var body = document.querySelector('#guideModal .guide-body');
    if (!body) return;
    if (!weatherTint) { weatherTint = document.createElement('div'); weatherTint.className = 'guide-weather-layer'; weatherTint.setAttribute('aria-hidden', 'true'); body.appendChild(weatherTint); }
    layerOn.weather = !layerOn.weather;
    if (layerOn.weather) { renderWeatherFx(); weatherTint.style.display = 'block'; }
    else { weatherTint.style.display = 'none'; weatherTint.innerHTML = ''; }
    syncLayerSheet();
  }
  function closeLayerSheet() { if (layerSheet) layerSheet.classList.remove('open'); syncTools(); }
  function openLayerSheet() {
    if (layerSheet) { layerSheet.classList.add('open'); syncLayerSheet(); syncTools(); return; }
    var body = document.querySelector('#guideModal .guide-body');
    if (!body) return;
    var sheet = document.createElement('div');
    sheet.className = 'guide-layer-sheet';
    sheet.id = 'guideLayerSheet';
    sheet.innerHTML =
      '<div class="gls-head"><b>图层</b><button class="gls-close" id="glsClose" aria-label="关闭">✕</button></div>' +
      '<div class="gls-section"><span class="gls-label">地图风格</span>' +
        '<div class="gls-seg"><button data-style="classic" class="active">经典</button><button data-style="dark">深色</button></div></div>' +
      '<div class="gls-section"><span class="gls-label">地图显示</span>' +
        '<div class="gls-grid">' +
          '<button data-layer="traffic"><span class="gls-ic">🛣</span><span>路况</span></button>' +
          '<button data-layer="sat"><span class="gls-ic">🛰</span><span>卫星</span></button>' +
          '<button data-layer="fav"><span class="gls-ic">⭐</span><span>我的收藏</span></button>' +
          '<button data-layer="heat"><span class="gls-ic">🔥</span><span>热力</span></button>' +
          '<button data-layer="weather"><span class="gls-ic">🌤</span><span>天气</span></button>' +
        '</div></div>';
    body.appendChild(sheet);
    layerSheet = sheet;
    sheet.querySelector('#glsClose').addEventListener('click', closeLayerSheet);
    sheet.querySelector('.gls-seg').addEventListener('click', function (e) {
      var b = e.target.closest('[data-style]'); if (!b) return;
      sheet.querySelectorAll('.gls-seg button').forEach(function (x) { x.classList.toggle('active', x === b); });
      toggleStyle(b.dataset.style);
    });
    sheet.querySelector('.gls-grid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-layer]'); if (!b) return;
      var k = b.dataset.layer;
      if (k === 'traffic') toggleTraffic();
      else if (k === 'sat') toggleSat();
      else if (k === 'fav') toggleFavHighlight();
      else if (k === 'heat') toggleHeat();
      else if (k === 'weather') toggleWeather();
    });
    sheet.classList.add('open');
    syncLayerSheet(); syncTools();
  }
  function syncLayerSheet() {
    if (!layerSheet) return;
    layerSheet.querySelectorAll('.gls-seg button').forEach(function (b) { b.classList.toggle('active', b.dataset.style === mapStyleMode); });
    var active = {
      traffic: !!(trafficLayer && trafficLayer.getMap()),
      sat: !!(satLayer && satLayer.getMap()),
      fav: layerOn.fav, heat: layerOn.heat, weather: layerOn.weather
    };
    layerSheet.querySelectorAll('.gls-grid button').forEach(function (b) {
      b.classList.toggle('active', !!active[b.dataset.layer]);
    });
  }

  function initLeaflet(L) {
    engine = 'leaflet';
    var box = $('guideMap');
    box.innerHTML = '';
    var tools = $('guideTools'); if (tools) tools.style.display = 'none';
    var zoomBox = $('guideZoom'); if (zoomBox) zoomBox.style.display = 'none';
    map = L.map('guideMap', { zoomControl: false, attributionControl: false, minZoom: 8, maxZoom: 17, zoomSnap: 0.5, zoomDelta: 0.5 });
    map.setView([27.6935, 110.959], 13);
    L.control.zoom({ position: 'topright' }).addTo(map);
    // 瓦片源依次兜底
    var sources = tileSources(), idx = 0, active = null, fails = 0;
    function next() {
      if (idx >= sources.length) { setBadge('离线线路示意 · 瓦片暂不可用'); return; }
      var src = sources[idx];
      var layer = L.tileLayer(src.url, { subdomains: src.sub, maxZoom: 17, crossOrigin: false });
      fails = 0;
      layer.on('tileerror', function () {
        fails += 1;
        if (fails >= 4 && active) { layer.remove(); active = null; idx += 1; next(); }
      });
      layer.on('tileload', function () { setBadge('© ' + src.name + ' · 导览示意'); });
      layer.addTo(map); active = layer;
      setBadge('路网示意 · ' + src.name);
    }
    next();
    leafletLayers = L.layerGroup().addTo(map);
    map.on('click', function () { if (Date.now() < suppressMapClick) return; closeSheet(); closeLayerSheet(); });
    map.on('zoomend moveend', function () { setTimeout(declutterLabels, 60); });
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener('resize', function () {
        if (map && $('guideModal') && $('guideModal').classList.contains('open')) map.invalidateSize();
      });
    }
  }

  async function initMap() {
    try {
      var AMap = await loadAMap();
      initAMap(AMap);
      return;
    } catch (e) {
      console.warn('[guide] 高德地图不可用，改用 Leaflet', e);
    }
    var L = await loadLeaflet();
    initLeaflet(L);
  }

  /* ---------------- 渲染 ---------------- */
  function clearOverlays() {
    if (engine === 'amap') {
      if (map && amapOverlays.length) map.remove(amapOverlays);
      amapOverlays = [];
    } else if (leafletLayers) {
      leafletLayers.clearLayers();
    }
  }

  function drawRoute(spots, color) {
    if (spots.length < 2) return;
    if (engine === 'amap') {
      var path = spots.map(function (s) { return [s.lng, s.lat]; });
      amapOverlays.push(new window.AMap.Polyline({ path: path, strokeColor: '#f7f4ec', strokeWeight: 7, strokeOpacity: 0.55, lineJoin: 'round', map: map }));
      amapOverlays.push(new window.AMap.Polyline({ path: path, strokeColor: color, strokeWeight: 3, strokeOpacity: 0.95, strokeStyle: 'dashed', strokeDasharray: [7, 9], lineJoin: 'round', map: map }));
    } else {
      var pts = spots.map(function (s) { return [s.lat, s.lng]; });
      window.L.polyline(pts, { color: '#f7f4ec', weight: 7, opacity: 0.55 }).addTo(leafletLayers);
      window.L.polyline(pts, { color: color, weight: 3, opacity: 0.95, dashArray: '7 9', lineCap: 'round' }).addTo(leafletLayers);
    }
  }

  function pickFromMap(s, el, num) {
    suppressMapClick = Date.now() + 450;
    pickedId = s.id;
    renderSunbar();
    openSheet(s, el, num);
  }

  function markerEl(s, num) {
    var el = document.createElement('div');
    el.className = 'gd-marker kind-' + kindOf(s) + (hotIds.indexOf(s.id) >= 0 ? ' hot' : '');
    el.dataset.id = s.id;
    el.innerHTML =
      '<span class="gd-dot"><span>' + String(num).padStart(2, '0') + '</span></span>' +
      '<span class="gd-name">' + shortName(s) + '</span>';
    return el;
  }

  function addSpotMarker(s, num) {
    if (engine === 'amap') {
      var wrap = document.createElement('div');
      wrap.className = 'gd-icon-wrap';
      wrap.appendChild(markerEl(s, num));
      var mk = new window.AMap.Marker({
        position: [s.lng, s.lat],
        content: wrap,
        offset: new window.AMap.Pixel(-46, -20),
        zIndex: 200,
        extData: { id: s.id }
      });
      mk.on('click', function () { pickFromMap(s, wrap.querySelector('.gd-marker'), num); });
      wrap.addEventListener('click', function (e) { e.stopPropagation(); pickFromMap(s, wrap.querySelector('.gd-marker'), num); });
      mk.setMap(map);
      amapOverlays.push(mk);
      s.__mk = mk;
    } else {
      var L = window.L;
      var marker = L.marker([s.lat, s.lng], {
        icon: L.divIcon({
          className: 'gd-icon',
          html: '<div class="gd-marker kind-' + kindOf(s) + (hotIds.indexOf(s.id) >= 0 ? ' hot' : '') + '" data-id="' + s.id + '">' +
            '<span class="gd-dot"><span>' + String(num).padStart(2, '0') + '</span></span>' +
            '<span class="gd-name">' + shortName(s) + '</span></div>',
          iconSize: [92, 62],
          iconAnchor: [46, 20]
        }),
        riseOnHover: true,
        zIndexOffset: 200
      }).addTo(leafletLayers);
      marker.on('click', function () {
        var host = marker.getElement();
        pickFromMap(s, host ? host.querySelector('.gd-marker') : null, num);
      });
      s.__mk = marker;
    }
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

  function renderChips() {
    var chips = $('guideFilters');
    if (!chips) return;
    if (focusIds && focusIds.length) {
      chips.innerHTML =
        '<button class="guide-chip active" type="button">' + (focusLabel || '人群线路') + '</button>' +
        '<button class="guide-chip" type="button" data-k="__all">全部点位</button>';
      chips.querySelector('[data-k="__all"]').addEventListener('click', function () {
        focusIds = null; focusLabel = ''; focusDays = null; activeKey = 'all';
        if (map) renderGuide(); else fallbackMap();
      });
      return;
    }
    chips.innerHTML = CHIPS.map(function (c) {
      return '<button class="guide-chip ' + (c[0] === activeKey ? 'active' : '') + '" data-k="' + c[0] + '">' + c[1] + '</button>';
    }).join('');
    chips.querySelectorAll('.guide-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        activeKey = b.dataset.k;
        if (map) renderGuide(); else fallbackMap();
      });
    });
  }

  /* ---------------- 日光罗盘：当前时刻 + 按天气推荐机位 ---------------- */
  var SUN_TABLE = [[7,30,18,5],[7,15,18,28],[6,50,18,48],[6,22,19,8],[5,58,19,24],[5,46,19,34],[5,52,19,32],[6,8,19,14],[6,22,18,50],[6,42,18,22],[7,2,17,58],[7,16,17,50]];
  var sunTimer = null;
  var sunWxTimer = null;
  var hotIds = [];
  var pickedId = null;
  var suppressMapClick = 0;
  function sunRange(now) {
    var t = SUN_TABLE[now.getMonth()] || SUN_TABLE[11];
    return { rise: t[0] * 60 + t[1], set: t[2] * 60 + t[3] };
  }
  function fmtMin(m) {
    m = Math.max(0, Math.round(m));
    return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
  }
  function weatherNow() { return (typeof liveWeather !== 'undefined' && liveWeather) || null; }
  function recommendNow() {
    var now = new Date(), m = now.getHours() * 60 + now.getMinutes(), sr = sunRange(now);
    var w = weatherNow(), text = w ? w.text : '';
    var ids, tag, cta = '此刻去';
    if (m >= sr.set + 40 || m < sr.rise - 40) {
      ids = ['yajizhai']; cta = m >= sr.set + 40 ? '明早去' : '天亮去';
      tag = m >= sr.set + 40 ? '夜深 · 明早日出' : '天亮前 · 去占位';
    } else if (/雨|雪|雷/.test(text)) { ids = ['meishanlonggong', 'zhenglong', 'qinren', 'yaorenchong']; tag = '雨天转室内'; }
    else if (/雾/.test(text)) { ids = ['yajizhai', 'laomadang', 'changshi']; tag = '雾天守云海'; }
    else if (m < sr.rise + 50) { ids = ['yajizhai', 'laomadang', 'changshi']; tag = '日出金光'; }
    else if (m > sr.set - 80) { ids = ['yueyashan', 'baguachong', 'jiulongpo']; tag = '日落黄金光'; }
    else { ids = ['yueyashan', 'baguachong', 'zhenglong']; tag = '午后慢游'; }
    var spot = ids.map(byId).filter(Boolean)[0] || null;
    return { spot: spot, ids: ids, tag: tag, cta: cta, m: m, sr: sr, w: w };
  }
  function arcPoint(t) {
    var p0 = { x: 8, y: 50 }, p1 = { x: 56, y: -14 }, p2 = { x: 104, y: 50 };
    var u = 1 - t;
    return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y };
  }
  function renderSunbar() {
    var box = $('guideSunbar');
    if (!box) return;
    var rec = recommendNow(), sr = rec.sr;
    hotIds = rec.ids.filter(byId);
    var t = Math.min(1, Math.max(0, (rec.m - sr.rise) / Math.max(1, sr.set - sr.rise)));
    var pt = arcPoint(t), w = rec.w;
    var wTxt = w ? (w.icon + ' ' + w.text + ' ' + w.t + '°') : '天气加载中';
    var lineSel = activeKey === 'all' ? null : (stampSpots || []).filter(function (s) { return kindOf(s) === activeKey && hasCoord(s); }).slice(0, 3);
    var pickIds = lineSel ? lineSel.map(function (s) { return s.id; }) : rec.ids;
    var pickTag = lineSel ? (KIND_LABEL[activeKey] || '本线') : rec.tag;
    var pickCta = lineSel ? '本线' : rec.cta;
    var picks = pickIds.map(byId).filter(Boolean);
    var sel = picks.filter(function (p) { return p.id === pickedId; })[0] || (lineSel ? picks[0] : rec.spot) || picks[0] || null;
    var pv = pickedId ? byId(pickedId) : null;
    if (pv && activeKey === 'all' && !picks.some(function (p) { return p.id === pv.id; })) { picks = [pv].concat(picks); sel = pv; }
    var pickHtml = picks.map(function (p) {
      return '<button type="button" class="gsb-pick' + (sel && p.id === sel.id ? ' active' : '') + '" data-id="' + p.id + '">' + shortName(p) + '</button>';
    }).join('');    box.innerHTML =
      '<div class="gsb-top">' +
        '<div class="gsb-arc"><svg viewBox="0 0 112 62" aria-hidden="true">' +
          '<path d="M8 50 Q56 -14 104 50" fill="none" stroke="rgba(22,56,43,.18)" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M8 50 Q56 -14 104 50" fill="none" stroke="#c9a25e" stroke-width="2.4" stroke-linecap="round" pathLength="100" stroke-dasharray="' + (t * 100).toFixed(1) + ' 100"/>' +
          '<circle cx="' + pt.x.toFixed(1) + '" cy="' + Math.max(pt.y, 6.5).toFixed(1) + '" r="4.6" fill="#b08a45" stroke="#f7f4ec" stroke-width="1.6"/>' +
          '<text x="8" y="60" text-anchor="start" class="gsb-t">' + fmtMin(sr.rise) + '</text>' +
          '<text x="104" y="60" text-anchor="end" class="gsb-t">' + fmtMin(sr.set) + '</text>' +
        '</svg></div>' +
        '<div class="gsb-info">' +
          '<div class="gsb-now"><b>' + fmtMin(rec.m) + '</b><span>' + wTxt + '</span></div>' +
          '<div class="gsb-now gsb-hint"><i>' + pickTag + '</i><em>' + (lineSel ? '' : '· 顺光时段') + '</em></div>' +
        '</div>' +
      '</div>' +
      (pickHtml ? '<div class="gsb-picks"><span class="gsb-tag">' + pickCta + '</span>' + pickHtml + '</div>' : '');
    box.querySelectorAll('.gsb-pick').forEach(function (b) {
      b.addEventListener('click', function () { focusSpot(byId(b.dataset.id)); });
    });
    if (!sunTimer) sunTimer = setInterval(function () {
      var m = $('guideModal');
      if (m && m.classList.contains('open')) { renderSunbar(); if (layerOn.weather) renderWeatherFx(); }
    }, 60000);
    if (!w && !sunWxTimer) sunWxTimer = setTimeout(function () {
      sunWxTimer = null;
      var m = $('guideModal');
      if (m && m.classList.contains('open')) renderSunbar();
    }, 2500);
  }
  function focusSpot(s) {
    if (!s) return;
    var num = (stampSpots || []).indexOf(s) + 1;
    pickedId = s.id;
    renderSunbar();
    if (!map) { openSheet(s, null, num); return; }
    if (activeKey !== 'all' && kindOf(s) !== activeKey) { activeKey = 'all'; renderGuide(); }
    setTimeout(function () {
      if (!map) return;
      if (engine === 'amap') map.setZoomAndCenter(15, [s.lng, s.lat]);
      else map.setView([s.lat, s.lng], 15);
      setTimeout(function () { openSheet(s, null, num); }, 420);
    }, 80);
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
    if (off) {
      box.style.display = 'inline-flex';
      box.innerHTML = '<span>' + shortName(off) + '</span><em>图外 · 吉庆镇</em>';
      box.onclick = function () {
        var i = (stampSpots || []).indexOf(off) + 1;
        openSheet(off, null, i);
      };
      return;
    }
    var far = (stampSpots || []).filter(function (s) { return kindOf(s) === 'surround' && hasCoord(s); });
    if (!focusIds && activeKey === 'all' && far.length) {
      box.style.display = 'inline-flex';
      box.innerHTML = '<span>周边 ' + far.length + ' 处</span><em>另见图幅</em>';
      box.onclick = function () { activeKey = 'surround'; renderGuide(); };
      return;
    }
    box.style.display = 'none';
    box.onclick = null;
  }

  function fitToSpots(list) {
    if (!map || !list.length) return;
    var valid = list.filter(hasCoord);
    if (!valid.length) return;
    var pad = window.innerWidth < 640 ? 26 : 64;
    var padTop = (focusIds && focusIds.length) ? (window.innerWidth < 640 ? 92 : 108) : pad;
    if (engine === 'amap') {
      if (valid.length === 1) { map.setZoomAndCenter(14, [valid[0].lng, valid[0].lat]); return; }
      var ovs = valid.map(function (s) { return s.__mk; }).filter(Boolean);
      if (ovs.length) map.setFitView(ovs, false, [padTop, pad, pad, pad], 14);
    } else {
      var pts = valid.map(function (s) { return [s.lat, s.lng]; });
      if (pts.length === 1) map.setView(pts[0], 14);
      else map.fitBounds(pts, { paddingTopLeft: [pad, padTop], paddingBottomRight: [pad, pad], maxZoom: 14 });
    }
  }

  function renderGuide() {
    if (!map) return;
    clearOverlays();
    closeSheet();
    renderChips();
    renderSunbar();
    renderOffmap();
    var visible = visibleSpots();

    // 路线先画，压在标记下面；人群线路按天分色，Day1 墨绿 / Day2 朱砂
    if (focusIds && focusIds.length) {
      if (focusDays && focusDays.length) {
        focusDays.forEach(function (ids, i) {
          drawRoute(ids.map(byId).filter(hasCoord), i ? '#9c3b2c' : '#2c5342');
        });
      } else {
        drawRoute(focusIds.map(byId).filter(hasCoord), '#9c3b2c');
      }
    } else {
      ROUTES.forEach(function (r) {
        if (activeKey !== 'all' && activeKey !== r.key) return;
        var pts = r.ids.map(byId).filter(hasCoord);
        drawRoute(pts, COLORS[r.key]);
      });
    }

    visible.filter(hasCoord).forEach(function (s) {
      var num = (focusIds && focusIds.length) ? (focusIds.indexOf(s.id) + 1) : ((stampSpots || []).indexOf(s) + 1);
      addSpotMarker(s, num);
    });

    // 全部时只框选核心景区，避免被几十公里外的周边点位拉远
    var fitList = (focusIds && focusIds.length)
      ? visible
      : (activeKey === 'all' ? visible.filter(function (s) { return kindOf(s) !== 'surround'; }) : visible);
    fitToSpots(fitList);
    setTimeout(function () { declutterLabels(); applyFavHighlight(layerOn.fav); }, 340);
  }

  /* ---------------- 点位卡 ---------------- */
  function isMobile() { return /Android|iPhone|iPad|iPod|HarmonyOS|Mobile/i.test(navigator.userAgent); }
  function navUrl(s) {
    return 'https://uri.amap.com/navigation?to=' + s.lng + ',' + s.lat + ',' + encodeURIComponent(shortName(s)) +
      '&mode=car&policy=1&src=quequ&coordinate=gaode' + (isMobile() ? '&callnative=1' : '');
  }
  function openSheet(s, el, num) {
    currentSheet = s;
    window.__dhCurrentSpot = s;
    document.querySelectorAll('#guideMap .gd-marker').forEach(function (n) { n.classList.remove('active'); });
    if (el) el.classList.add('active');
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
          '<button class="gs-btn" id="gsDetail">详情</button>' +
          (hasCoord(s) ? '<a class="gs-btn" id="gsNav" target="_blank" rel="noopener" href="' + navUrl(s) + '">导航</a>' : '') +
          (hasCoord(s) ? '<button class="gs-btn" id="gsTaxi">打车</button>' : '') +
          '<button class="gs-btn primary" id="gsPlan">排进行程</button>' +
        '</div>' +
        '<p class="gs-note">' + (hasCoord(s) ? '山区网约车较少，打车建议提前联系民宿安排接送或包车。' : '该点位在核心图幅外，建议自驾或包车前往。') + '</p>' +
      '</div>';
    sheet.classList.add('open');
    try { document.dispatchEvent(new CustomEvent('dh:spot-open', { detail: s })); } catch (e) {}
    var img = sheet.querySelector('.gs-media img');
    if (img) img.onerror = function () { img.parentNode.style.display = 'none'; };
    $('gsClose').addEventListener('click', closeSheet);
    $('gsDetail').addEventListener('click', function () {
      closeGuide();
      setTimeout(function () { openDetail(s.kind === 'surround' ? 'surround' : 'poi', s); }, 140);
    });
    var taxi = $('gsTaxi');
    if (taxi) taxi.addEventListener('click', function () {
      window.open(navUrl(s), '_blank', 'noopener');
      toast('已打开高德路线 · 点「打车」即可叫车；山区车少，建议提前约包车');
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
    document.querySelectorAll('#guideMap .gd-marker').forEach(function (el) { el.classList.remove('active'); });
  }

  /* ---------------- 离线示意 ---------------- */
  function fallbackMap() {
    var box = $('guideMap');
    engine = null;
    var z = $('guideZoom');
    if (z) z.style.display = 'none';
    var tools = $('guideTools');
    if (tools) tools.style.display = 'none';
    renderChips();
    renderSunbar();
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
    list.forEach(function (s) {
      var b = document.createElement('button');
      b.className = 'gd-marker kind-' + kindOf(s);
      b.dataset.id = s.id;
      b.style.left = (6 + (s.lng - minLng) / (maxLng - minLng || 1) * 84) + '%';
      b.style.top = (8 + (maxLat - s.lat) / (maxLat - minLat || 1) * 76) + '%';
      b.innerHTML = '<span class="gd-dot"><span>' + String((stampSpots || []).indexOf(s) + 1).padStart(2, '0') + '</span></span><span class="gd-name">' + shortName(s) + '</span>';
      b.addEventListener('click', function () { openSheet(s, null, (stampSpots || []).indexOf(s) + 1); });
      canvas.appendChild(b);
    });
  }

  /* ---------------- 定位 ---------------- */
  function locateMe() {
    if (!navigator.geolocation) { toast('当前浏览器不支持定位'); return; }
    if (!map) { toast('地图还没准备好'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      if (map && meOverlays.length) { if (engine === 'amap') map.remove(meOverlays); meOverlays = []; }
      if (engine === 'amap') {
        var AMap = window.AMap;
        var wrap = document.createElement('div');
        wrap.className = 'gd-me';
        wrap.innerHTML = '<i></i><span>你在这里</span>';
        var circ = new AMap.Circle({
          center: [lng, lat], radius: Math.min(800, pos.coords.accuracy || 400),
          strokeColor: '#2c6fa8', strokeWeight: 1, fillColor: '#2c6fa8', fillOpacity: 0.12, map: map
        });
        var mk = new AMap.Marker({ position: [lng, lat], content: wrap, offset: new AMap.Pixel(-30, -20), zIndex: 600, map: map });
        meOverlays = [circ, mk];
        map.setZoomAndCenter(14, [lng, lat]);
      } else {
        var L = window.L;
        if (meOverlays.length) meOverlays.forEach(function (o) { o.remove(); });
        meOverlays = [
          L.circle([lat, lng], { radius: Math.min(800, pos.coords.accuracy || 400), color: '#2c6fa8', fillColor: '#2c6fa8', fillOpacity: 0.12, weight: 1 }).addTo(map),
          L.marker([lat, lng], {
            icon: L.divIcon({ className: 'gd-icon', html: '<div class="gd-me"><i></i><span>你在这里</span></div>', iconSize: [60, 40], iconAnchor: [30, 20] }),
            zIndexOffset: 600
          }).addTo(map)
        ];
        map.setView([lat, lng], 14);
      }
    }, function () { toast('定位失败，请检查浏览器权限'); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  }

  /* ---------------- 开关 ---------------- */
  function openGuide(opts) {
    if (!opts || !opts.focus) { focusIds = null; focusLabel = ''; focusDays = null; }
    var modal = $('guideModal');
    modal.classList.add('open');
    ensureStampSpots().then(function () {
      if (!map) {
        initMap().then(function () {
          if (engine === 'amap') map.resize(); else map.invalidateSize();
          renderGuide();
          setTimeout(function () {
            if (!map) return;
            if (engine === 'amap') map.resize(); else map.invalidateSize();
            renderGuide();
          }, 180);
        }).catch(function (e) {
          console.warn('[guide] 地图初始化失败，改用离线示意', e);
          fallbackMap();
        });
      } else {
        setTimeout(function () {
          if (engine === 'amap') map.resize(); else map.invalidateSize();
          renderGuide();
        }, 80);
      }
    });
  }
  function closeGuide() {
    closeSheet();
    closeLayerSheet();
    var modal = $('guideModal');
    if (modal) modal.classList.remove('open');
  }
  // 人群方案「地图看线路」：只显示该方案的 POI，并按天分色连线
  window.openGuideSpots = function (ids, label, dayIds) {
    focusIds = (ids || []).slice();
    focusLabel = label || '人群线路';
    focusDays = Array.isArray(dayIds) && dayIds.length ? dayIds : null;
    activeKey = 'all';
    openGuide({ focus: true });
  };

  // 全景导览 · 高德 3D 实景：打开导览地图并切到高俯仰 + 卫星 + 3D 楼块
  window.openGuide3D = function () {
    openGuide({ focus: false });
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (!map) { if (tries >= 40) clearInterval(iv); return; }
      clearInterval(iv);
      if (engine === 'amap') {
        var AMap = window.AMap;
        try { map.setStatus({ rotateEnable: true, pitchEnable: true }); map.setPitch(58); map.setRotation(18); is3D = true; } catch (e) {}
        try { map.setFeatures(['bg', 'road', 'building', 'point']); } catch (e) {}
        if (!satLayer) { satLayer = new AMap.TileLayer.Satellite({ zIndex: 5 }); roadNetLayer = new AMap.TileLayer.RoadNet({ zIndex: 6 }); }
        satLayer.setMap(map); roadNetLayer.setMap(map);
        map.setZoomAndCenter(15.6, [110.942, 27.708]);
        syncTools();
        setTimeout(function () {
          try { if (map.getPitch && map.getPitch() < 5) { is3D = false; map.setPitch(0); map.setRotation(0); syncTools(); } } catch (e) {}
        }, 900);
        toast('已进入高德 3D 实景 · 双指可旋转 / 俯仰');
      } else {
        toast('已打开导览地图 · 3D 实景需高德地图');
      }
    }, 220);
  };

  function bind() {
    var entry = $('guideEntry');
    if (entry) entry.addEventListener('click', openGuide);
    var close = $('guideClose');
    if (close) close.addEventListener('click', closeGuide);
    var modal = $('guideModal');
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeGuide(); });
    var loc = $('guideLocate');
    if (loc) loc.addEventListener('click', locateMe);
    var pano = $('guidePanoPill');
    if (pano) pano.addEventListener('click', function () {
      if (typeof window.openPano360 === 'function') window.openPano360();
      else toast('全景实景加载中，稍后再试');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeGuide(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
