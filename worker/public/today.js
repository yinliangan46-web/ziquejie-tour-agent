/* 「今天怎么玩」：三步选完，直接出一条今日路线。
   不新增页面层级——欢迎区一个入口 + 一个底部浮层，出来就能用。 */
(function(){
  const SPOTS = {
    yajizhai: { name:'丫髻寨观景台', img:'./assets/scenic/sunrise.jpg', lng:110.9742, lat:27.6981, dur:100, light:'5:30—7:00',
      tip:'日出前 30 分钟占位，穿浅色衣服在雾里才出得来。' },
    laomadang: { name:'老马凼观景台', img:'./assets/scenic/aerial.jpg', lng:110.9755, lat:27.6946, dur:80, light:'6:00 前后',
      tip:'和丫髻寨二选一，清晨别两头跑。' },
    changshi: { name:'长石梯田观景台', img:'./assets/scenic/village.jpg', lng:110.9688, lat:27.6910, dur:40, light:'上午',
      tip:'进园先来这儿，一站看懂梯田怎么一层层挂上山。' },
    baguachong: { name:'八卦冲观景台', img:'./assets/scenic/terrace.jpg', lng:110.9509, lat:27.6976, dur:60, light:'下午至日落',
      tip:'栈道能下到田埂边，太极阵型只有这个角度看得出来。' },
    yueyashan: { name:'月牙山观景台', img:'./assets/scenic/green.jpg', lng:110.9648, lat:27.6872, dur:45, light:'下午顺光',
      tip:'下午来，月牙弧线是顺光；上午拍全是灰的。' },
    jiulongpo: { name:'九龙坡观景台', img:'./assets/scenic/autumn.jpg', lng:110.9538, lat:27.6841, dur:55, light:'日落前 40 分钟',
      tip:'日落前 40 分钟到，村子先亮灯，梯田同框最好看。' },
    yaorenchong: { name:'瑶人冲观景台', img:'./assets/scenic/morning.jpg', lng:110.9523, lat:27.7059, dur:50, light:'午后侧光',
      tip:'午后侧光才拍得出田垄肌理，顺带听老人讲渠的故事。' },
    qinren: { name:'秦人古道', img:'./assets/scenic/trail.jpg', lng:110.9102, lat:27.6786, dur:40, light:'傍晚',
      tip:'石板路有坡度，穿防滑鞋，走一段就够，别走全程。' },
    zhenglong: { name:'正龙古村', img:'./assets/scenic/village2.jpg', lng:110.9036, lat:27.6769, dur:50, light:'上午 / 傍晚',
      tip:'住这儿的话傍晚沿村道走一圈，蛙声比风景好听。' }
  };

  const PERSONAS = [
    { k:'solo',   ic:'🎒', label:'一个人',  sub:'走得动，也不怕早起' },
    { k:'couple', ic:'👫', label:'两个人',  sub:'出片优先，能等日落' },
    { k:'kids',   ic:'🧒', label:'带孩子',  sub:'别赶路，中间要能撒欢' },
    { k:'elders', ic:'👵', label:'带长辈',  sub:'车停旁边，少爬台阶' }
  ];
  const LOADS = [
    { k:'easy',   label:'随便走走', sub:'少走两站 · 早点收工' },
    { k:'normal', label:'正常逛',   sub:'把一条线走完整' },
    { k:'hard',   label:'走到底',   sub:'能塞的都塞上 · 天黑才回' }
  ];
  const ARRIVALS = [
    { k:'dawn', label:'赶日出', sub:'5:20 到景区' },
    { k:'am',   label:'上午到', sub:'9:00 到景区' },
    { k:'pm',   label:'午后到', sub:'14:00 到景区' }
  ];

  const START = { dawn: 320, am: 540, pm: 840 };

  const state = { persona:'couple', load:'normal', arrive:'am', version:0 };

  /* ---------- 工具 ---------- */
  function km(a,b){
    const R=6371, dLat=(b.lat-a.lat)*Math.PI/180, dLng=(b.lng-a.lng)*Math.PI/180;
    const s=Math.sin(dLat/2)**2 + Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;
    return 2*R*Math.asin(Math.sqrt(s));
  }
  function hhmm(m){ m=Math.round(m); const h=Math.floor(m/60)%24, mi=m%60; return String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0'); }
  function personaLabel(k){ return (PERSONAS.find(p=>p.k===k)||{}).label || ''; }
  function loadLabel(k){ return (LOADS.find(p=>p.k===k)||{}).label || ''; }
  function arriveLabel(k){ return (ARRIVALS.find(p=>p.k===k)||{}).label || ''; }

  /* ---------- 排路线 ---------- */
  const AFTERNOON = 900;  // 15:00 再出门
  const SUNSET = 1000;    // 16:40 到日落点

  function planFor(st){
    let morning, afternoon, sunset, lunchMin;
    if (st.arrive === 'dawn'){ morning = ['yajizhai','changshi','baguachong']; afternoon = ['yueyashan']; sunset = 'jiulongpo'; lunchMin = 640; }
    else if (st.arrive === 'am'){ morning = ['changshi','baguachong','yaorenchong']; afternoon = ['yueyashan']; sunset = 'jiulongpo'; lunchMin = 680; }
    else { morning = ['baguachong']; afternoon = ['yueyashan']; sunset = 'jiulongpo'; lunchMin = null; }

    // 换一版：换一批点位，逻辑不变
    if (st.version % 2 === 1){
      if (st.arrive === 'dawn') morning = ['laomadang','changshi','zhenglong'];
      else if (st.arrive === 'am') morning = ['changshi','yueyashan','zhenglong'];
      else morning = ['yueyashan','zhenglong'];
      afternoon = ['baguachong'];
    }

    if (st.persona === 'elders') morning = st.arrive === 'dawn' ? ['yajizhai','changshi'] : ['changshi','zhenglong'];
    if (st.persona === 'solo' && st.load !== 'easy') morning.push('qinren');
    if (st.persona === 'kids') sunset = 'zhenglong';

    if (st.load === 'easy'){ morning = morning.slice(0, 2); afternoon = st.arrive === 'pm' ? afternoon.slice(0,1) : []; sunset = null; }
    if (st.load === 'hard'){
      const extra = st.arrive === 'pm' ? 'yaorenchong' : (st.persona === 'elders' ? 'yaorenchong' : 'qinren');
      if (morning.indexOf(extra) < 0) morning.push(extra);
    }

    // 同一处不能既在上午又在下午 / 日落
    const used = morning.slice();
    afternoon = afternoon.filter(id=>used.indexOf(id) < 0);
    if (sunset && used.indexOf(sunset) >= 0) sunset = 'jiulongpo';
    return { morning, afternoon, sunset, lunchMin };
  }

  function buildRoute(st){
    const cfg = planFor(st);
    const items = [];
    let cursor = START[st.arrive] || 540, prev = null, totalKm = 0;

    const leg = (to)=>{
      if (!prev) return { min:0, km:0 };
      const d = km(SPOTS[prev], SPOTS[to]);
      return { min: Math.max(5, Math.round(d * 1.55 / 26 * 60)), km: d * 1.55 };
    };
    const addSpot = (id, at)=>{
      const s = SPOTS[id], l = leg(id);
      totalKm += l.km;
      cursor = (at != null) ? at : cursor + l.min;
      items.push({ type:'spot', id, t:hhmm(cursor), dur:s.dur, name:s.name, img:s.img, light:s.light, tip:s.tip, travel:l.min });
      cursor += s.dur; prev = id;
    };
    const addBlock = (type, at, dur, name, meta, tip)=>{
      items.push({ type, t:hhmm(at), dur, name, meta, tip:tip||'' });
      cursor = at + dur;
    };

    // 上午
    cfg.morning.forEach((id, i)=>{
      addSpot(id);
      if (st.arrive === 'dawn' && i === 0)
        addBlock('meal', cursor, 35, '山脚农家早饭', '米粉 / 红薯稀饭 · 人均 10 元', '加一个土鸡蛋，山上八点前没别的早饭。');
    });

    // 午饭（日出党会先空出一段回民宿歇着）
    if (st.arrive !== 'pm' && (cfg.afternoon.length || cfg.sunset)) {
      const lt = Math.max(cursor, cfg.lunchMin || 660);
      if (lt - cursor >= 25) addBlock('rest', cursor, lt - cursor, '回民宿歇一会儿', '把包放下睡一会儿，山里的正午没人逛', '日出党最需要这一段，不然到日落点已经没力气。');
      addBlock('meal', cursor, 55, '午饭 · 农家柴火灶', '三合汤 + 山笋炒腊肉 · 人均 45 元', '提前说少放辣；吃不惯山胡椒油一定要讲。');
    }

    // 下午三点再出门
    if (cfg.afternoon.length) {
      const id = cfg.afternoon[0], l = leg(id);
      totalKm += l.km;
      const at = Math.max(cursor + l.min, AFTERNOON);
      if (at - l.min - cursor >= 25) addBlock('rest', cursor, at - l.min - cursor, '午睡 / 山下茶摊坐到三点', '避开正午的太阳，三点再出门', '');
      addSpot(id, cursor + l.min);
    }

    // 日落点
    if (cfg.sunset) {
      const l = leg(cfg.sunset);
      totalKm += l.km;
      const at = Math.max(cursor + l.min, SUNSET);
      if (at - l.min - cursor >= 25) addBlock('rest', cursor, at - l.min - cursor, '回民宿补个觉 / 早点占机位', '日落前 40 分钟到就够了，去太早只能晒', '');
      addSpot(cfg.sunset, cursor + l.min);
    }

    // 轻松版：中午一顿收工
    if (!cfg.afternoon.length && !cfg.sunset && st.arrive !== 'pm') {
      const lt = Math.max(cursor, st.arrive === 'dawn' ? 640 : 680);
      if (lt - cursor >= 25) addBlock('rest', cursor, lt - cursor, '回民宿歇一会儿 / 坐一会儿等午饭', '不用赶，今天就这几站', '');
      addBlock('meal', cursor, 55, '午饭 · 农家柴火灶', '三合汤 + 山笋炒腊肉 · 人均 45 元', '吃完就散，下午回民宿补觉刚好。');
    }

    const lastItem = items[items.length-1];
    const endM = Number(lastItem.t.slice(0,2))*60 + Number(lastItem.t.slice(3)) + lastItem.dur;

    const why = {
      solo: '中间塞了一段石板古道，只想走路的人会觉得值；其余几站车都能开到跟前。',
      couple: '上午看线条、下午等日落，中间留了空档回去歇着，不用一整天端着相机。',
      kids: '站与站之间车程都在十分钟内，中间留足吃饭和撒欢的时间，孩子在车上不会闹。',
      elders: '每个点车都能停到观景台旁边，单段步行不超过八分钟，日落点留足了坐的时间。'
    }[st.persona] || '';

    return { items, totalKm: Math.round(totalKm*10)/10, endM, why,
      stops: items.filter(i=>i.type === 'spot').length };
  }

  /* ---------- 浮层 ---------- */
  let overlay = null, step = 0;

  function ensureOverlay(){
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'today-mask';
    overlay.id = 'todayMask';
    overlay.innerHTML = `<div class="today-sheet" id="todaySheet" role="dialog" aria-modal="true"></div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e=>{ if (e.target === overlay) close(); });
    return overlay;
  }

  function open(){
    state.version = 0;
    ensureOverlay();
    step = 0;
    renderStep();
    overlay.classList.add('open');
  }
  function close(){ if (overlay) overlay.classList.remove('open'); }

  function sheetHead(title, sub, showBack){
    return `<div class="today-head">
      <button class="today-back" data-act="back" ${showBack?'':'hidden'} aria-label="返回">‹</button>
      <div class="today-head-txt"><div class="today-kicker">${sub}</div><h2>${title}</h2></div>
      <button class="today-close" data-act="close" aria-label="关闭">✕</button>
    </div>`;
  }

  function optionList(key, list){
    return list.map(o=>`<button class="today-opt${state[key]===o.k?' on':''}" data-pick="${key}" data-val="${o.k}">
      ${o.ic?`<span class="opt-ic">${o.ic}</span>`:''}
      <span class="opt-body"><span class="opt-label">${o.label}</span><span class="opt-sub">${o.sub||''}</span></span>
      <span class="opt-arrow">›</span>
    </button>`).join('');
  }

  function renderStep(){
    const sheet = document.getElementById('todaySheet');
    const dots = `<div class="today-dots">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>`;

    if (step === 0) {
      sheet.innerHTML = sheetHead('今天怎么玩','30 秒 · 三个问题') + dots +
        `<p class="today-q">谁跟你一起去？</p><div class="today-opts">${optionList('persona', PERSONAS)}</div>` +
        `<p class="today-note">选完直接出路线，不用打字。</p>`;
    } else if (step === 1) {
      sheet.innerHTML = sheetHead('想走多累','30 秒 · 第二个问题', true) + dots +
        `<p class="today-q">今天想走多累？</p><div class="today-opts">${optionList('load', LOADS)}</div>`;
    } else if (step === 2) {
      sheet.innerHTML = sheetHead('几点能到','30 秒 · 第三个问题', true) + dots +
        `<p class="today-q">几点能到景区？</p><div class="today-opts">${optionList('arrive', ARRIVALS)}</div>`;
    } else {
      renderResult(sheet);
    }
  }

  function renderResult(sheet){
    const r = buildRoute(state);
    const today = new Date();
    const ds = `${today.getMonth()+1} 月 ${today.getDate()} 日`;

    const rows = r.items.map((it, i)=>{
      const isSpot = it.type === 'spot';
      const meta = isSpot
        ? `停 ${it.dur} 分钟 · 出片 ${it.light}${it.travel?` · 车程 ${it.travel} 分`:''}`
        : `停 ${it.dur} 分钟 · ${it.meta}`;
      return `<li class="tl-item ${it.type}">
        <div class="tl-time">${it.t}</div>
        <div class="tl-rail"><i></i></div>
        <div class="tl-body">
          <div class="tl-name">${it.name}</div>
          <div class="tl-meta">${meta}</div>
          <div class="tl-tip">${it.tip}</div>
        </div>
      </li>`;
    }).join('');

    sheet.innerHTML = `
      <div class="today-head result">
        <div class="today-head-txt"><div class="today-kicker">ZIQUEJIE · ONE DAY</div><h2>今日路线</h2></div>
        <button class="today-close" data-act="close" aria-label="关闭">✕</button>
      </div>
      <div class="today-scroll">
        <div class="today-meta">${ds} · ${personaLabel(state.persona)} · ${loadLabel(state.load)} · ${arriveLabel(state.arrive)}</div>
        <div class="today-stats">
          <div><b>${r.stops}</b><span>站</span></div>
          <div><b>${r.totalKm}</b><span>公里车程</span></div>
          <div><b>${hhmm(r.endM)}</b><span>收工</span></div>
        </div>
        <ol class="timeline">${rows}</ol>
        <div class="today-why"><span>为什么这么排</span>${r.why}</div>
        <div class="today-warn">山里下午晒、早晚凉，带件外套；不进园就别硬排，赶不上日落不如少一站。</div>
      </div>
      <div class="today-actions">
        <button class="t-btn ghost" data-act="redo">换一版</button>
        <button class="t-btn ghost" data-act="save">存成图片</button>
        <button class="t-btn primary" data-act="push">交给鹊渠排进行程</button>
      </div>`;
    sheet.querySelector('.today-scroll').scrollTop = 0;
  }

  function pushToAgent(){
    const r = buildRoute(state);
    const seq = r.items.filter(i=>i.type==='spot').map(i=>i.name.replace('观景台','')).join(' → ');
    const msg = `按这个排进行程：${personaLabel(state.persona)}，${loadLabel(state.load)}，${arriveLabel(state.arrive)}。顺序是 ${seq}，中间按点到点留车程和吃饭时间。`;
    close();
    if (typeof window.submit === 'function') window.submit(msg);
    const box = document.getElementById('chatBox');
    if (box) box.scrollIntoView({behavior:'smooth', block:'center'});
  }

  /* ---------- 存图 ---------- */
  function exportImage(){
    const r = buildRoute(state);
    const W = 750, pad = 54;
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');

    // 先量高度
    const lineH = 30, tipSize = 22, nameSize = 28;
    const heights = r.items.map(it=>120 + (wrapCount(it.tip, tipSize, W-pad*2-70)-1)*lineH);
    const bodyH = heights.reduce((a,b)=>a+b, 0);
    const H = 396 + bodyH + 70 + 250;

    const ratio = 2;
    c.width = W*ratio; c.height = H*ratio;
    ctx.scale(ratio, ratio);

    // 底
    ctx.fillStyle = '#f6f1e4'; ctx.fillRect(0,0,W,H);
    // 头
    const g = ctx.createLinearGradient(0,0,W,240);
    g.addColorStop(0,'#1e4a36'); g.addColorStop(1,'#2f6b4f');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,248);
    ctx.fillStyle = 'rgba(217,164,65,.9)';
    ctx.fillRect(pad, 60, 46, 4);
    ctx.fillStyle = '#d9a441'; ctx.font = '600 20px sans-serif';
    ctx.fillText('ZIQUEJIE · ONE DAY', pad, 100);
    ctx.fillStyle = '#fff'; ctx.font = '700 56px sans-serif';
    ctx.fillText('今日路线', pad, 168);
    const today = new Date();
    ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.font = '400 22px sans-serif';
    ctx.fillText(`${today.getMonth()+1} 月 ${today.getDate()} 日 · ${personaLabel(state.persona)} · ${loadLabel(state.load)} · ${arriveLabel(state.arrive)}`, pad, 208);

    // 数据条
    ctx.fillStyle = '#fff'; ctx.fillRect(pad-14, 248, W-(pad-14)*2, 92);
    const stats = [[r.stops,'站'],[r.totalKm,'公里车程'],[hhmm(r.endM),'收工']];
    stats.forEach((s,i)=>{
      const x = pad + i*((W-pad*2)/3);
      ctx.fillStyle = '#1e4a36'; ctx.font = '700 34px sans-serif';
      ctx.fillText(String(s[0]), x, 296);
      ctx.fillStyle = '#7a877f'; ctx.font = '400 18px sans-serif';
      const w = ctx.measureText(String(s[0])).width;
      ctx.fillText(s[1], x + Math.max(w, 46) + 8, 294);
    });

    // 时间轴
    let y = 396;
    r.items.forEach((it, idx)=>{
      const isSpot = it.type === 'spot';
      const dotColor = isSpot ? '#2f6b4f' : (it.type==='meal' ? '#d9a441' : '#8fa79a');
      ctx.fillStyle = '#1e4a36'; ctx.font = '700 24px sans-serif';
      ctx.fillText(it.t, pad, y+6);
      ctx.fillStyle = dotColor;
      ctx.beginPath(); ctx.arc(pad+62, y, 7, 0, Math.PI*2); ctx.fill();
      if (idx < r.items.length-1) {
        ctx.strokeStyle = 'rgba(47,107,79,.28)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(pad+62, y+12);
        const nextH = 116 + wrapCount(it.tip, tipSize, W-pad*2-70)*lineH;
        ctx.lineTo(pad+62, y+nextH-6); ctx.stroke();
      }
      ctx.fillStyle = '#22302a'; ctx.font = '700 '+nameSize+'px sans-serif';
      ctx.fillText(it.name, pad+86, y+8);
      ctx.fillStyle = '#7a877f'; ctx.font = '400 20px sans-serif';
      const meta = isSpot ? `停 ${it.dur} 分钟 · 出片 ${it.light}` : `停 ${it.dur} 分钟 · ${it.meta}`;
      ctx.fillText(clipText(ctx, meta, W-pad*2-90), pad+86, y+40);
      ctx.fillStyle = '#43564c'; ctx.font = '400 '+tipSize+'px sans-serif';
      y = wrapText(ctx, it.tip, pad+86, y+74, W-pad*2-100, lineH) + 46;
    });

    // 尾
    const tailY = H - 250;
    ctx.strokeStyle = 'rgba(30,74,54,.18)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad, tailY); ctx.lineTo(W-pad, tailY); ctx.stroke();
    ctx.fillStyle = '#d9a441'; ctx.font = '600 20px sans-serif';
    ctx.fillText('为什么这么排', pad, tailY+42);
    ctx.fillStyle = '#22302a'; ctx.font = '400 23px sans-serif';
    let ty = wrapText(ctx, r.why, pad, tailY+78, W-pad*2, 34);
    ctx.fillStyle = '#7a877f'; ctx.font = '400 18px sans-serif';
    ctx.fillText('鹊渠 · 紫鹊界梯田智能体 ｜ 路线按当日光线与车程自动生成，现场以天气与路况为准', pad, Math.min(ty+48, H-40));

    c.toBlob(b=>{
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = `今天怎么玩-${new Date().toISOString().slice(0,10)}.png`;
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
    }, 'image/png');
  }

  function wrapCount(text, size, maxW){
    const c = document.createElement('canvas').getContext('2d');
    c.font = '400 '+size+'px sans-serif';
    return wrapLines(c, text, maxW).length;
  }
  function wrapLines(ctx, text, maxW){
    const out = []; let line = '';
    for (const ch of String(text||'')) {
      if (ctx.measureText(line+ch).width > maxW && line) { out.push(line); line = ch; }
      else line += ch;
    }
    if (line) out.push(line);
    return out.length ? out : [''];
  }
  function wrapText(ctx, text, x, y, maxW, lh){
    const lines = wrapLines(ctx, text, maxW);
    lines.forEach((l,i)=>ctx.fillText(l, x, y + i*lh));
    return y + (lines.length-1)*lh;
  }
  function clipText(ctx, text, maxW){
    let s = String(text||'');
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length && ctx.measureText(s+'…').width > maxW) s = s.slice(0,-1);
    return s+'…';
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', e=>{
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      state[pick.dataset.pick] = pick.dataset.val;
      step = Math.min(3, step+1);
      renderStep();
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'close') close();
    else if (a === 'back') { step = Math.max(0, step-1); renderStep(); }
    else if (a === 'redo') { state.version++; renderStep(); }
    else if (a === 'save') exportImage();
    else if (a === 'push') pushToAgent();
  });

  document.addEventListener('keydown', e=>{ if (e.key === 'Escape') close(); });

  const entry = document.getElementById('todayEntry');
  if (entry) entry.addEventListener('click', open);
  window.QuequToday = { open, save: exportImage };
})();
