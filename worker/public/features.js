/* 鹊渠 · 增值模块：此刻出片卡 / 电子集章册 / 行程海报导出 */
(function () {
  'use strict';

  var deliverBox = document.getElementById('deliverBox');
  var SERIF = '"Noto Serif SC","Source Han Serif SC","Songti SC",STSong,serif';
  var MONO = 'Menlo,Consolas,"Liberation Mono",monospace';
  var SANS = '-apple-system,"PingFang SC","Microsoft YaHei",sans-serif';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtDate(d) { d = d || new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }
  function fmtClock(d) { return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

  var toastTimer = null;
  function toast(msg) {
    var old = document.querySelector('.qq-toast');
    if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'qq-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 2600);
  }

  /* =========================================================
     点位资料（集章册与出片卡共用，离线可用）
     ========================================================= */
  var SPOTS = [
    { id:'yajizhai', name:'丫髻寨观景台', short:'丫髻寨', motif:'髻', line:'云海在脚下翻涌', category:'观景台', bestTime:'清晨 5:30—7:00', tags:['日出','云海','晨雾','全景'], lng:110.9742, lat:27.6981, img:'./assets/scenic/sunrise.jpg', desc:'景区海拔较高的日出机位之一（约 1200 米），清晨云雾缠绕田垄、远山如黛，是拍“日出云海”的黄金点位。', tip:'日出前 30 分钟到位占位，穿浅色衣物更出片。' },
    { id:'laomadang', name:'老马凼观景台', short:'老马凼', motif:'凼', line:'等一场山脊日出', category:'观景台', bestTime:'清晨 6:00 前后', tags:['日出','全景','航拍'], lng:110.9755, lat:27.6946, img:'./assets/scenic/aerial.jpg', desc:'俯瞰整片梯田壮阔风光的绝佳机位，太阳跃出山脊时云海被染成橙红金黄，无人机视角更震撼。', tip:'与丫髻寨同为日出线，按住宿位置二选一。' },
    { id:'yaorenchong', name:'瑶人冲观景台', short:'瑶人冲', motif:'瑶', line:'梯田与远山层叠', category:'观景台', bestTime:'上午 / 午后侧光', tags:['大场景','瑶寨遗迹','梯田肌理'], lng:110.9523, lat:27.7059, img:'./assets/scenic/morning.jpg', desc:'视野开阔，可拍梯田与远山层叠的大场景；附近保留瑶族古寨遗迹与原始灌溉渠小道。', tip:'适合午后侧光拍摄田垄肌理。' },
    { id:'baguachong', name:'八卦冲观景台', short:'八卦冲', motif:'卦', line:'八卦田最是精致', category:'观景台', bestTime:'下午至日落', tags:['八卦阵型','局部特写','日落'], lng:110.9509, lat:27.6976, img:'./assets/scenic/terrace.jpg', desc:'梯田呈八卦状层层延展，是景区最精致的机位之一；傍晚光影流转，氛围感强。', tip:'适合拍局部特写与田园人像，可安排在日落前。' },
    { id:'yueyashan', name:'月牙山观景台', short:'月牙山', motif:'月', line:'田垄弯成一弯月', category:'观景台', bestTime:'下午顺光', tags:['曲线','线条感','顺光'], lng:110.9648, lat:27.6872, img:'./assets/scenic/green.jpg', desc:'梯田弧度如月牙般舒展，田垄排序如等高线，适合下午顺光拍摄梯田曲线。', tip:'附近有民宿，方便傍晚与次日清晨往返。' },
    { id:'jiulongpo', name:'九龙坡观景台', short:'九龙坡', motif:'龙', line:'龙鳞曲线抱村落', category:'观景台', bestTime:'傍晚', tags:['龙鳞曲线','村落同框','日落'], lng:110.9538, lat:27.6841, img:'./assets/scenic/autumn.jpg', desc:'层叠梯田曲线如龙鳞，可拍摄村落与梯田同框画面；傍晚夕阳染红梯田。', tip:'与八卦冲二选一作为日落点。' },
    { id:'zhenglong', name:'正龙古村', short:'正龙古村', motif:'正', line:'石板巷里的烟火', category:'古村', bestTime:'上午 / 傍晚', tags:['古民居','民俗','慢生活'], lng:110.9036, lat:27.6769, img:'./assets/scenic/village2.jpg', desc:'保存较为完整的梅山古民居村落，石板巷、老屋与梯田相映，可感受山里田园烟火气。', tip:'傍晚可沿村道散步，适合作为入住落脚点。' },
    { id:'qinren', name:'秦人古道', short:'秦人古道', motif:'秦', line:'沿古道走进暮色', category:'古道', bestTime:'傍晚', tags:['徒步','石板路','历史'], lng:110.9102, lat:27.6786, img:'./assets/scenic/trail.jpg', desc:'沿山势蜿蜒的石板古道，串联村寨与观景台，傍晚漫步可看炊烟与暮色梯田。', tip:'步道有坡度，穿防滑鞋。' },
    { id:'changshi', name:'长石梯田观景台', short:'长石梯田', motif:'长', line:'千年自流灌溉', category:'观景台', bestTime:'上午', tags:['V 型田垄','自流灌溉'], lng:110.9688, lat:27.6910, img:'./assets/scenic/village.jpg', desc:'俯瞰 V 型田垄连绵起伏，可观察山泉水沿石渠自流灌溉的千年农耕智慧。', tip:'适合作为入园后的第一站。' }
  ];
  function spotById(id) { for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === id) return SPOTS[i]; return null; }

  /* =========================================================
     一、此刻出片卡
     ========================================================= */
  var sunCache = null;

  function solarInfo(date) {
    var start = new Date(date.getFullYear(), 0, 0);
    var doy = Math.floor((date - start) / 86400000);
    var decl = -23.44 * Math.cos(2 * Math.PI * (doy + 10) / 365) * Math.PI / 180;
    var lat = 27.70 * Math.PI / 180;
    var cosH = Math.max(-1, Math.min(1, -Math.tan(lat) * Math.tan(decl)));
    var halfDay = Math.acos(cosH) * 180 / Math.PI / 15; // hours
    var noon = 12 + (120 - 110.97) * 4 / 60;
    return { sunrise: noon - halfDay, sunset: noon + halfDay };
  }

  var PHASES = {
    night:   { label:'夜色静谧', spots:['zhenglong'], tip:'夜拍古村灯火，带一支小灯补光。', camera:'16–35mm · f/2.8 · 8s · ISO 1600', ev:2.0, outfit:[['深墨','#2f3a34'],['暖白','#efe9dc']], crowd:1 },
    predawn: { label:'蓝调黎明', spots:['yajizhai','laomadang'], tip:'天空将亮，先用长曝收一层冷蓝。', camera:'24mm · f/8 · 2s · ISO 200', ev:1.5, outfit:[['月白','#eef0ea'],['雾灰','#c9c9c2']], crowd:2 },
    sunrise: { label:'日出云海', spots:['yajizhai','laomadang','changshi'], tip:'提前站位，用长焦压缩云海与田垄。', camera:'24–70mm · f/8 · 1/125s · ISO 100', ev:1.0, outfit:[['月白','#eef0ea'],['雾灰','#c9c9c2'],['朱砂','#9c3b2c']], crowd:3 },
    morning: { label:'上午顺光', spots:['changshi','yaorenchong','yueyashan'], tip:'光线干净，适合拍大场景与田垄肌理。', camera:'70–200mm · f/8 · 1/250s · ISO 100', ev:0.3, outfit:[['明黄','#e0b34b'],['象牙','#f2e8d5'],['苔绿','#5c7a5f']], crowd:2 },
    noon:    { label:'顶光休整', spots:['zhenglong','qinren','yaorenchong'], tip:'硬光不利，钻进古村拍巷子与人文。', camera:'35mm · f/11 · 1/500s · ISO 100', ev:-0.7, outfit:[['麦白','#efe6d4'],['靛蓝','#3c5a78']], crowd:1 },
    afternoon:{ label:'午后侧光', spots:['yueyashan','yaorenchong','baguachong'], tip:'侧光勾田埂，曲线层次最清楚。', camera:'70–135mm · f/9 · 1/320s · ISO 100', ev:0.2, outfit:[['明黄','#e0b34b'],['象牙','#f2e8d5']], crowd:2 },
    golden:  { label:'黄金时刻', spots:['baguachong','jiulongpo','yueyashan'], tip:'顺光拍暖调，逆光留一点轮廓更透。', camera:'35mm · f/8 · 1/200s · ISO 100', ev:0.8, outfit:[['绛红','#8a3b3b'],['米杏','#e8d5b6'],['明黄','#e0b34b']], crowd:3 },
    dusk:    { label:'暮色蓝调', spots:['jiulongpo','zhenglong'], tip:'收工前等 15 分钟，蓝调最出氛围。', camera:'24mm · f/4 · 1/30s · ISO 400', ev:1.3, outfit:[['绛红','#8a3b3b'],['米杏','#e8d5b6']], crowd:2 }
  };

  function phaseOf(now, solar) {
    var m = now.getHours() + now.getMinutes() / 60;
    var sr = solar.sunrise, ss = solar.sunset;
    if (m < sr - 1) return PHASES.night;
    if (m < sr - 0.4) return PHASES.predawn;
    if (m < sr + 1.2) return PHASES.sunrise;
    if (m < 11) return PHASES.morning;
    if (m < 14) return PHASES.noon;
    if (m < ss - 1.5) return PHASES.afternoon;
    if (m < ss) return PHASES.golden;
    if (m < ss + 0.6) return PHASES.dusk;
    return PHASES.night;
  }

  function minutesLabel(mins) {
    mins = Math.max(0, Math.round(mins));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h && m) return h + ' 小时 ' + m + ' 分';
    if (h) return h + ' 小时';
    return m + ' 分钟';
  }

  function lightCountdown(now, solar) {
    var m = now.getHours() + now.getMinutes() / 60;
    var start = solar.sunset - 1.5;
    if (m >= start && m < solar.sunset) return { live:true, text:'黄金时刻进行中 · 还剩 ' + minutesLabel((solar.sunset - m) * 60) };
    if (m < start) return { live:false, text:'距黄金时刻 ' + minutesLabel((start - m) * 60) };
    return { live:false, text:'今日光线已收 · 明日再会' };
  }

  function crowdOf(now, phase) {
    var wd = now.getDay(), weekend = (wd === 0 || wd === 6);
    var score = phase.crowd;
    if (weekend && score >= 2) score = Math.min(4, score + 1);
    if (weekend && score === 1) score = 2;
    score = Math.max(1, Math.min(4, score));
    var label = ['稀少','较少','适中','较多'][score - 1];
    return { score:score, label:label };
  }

  function haversine(a, b, c, d) {
    var R = 6371, toR = Math.PI / 180;
    var dLat = (c - a) * toR, dLng = (d - b) * toR;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a * toR) * Math.cos(c * toR) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  var nowCardState = { result:null, spotIdx:0 };
  var nowTimer = null;

  function buildNowCard(result) {
    nowCardState.result = result;
    nowCardState.spotIdx = 0;
    var card = document.createElement('section');
    card.className = 'nowcard';
    card.id = 'nowCard';
    renderNowCard(card);
    if (nowTimer) clearInterval(nowTimer);
    nowTimer = setInterval(function () {
      if (card.isConnected) renderNowCard(card);
      else { clearInterval(nowTimer); nowTimer = null; }
    }, 60000);
    return card;
  }

  function renderNowCard(card) {
    var now = new Date();
    var solar = solarInfo(now);
    var phase = phaseOf(now, solar);
    var light = lightCountdown(now, solar);
    var crowd = crowdOf(now, phase);
    var spot = spotById(phase.spots[nowCardState.spotIdx % phase.spots.length]) || SPOTS[0];
    var ev = phase.ev;
    var evLeft = Math.max(4, Math.min(96, 50 + ev * 20));
    var swatches = phase.outfit.map(function (o) {
      return '<span class="nc-swatch" title="' + esc(o[0]) + '"><i style="background:' + o[1] + '"></i>' + esc(o[0]) + '</span>';
    }).join('');

    card.innerHTML =
      '<span class="nc-big" aria-hidden="true">取景</span>' +
      '<header class="nc-head">' +
        '<span class="nc-eyebrow">此刻出片 · VIEWFINDER</span>' +
        '<span class="nc-time">' + fmtClock(now) + '</span>' +
        '<span class="nc-phase">' + esc(phase.label) + '<span class="nc-sep"></span>' + esc(light.text) + '</span>' +
      '</header>' +
      '<div class="nc-frame">' +
        '<span class="vf tl"></span><span class="vf tr"></span><span class="vf bl"></span><span class="vf br"></span>' +
        '<span class="nc-frame-label">推荐机位</span>' +
        '<strong class="nc-spot">' + esc(spot.name) + '</strong>' +
        '<span class="nc-spot-line">' + esc(spot.line) + ' · ' + esc((spot.tags || []).slice(0, 2).join(' / ')) + '</span>' +
        '<div class="nc-exposure"><span class="nc-ev-k">曝光</span>' +
          '<span class="nc-ev-scale"><i style="left:' + evLeft + '%"></i></span>' +
          '<span class="nc-ev-v">' + (ev > 0 ? '+' : '') + ev.toFixed(1) + ' EV</span>' +
        '</div>' +
      '</div>' +
      '<div class="nc-grid">' +
        '<div class="nc-cell"><span class="nc-k">机位</span><span class="nc-v">' + esc(spot.short) + '</span><span class="nc-s">' + esc(spot.bestTime || '') + '</span></div>' +
        '<div class="nc-cell"><span class="nc-k">参数</span><span class="nc-v nc-mono">' + esc(phase.camera) + '</span><span class="nc-s">顺光优先 · 带偏振镜</span></div>' +
        '<div class="nc-cell"><span class="nc-k">穿搭</span><span class="nc-sw-set">' + swatches + '</span><span class="nc-s">' + esc(phase.tip) + '</span></div>' +
      '</div>' +
      '<div class="nc-meta">' +
        '<span class="nc-chip">人流 · ' + crowd.label + '<i class="nc-bars">' + bars(crowd.score) + '</i></span>' +
        '<span class="nc-chip nc-travel" id="ncTravel">点「定位」估算车程</span>' +
      '</div>' +
      '<div class="nc-actions">' +
        '<button type="button" data-nc="spot">换机位</button>' +
        '<button type="button" data-nc="geo">定位车程</button>' +
        '<button type="button" data-nc="detail">看机位</button>' +
      '</div>';

    card.querySelector('[data-nc="spot"]').addEventListener('click', function () {
      nowCardState.spotIdx += 1;
      renderNowCard(card);
    });
    card.querySelector('[data-nc="detail"]').addEventListener('click', function () {
      if (window.QueQu && window.QueQu.openDetail) window.QueQu.openDetail('poi', spot);
    });
    card.querySelector('[data-nc="geo"]').addEventListener('click', function () {
      var target = card.querySelector('#ncTravel');
      if (!navigator.geolocation) { toast('当前浏览器不支持定位'); return; }
      target.textContent = '正在定位…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var d = haversine(pos.coords.latitude, pos.coords.longitude, spot.lat, spot.lng);
        var mins = Math.max(3, Math.round(d * 2.4));
        target.textContent = d < 0.7 ? '就在附近 · 步行可达' : '距你 ' + d.toFixed(1) + ' km · 车程约 ' + mins + ' 分钟';
      }, function () {
        target.textContent = '定位未授权 · 可在景区内再试';
        toast('未能获取定位，请允许定位权限后重试');
      }, { enableHighAccuracy:true, timeout:8000, maximumAge:60000 });
    });
    var travelChip = card.querySelector('#ncTravel');
    if (travelChip) travelChip.addEventListener('click', function () {
      card.querySelector('[data-nc="geo"]').click();
    });
  }

  function bars(score) {
    var s = '';
    for (var i = 1; i <= 4; i++) s += '<b class="' + (i <= score ? 'on' : '') + '"></b>';
    return s;
  }

  document.addEventListener('quequ:deliver', function (e) {
    if (!deliverBox) return;
    var head = deliverBox.querySelector('.trip-head');
    var old = deliverBox.querySelector('#nowCard');
    if (old) old.remove();
    if (!head) return;
    head.insertAdjacentElement('afterend', buildNowCard(e.detail || {}));
    var oldTeaser = document.getElementById('passportTeaser');
    if (oldTeaser) oldTeaser.remove();
    var teaser = document.createElement('section');
    teaser.className = 'passport-teaser';
    teaser.id = 'passportTeaser';
    teaser.innerHTML = teaserHtml();
    deliverBox.appendChild(teaser);
  });

  function teaserHtml() {
    var count = stampCount();
    var mini = SPOTS.map(function (s) {
      var got = stamps[s.id];
      var hidden = s.id === 'jiulongpo' && count < 5 && !got;
      return '<span class="' + (got ? 'got' : '') + '">' + (hidden ? '？' : esc(s.motif)) + '</span>';
    }).join('');
    return '<div class="pt-left"><span class="pt-seal">印</span><div><strong>梯田护照</strong>' +
      '<span>已集 ' + count + ' / 9 · 集齐九枚授「渠长」</span></div></div>' +
      '<div class="pt-mini">' + mini + '</div>' +
      '<button type="button" class="pt-open">打开集章册 →</button>';
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.pt-open')) openPassport();
  });

  /* =========================================================
     二、电子集章册（梯田护照）
     ========================================================= */
  var STAMP_KEY = 'quequ_stamps_v1';
  var stamps = loadStamps();
  var selectedStamp = null;

  function loadStamps() {
    try { return JSON.parse(localStorage.getItem(STAMP_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveStamps() {
    try { localStorage.setItem(STAMP_KEY, JSON.stringify(stamps)); } catch (e) {}
  }
  function stampCount() { return Object.keys(stamps).length; }

  function updatePassportBadge() {
    var el = document.getElementById('passportCount');
    if (el) el.textContent = stampCount() + '/9';
    var teaser = document.getElementById('passportTeaser');
    if (teaser) teaser.innerHTML = teaserHtml();
  }

  function openPassport() {
    selectedStamp = null;
    renderPassport();
    document.getElementById('passportModal').classList.add('open');
  }
  function closePassport() {
    document.getElementById('passportModal').classList.remove('open');
    selectedStamp = null;
  }

  function renderPassport() {
    var body = document.getElementById('passportBody');
    if (!body) return;
    var count = stampCount();
    var cells = SPOTS.map(function (s, i) {
      var got = stamps[s.id];
      var hidden = s.id === 'jiulongpo' && count < 5 && !got;
      var pressed = selectedStamp === s.id ? ' selected' : '';
      return '<button type="button" class="stamp-cell' + (got ? ' got' : '') + (hidden ? ' locked' : '') + pressed + '" data-id="' + s.id + '">' +
        '<span class="stamp-ring">' +
          '<span class="stamp-mark">' + (hidden ? '？' : esc(s.motif)) + '</span>' +
          (got ? '<span class="stamp-date">' + esc(got) + '</span>' : '<span class="stamp-no">No.' + pad2(i + 1) + '</span>') +
        '</span>' +
        '<span class="stamp-name">' + (hidden ? '隐藏章' : esc(s.short)) + '</span>' +
        '<span class="stamp-line">' + (hidden ? '集满 5 枚显现' : esc(s.line)) + '</span>' +
      '</button>';
    }).join('');

    var unlocked = count >= 9;
    var actions = selectedStamp ? stampActionsHtml(selectedStamp) : '<p class="passport-hint">点击未盖的印章，到点定位或上传现场照片盖章。集齐九枚，授予「渠长」。</p>';

    body.innerHTML =
      '<div class="passport-sheet">' +
        '<header class="pp-head">' +
          '<div class="pp-title"><span class="pp-seal">印</span><div><strong>紫鹊界 · 梯田护照</strong><span>PASSPORT OF ZIQUEJIE TERRACES</span></div></div>' +
          '<div class="pp-progress">已集 <b>' + count + '</b> / 9</div>' +
        '</header>' +
        '<div class="pp-bar"><i style="width:' + (count / 9 * 100) + '%"></i></div>' +
        '<div class="stamp-grid">' + cells + '</div>' +
        '<div class="pp-unlock' + (unlocked ? ' on' : '') + '">' +
          '<span class="pp-unlock-seal">渠长</span>' +
          '<span class="pp-unlock-txt">' + (unlocked ? '九章集齐 · 授渠长之印' : '集齐九枚，解锁「渠长章」') + '</span>' +
        '</div>' +
        '<div class="stamp-actions" id="stampActions">' + actions + '</div>' +
      '</div>';

    body.querySelectorAll('.stamp-cell').forEach(function (cell) {
      cell.addEventListener('click', function () {
        var id = cell.dataset.id;
        if (stamps[id]) { toast('「' + spotById(id).short + '」已于 ' + stamps[id] + ' 盖章'); return; }
        if (cell.classList.contains('locked')) { toast('隐藏章需要先集满 5 枚'); return; }
        selectedStamp = (selectedStamp === id) ? null : id;
        renderPassport();
      });
    });

    var geoBtn = body.querySelector('[data-stamp="geo"]');
    if (geoBtn) geoBtn.addEventListener('click', function () { geoStamp(selectedStamp); });
    var photoBtn = body.querySelector('[data-stamp="photo"]');
    var fileInput = body.querySelector('#stampFile');
    if (photoBtn && fileInput) {
      photoBtn.addEventListener('click', function () { fileInput.click(); });
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files.length) stamp(selectedStamp);
      });
    }
    var demoBtn = body.querySelector('[data-stamp="demo"]');
    if (demoBtn) demoBtn.addEventListener('click', function () { stamp(selectedStamp); });
    var cancelBtn = body.querySelector('[data-stamp="cancel"]');
    if (cancelBtn) cancelBtn.addEventListener('click', function () { selectedStamp = null; renderPassport(); });
  }

  function stampActionsHtml(id) {
    var s = spotById(id);
    return '<div class="sa-head">为「' + esc(s.short) + '」盖章<button type="button" class="sa-cancel" data-stamp="cancel">取消</button></div>' +
      '<div class="sa-row">' +
        '<button type="button" class="sa-btn" data-stamp="geo">到点定位盖章</button>' +
        '<button type="button" class="sa-btn" data-stamp="photo">上传现场照片</button>' +
        '<button type="button" class="sa-btn ghost" data-stamp="demo">体验盖章</button>' +
      '</div>' +
      '<input type="file" accept="image/*" id="stampFile" hidden>' +
      '<p class="sa-note">定位盖章需在观景台约 1 公里范围内；照片与定位仅在本机处理，不上传。</p>';
  }

  function geoStamp(id) {
    if (!id) return;
    var spot = spotById(id);
    if (!navigator.geolocation) { toast('当前浏览器不支持定位，可用照片盖章'); return; }
    toast('正在核对位置…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var d = haversine(pos.coords.latitude, pos.coords.longitude, spot.lat, spot.lng);
      if (d <= 1.2) { stamp(id); }
      else { toast('距「' + spot.short + '」约 ' + d.toFixed(1) + ' km，到达观景台再盖章'); }
    }, function () {
      toast('定位未授权，可改用现场照片盖章');
    }, { enableHighAccuracy:true, timeout:9000, maximumAge:30000 });
  }

  function stamp(id) {
    if (!id) return;
    stamps[id] = fmtDate(new Date());
    saveStamps();
    updatePassportBadge();
    selectedStamp = null;
    renderPassport();
    var cell = document.querySelector('.stamp-cell[data-id="' + id + '"]');
    if (cell) { cell.classList.add('just-stamped'); }
    toast('已盖下「' + spotById(id).short + '」印章');
    if (stampCount() === 9) setTimeout(function () { toast('九章集齐 · 授「渠长」之印'); }, 700);
  }

  /* =========================================================
     三、行程海报（Canvas 长图导出）
     ========================================================= */
  function setFont(ctx, weight, size, family) { ctx.font = weight + ' ' + size + 'px ' + family; }

  function wrapText(ctx, text, maxWidth) {
    var out = [], line = '';
    var chars = String(text == null ? '' : text).replace(/\s+/g, ' ').split('');
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line) { out.push(line); line = chars[i]; }
      else line = test;
    }
    if (line) out.push(line);
    return out;
  }

  function clipLine(ctx, text, maxWidth) {
    text = String(text == null ? '' : text);
    if (ctx.measureText(text).width <= maxWidth) return text;
    var cut = text;
    while (cut.length && ctx.measureText(cut + '…').width > maxWidth) cut = cut.slice(0, -1);
    return cut + '…';
  }

  function limitLines(lines, max) {
    if (lines.length <= max) return lines;
    var out = lines.slice(0, max);
    out[max - 1] = out[max - 1].slice(0, -1) + '…';
    return out;
  }

  function drawContours(ctx, W, H) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    for (var i = 0; i < 15; i++) {
      var y0 = H * (0.12 + i * 0.062);
      ctx.beginPath();
      ctx.moveTo(-40, y0);
      ctx.bezierCurveTo(W * 0.25, y0 - 46 - Math.sin(i) * 16, W * 0.58, y0 + 38 - Math.cos(i * 1.3) * 20, W + 40, y0 - 8);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(176,138,69,.32)' : 'rgba(247,244,236,.10)';
      ctx.lineWidth = i % 3 === 0 ? 2 : 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderPoster(result, W, H) {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var compact = H < 1600;
    var paper = '#f4efe2', ink = '#1d2a24', ink2 = '#4b5a52', gold = '#b08a45', mossDeep = '#16382b', sealRed = '#9c3b2c';
    var P = Math.round(W * 0.075), innerW = W - P * 2;
    var bandH = compact ? 470 : 610;
    var days = (result.itinerary || []).slice(0, 3);

    // 纸底与细纹
    x.fillStyle = paper; x.fillRect(0, 0, W, H);
    x.globalAlpha = 0.5;
    for (var i = 0; i < W; i += 8) {
      x.fillStyle = i % 16 === 0 ? 'rgba(176,138,69,.05)' : 'rgba(22,56,43,.025)';
      x.fillRect(i, 0, 4, H);
    }
    x.globalAlpha = 1;

    // 顶部墨绿票头 + 梯田等高线
    var g = x.createLinearGradient(0, 0, W, bandH);
    g.addColorStop(0, mossDeep); g.addColorStop(0.62, '#1e4637'); g.addColorStop(1, '#2c5342');
    x.fillStyle = g; x.fillRect(0, 0, W, bandH);
    drawContours(x, W, bandH);

    // 票头小字
    x.fillStyle = 'rgba(247,244,236,.5)'; setFont(x, 500, 18, MONO); x.textAlign = 'right';
    x.fillText('TRIP TICKET / 行程票根', W - P, P + 20);
    x.textAlign = 'left';

    // 印章式 Logo
    var seal = 88;
    x.fillStyle = paper; x.fillRect(P, P, seal, seal);
    x.strokeStyle = 'rgba(247,244,236,.55)'; x.lineWidth = 2; x.strokeRect(P + 7, P + 7, seal - 14, seal - 14);
    x.fillStyle = mossDeep; setFont(x, 700, 46, SERIF); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('鹊', P + seal / 2, P + seal / 2 + 1);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';

    x.fillStyle = paper; setFont(x, 700, 40, SERIF); x.fillText('鹊渠', P + seal + 26, P + 46);
    x.fillStyle = 'rgba(247,244,236,.6)'; setFont(x, 400, 19, SANS); x.fillText('紫鹊界梯田 · 行程向导', P + seal + 28, P + 82);

    // 标题（自动缩号，避免单字换行）
    var titleSize = compact ? 56 : 64;
    var titleLines;
    for (;;) {
      setFont(x, 700, titleSize, SERIF);
      titleLines = wrapText(x, result.title || '紫鹊界梯田行程', innerW);
      if (titleLines.length <= 2 || titleSize <= 44) break;
      titleSize -= 4;
    }
    titleLines = limitLines(titleLines, 2);
    var lh = Math.round(titleSize * 1.2);
    var lastBase = bandH - 98;
    var firstBase = lastBase - (titleLines.length - 1) * lh;
    x.fillStyle = paper;
    titleLines.forEach(function (line, i) { x.fillText(line, P, firstBase + i * lh); });
    x.fillStyle = gold; x.fillRect(P, bandH - 68, 96, 4);

    // 摘要
    var y = bandH + (compact ? 54 : 68);
    setFont(x, 400, compact ? 23 : 26, SANS); x.fillStyle = ink2;
    var sumLines = limitLines(wrapText(x, result.summary || '', innerW), compact ? 2 : 3);
    sumLines.forEach(function (line) { x.fillText(line, P, y); y += compact ? 34 : 42; });

    // 每日行程标题
    y += compact ? 16 : 24;
    x.strokeStyle = 'rgba(29,42,36,.18)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(P, y); x.lineTo(W - P, y); x.stroke();
    y += compact ? 32 : 40;
    setFont(x, 600, compact ? 17 : 18, MONO); x.fillStyle = gold;
    x.fillText('DAILY ROUTE / 每日行程', P, y);
    y += compact ? 6 : 10;

    // 每日行程
    var footY = H - (compact ? 226 : 268);
    var dayH = compact ? (days.length >= 3 ? 118 : 132) : 168;
    var showFacts = !(compact && days.length >= 3);
    days.forEach(function (d, di) {
      var rowTop = y;
      x.strokeStyle = 'rgba(29,42,36,.14)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(P, rowTop); x.lineTo(W - P, rowTop); x.stroke();
      var base = rowTop + (compact ? 38 : 46);
      setFont(x, 600, compact ? 26 : 30, MONO); x.fillStyle = gold;
      x.fillText(String(di + 1).padStart(2, '0'), P, base);
      setFont(x, 700, compact ? 28 : 32, SERIF); x.fillStyle = ink;
      x.fillText(d.day || ('Day ' + (di + 1)), P + 94, base);
      var route = [d.morning, d.afternoon, d.evening].filter(Boolean).join(' · ');
      setFont(x, 400, compact ? 21 : 23, SANS); x.fillStyle = ink2;
      var lines = limitLines(wrapText(x, route, innerW - 94), 2);
      lines.forEach(function (line, li) { x.fillText(line, P + 94, base + (compact ? 30 : 36) * (li + 1)); });
      var facts = [d.lodging ? '住 ' + d.lodging : '', d.food ? '食 ' + d.food : ''].filter(Boolean).join('    ');
      if (facts && showFacts) {
        setFont(x, 400, compact ? 17 : 19, SANS); x.fillStyle = 'rgba(75,90,82,.78)';
        x.fillText(clipLine(x, facts, innerW - 94), P + 94, base + (compact ? 30 : 36) * lines.length + (compact ? 24 : 30));
      }
      y = rowTop + dayH;
    });

    // 预算口径
    var budget = (result.budget || []).slice(0, compact ? 3 : 4);
    if (budget.length && y + 50 + budget.length * (compact ? 38 : 46) < footY - 10) {
      y += compact ? 14 : 18;
      x.strokeStyle = 'rgba(29,42,36,.18)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(P, y); x.lineTo(W - P, y); x.stroke();
      y += compact ? 32 : 38;
      setFont(x, 600, compact ? 17 : 18, MONO); x.fillStyle = gold;
      x.fillText('BUDGET / 预算口径', P, y);
      y += compact ? 6 : 10;
      budget.forEach(function (b) {
        y += compact ? 38 : 46;
        setFont(x, 500, compact ? 20 : 22, SANS); x.fillStyle = ink;
        x.fillText(clipLine(x, b.item || '', 190), P, y);
        setFont(x, 400, compact ? 18 : 20, SANS); x.fillStyle = ink2;
        x.fillText(clipLine(x, b.estimate || b.note || '', innerW - 220), P + 210, y);
      });
    }

    // 贴士
    var tips = (result.tips || []);
    var tipCount = compact ? 3 : 2;
    while (tipCount > 0 && y + 34 + tipCount * (compact ? 30 : 36) > footY - 12) tipCount--;
    tips = tips.slice(0, tipCount);
    if (tips.length) {
      y += 34;
      setFont(x, 600, compact ? 17 : 18, MONO); x.fillStyle = gold;
      x.fillText('NOTES / 出行贴士', P, y);
      tips.forEach(function (t) {
        y += compact ? 30 : 36;
        setFont(x, 400, compact ? 19 : 21, SANS); x.fillStyle = ink2;
        x.fillText(clipLine(x, '· ' + t, innerW), P, y);
      });
    }

    // 页脚：费用口径 + 朱砂印
    x.save(); x.setLineDash([10, 10]); x.strokeStyle = 'rgba(29,42,36,.26)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(P, footY); x.lineTo(W - P, footY); x.stroke(); x.restore();

    var sealBox = compact ? 84 : 96;
    var sx = W - P - sealBox, sy = footY + (compact ? 30 : 38);
    x.fillStyle = sealRed; x.fillRect(sx, sy, sealBox, sealBox);
    x.strokeStyle = 'rgba(247,244,236,.6)'; x.lineWidth = 2; x.strokeRect(sx + 6, sy + 6, sealBox - 12, sealBox - 12);
    x.fillStyle = '#fff'; setFont(x, 700, compact ? 34 : 40, SERIF);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('渠', sx + sealBox / 2, sy + sealBox / 2 + 1);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';

    setFont(x, 600, compact ? 20 : 22, MONO); x.fillStyle = ink;
    x.fillText('费用口径', P, footY + (compact ? 48 : 56));
    setFont(x, 400, compact ? 20 : 21, SANS); x.fillStyle = ink2;
    x.fillText('门票、住宿与餐饮以景区当日公示为准', P, footY + (compact ? 82 : 94));
    setFont(x, 400, 18, MONO); x.fillStyle = 'rgba(75,90,82,.72)';
    x.fillText(fmtDate(), P, H - 92);
    x.textAlign = 'right';
    x.fillText('紫鹊界 · 世界灌溉工程遗产', W - P, H - 92);
    x.textAlign = 'left';

    setFont(x, 400, 17, SANS); x.fillStyle = 'rgba(75,90,82,.6)'; x.textAlign = 'center';
    x.fillText('鹊渠 · 紫鹊界梯田 AI 行程向导', W / 2, H - 40);
    x.textAlign = 'left';

    return c;
  }

  function openPoster() {
    var r = window.__quequResult;
    if (!r) { toast('先生成一份行程，再导出海报'); return; }
    var stage = document.getElementById('posterStage');
    stage.innerHTML = '';
    var c = renderPoster(r, 1080, 1920);
    var img = document.createElement('img');
    img.className = 'poster-canvas';
    img.alt = '鹊渠行程海报预览';
    img.src = c.toDataURL('image/png');
    stage.appendChild(img);
    document.getElementById('posterModal').classList.add('open');
  }

  function downloadPoster(W, H) {
    var r = window.__quequResult;
    if (!r) { toast('先生成一份行程'); return; }
    var c = renderPoster(r, W, H);
    var url;
    try { url = c.toDataURL('image/png'); }
    catch (e) { toast('导出失败，请重试'); return; }
    var a = document.createElement('a');
    a.href = url;
    a.download = '鹊渠行程-' + fmtDate() + '-' + W + 'x' + H + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('已导出 PNG；未自动保存可长按预览图保存');
  }

  /* =========================================================
     事件挂载
     ========================================================= */
  function bindModal(mask, closeBtn) {
    var m = document.getElementById(mask);
    if (!m) return;
    if (closeBtn) {
      var b = document.getElementById(closeBtn);
      if (b) b.addEventListener('click', function () { m.classList.remove('open'); });
    }
    m.addEventListener('click', function (e) { if (e.target === m) m.classList.remove('open'); });
  }

  document.getElementById('passportBtn').addEventListener('click', openPassport);
  bindModal('passportModal', 'passportClose');
  bindModal('posterModal', 'posterClose');
  document.getElementById('posterDlLong').addEventListener('click', function () { downloadPoster(1080, 1920); });
  document.getElementById('posterDlSquare').addEventListener('click', function () { downloadPoster(1080, 1440); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.getElementById('passportModal').classList.remove('open');
      document.getElementById('posterModal').classList.remove('open');
    }
  });

  updatePassportBadge();
  window.QueQu = Object.assign(window.QueQu || {}, { openPoster: openPoster, openPassport: openPassport });
})();
