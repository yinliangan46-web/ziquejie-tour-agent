const chatBox=document.getElementById('chatBox'), deliverBox=document.getElementById('deliverBox'),
  planList=document.getElementById('planList'), stepList=document.getElementById('stepList'),
  checkList=document.getElementById('checkList'),
  modeBadge=document.getElementById('modeBadge'), inputForm=document.getElementById('inputForm'),
  input=document.getElementById('input'), chips=document.getElementById('chips');

const CONFLICT_LABELS = {
  SUNRISE_CONFLICT:'日出点冲突', ROUTE_BACKTRACK:'点位来回绕', DAY_OVERLOAD:'一天太满',
  DAY_TOO_FAR:'单日车程过长', LODGING_FAR_FROM_SUNRISE:'住太远赶日出',
  SUNSET_NO_SPOT:'日落没机位', UNKNOWN_SPOT:'点位不在库里', PRICE_HARDCODED:'门票写了死价'
};

/* ---------- 会话记忆：上一版行程 + 最近几轮对话，支持“改一下” ---------- */
const MEM_KEY = 'quequ_mem_v1';
let MEM = { history:[], prev:null };
try { MEM = Object.assign(MEM, JSON.parse(localStorage.getItem(MEM_KEY) || '{}')); } catch(e) {}
function saveMem(){ try { localStorage.setItem(MEM_KEY, JSON.stringify({ history:MEM.history.slice(-8), prev:MEM.prev })); } catch(e) {} }

const TOOL_LABELS = { search_attractions:'景点检索', list_foods:'美食查询', list_lodgings:'住宿查询', get_transport:'交通查询', get_ticket_info:'票务政策', get_season_tips:'季节贴士' };

// 接口地址：同源 Worker（含自定义域名）走相对路径；GitHub Pages 等纯静态托管回连 Worker 公网地址
const STATIC_ONLY = /github\.io$/.test(location.hostname);
const API_URL = STATIC_ONLY ? 'https://quequ-ziquejie.yinliangan46.workers.dev/api/agent' : '/api/agent';
// 静态素材：Worker 同源直出；纯静态托管回连 Worker 取图
const ASSET_BASE = STATIC_ONLY ? 'https://quequ-ziquejie.yinliangan46.workers.dev' : '';
function assetUrl(src){
  if(!src) return src;
  if(src.indexOf('http')===0) return src;
  var p = src.startsWith('./') ? src.slice(2) : src;
  if(p.charAt(0)!=='/') p = '/'+p;
  return ASSET_BASE + p;
}

// 全景弹窗与通用详情弹窗
const panoModal=document.getElementById('panoModal'), panoTitle=document.getElementById('panoTitle'),
  panoBody=document.getElementById('panoBody'), panoClose=document.getElementById('panoClose');
const detailModal=document.getElementById('detailModal'), detailTitle=document.getElementById('detailTitle'),
  detailBody=document.getElementById('detailBody'), detailClose=document.getElementById('detailClose');
let leafletPromise=null;

function esc(str){ return String(str ?? '')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function appendMsg(text, role){ const d=document.createElement('div'); d.className=`msg ${role}`; d.textContent=text; chatBox.appendChild(d); chatBox.scrollTop=chatBox.scrollHeight; return d; }
function resetPanels(){ planList.innerHTML='<li class="muted">正在拆解任务…</li>'; stepList.innerHTML='<li class="muted">等待工具调用…</li>'; checkList.innerHTML='<li class="muted">整理完会自检一遍…</li>'; deliverBox.innerHTML=''; }

function renderChecks(checks){
  if(!checks || !checks.length){ checkList.innerHTML='<li class="muted">本次未产生自检记录。</li>'; return; }
  checkList.innerHTML='';
  checks.forEach(c=>{
    const li=document.createElement('li');
    li.className='plan-item '+(c.ok?'check-ok':'check-bad');
    const names=(c.conflicts||[]).map(x=>CONFLICT_LABELS[x.code]||x.code);
    if(c.round==='fallback'){
      li.textContent = c.ok ? '兜底方案自检：通过' : `兜底方案自检：仍有 ${names.length} 处提示（${names.join('、')}）`;
    } else if(c.ok){
      li.textContent = `第 ${c.round} 轮交付：自检通过（${c.stats.days} 天 · ${c.stats.spots} 个点位 · 约 ${c.stats.km} km）`;
    } else {
      li.textContent = `第 ${c.round} 轮交付：发现 ${names.length} 处问题（${names.join('、')}），已打回重排`;
    }
    checkList.appendChild(li);
  });
}

function looksLikeJson(t){ return /"\s*(title|itinerary|summary|morning|noon)\s*"\s*:/.test(t); }
function renderPlan(plan){
  if(!plan?.length){ planList.innerHTML='<li class="muted">本次由规则兜底，未产生模型思考过程。</li>'; return; }
  planList.innerHTML='';
  plan.forEach(p=>{
    const thought=(p.thought||'').trim();
    if(!thought || looksLikeJson(thought)) return;
    const li=document.createElement('li'); li.className='plan-item'; li.textContent=thought; planList.appendChild(li);
  });
  if(!planList.children.length) planList.innerHTML='<li class="muted">本次由规则兜底，未产生模型思考过程。</li>';
}
function renderSteps(steps){ if(!steps?.length){ stepList.innerHTML='<li class="muted">兜底模式：直接调用内置知识库编排。</li>'; return; } stepList.innerHTML=''; steps.forEach(s=>{ const li=document.createElement('li'); li.className='step-item'; const label=TOOL_LABELS[s.tool]||s.tool; const args=Object.keys(s.args||{}).length?esc(JSON.stringify(s.args)):'无参数'; li.innerHTML=`<div class="tool">🔧 ${esc(label)}</div><div class="args">参数：${args}</div><div class="summary">${esc(s.summary)}</div>`; stepList.appendChild(li); }); }

function sectionCard(icon, title, innerHtml){
  const card=document.createElement('div'); card.className='section-card';
  card.innerHTML=`<h3 class="section-title">${icon} ${esc(title)}</h3>${innerHtml||''}`;
  return card;
}
function tagChips(tags){ return (tags||[]).map(t=>`<span class="item-badge">${esc(t)}</span>`).join(''); }
function imgOrFallback(src, alt, cls){
  if(!src) return `<div class="thumb-ph ${cls||''}"><span>🖼️</span></div>`;
  return `<img class="thumb-ph ${cls||''}" src="${esc(assetUrl(src))}" alt="${esc(alt||'')}" onerror="this.outerHTML='<div class=&quot;thumb-ph ${cls||''}&quot;><span>🖼️</span></div>'">`;
}

/* ---------- 通用详情弹窗 ---------- */
function openDetail(kind, item){
  if(!item) return;
  detailTitle.textContent = item.name || '详情';
  const kindLabel = kind==='poi' ? '景点' : kind==='food' ? '美食' : '住宿';
  let html = '';

  // 顶部大图 + 渐变遮罩 + 标题压图
  if(item.img){
    html += `<div class="detail-hero">
      <img src="${esc(assetUrl(item.img))}" alt="${esc(item.name||'')}" onerror="this.parentElement.classList.add('no-img')">
      <div class="hero-shade"></div>
      <div class="hero-title"><span class="hero-kind">${kindLabel}</span><h2>${esc(item.name||'')}</h2></div>
    </div>`;
  }

  html += `<div class="detail-sheet">`;
  if(!item.img){
    html += `<div class="detail-head"><span class="hero-kind">${kindLabel}</span><h2>${esc(item.name||'')}</h2></div>`;
  }

  // 信息分栏网格
  const cells=[];
  if(kind==='poi'){
    if(item.category) cells.push(['🏷️','类型',item.category]);
    if(item.bestTime) cells.push(['⏰','最佳时段',item.bestTime]);
    if(typeof item.lng==='number') cells.push(['📍','坐标',`${item.lng.toFixed(4)}, ${item.lat.toFixed(4)}`]);
  } else if(kind==='food'){
    if(item.price) cells.push(['💰','人均',item.price]);
  } else if(kind==='lodging'){
    if(item.level) cells.push(['🏨','类型',item.level]);
    if(item.price) cells.push(['💰','价格',item.price]);
    if(item.area) cells.push(['📍','位置',item.area]);
  }
  if(cells.length){
    html += `<div class="detail-grid">${cells.map(c=>`<div class="grid-cell"><div class="cell-ic">${c[0]}</div><div class="cell-meta"><div class="cell-label">${c[1]}</div><div class="cell-value">${esc(c[2])}</div></div></div>`).join('')}</div>`;
  }

  // 标签云
  if(item.tags && item.tags.length){
    html += `<div class="detail-badges">${item.tags.map(t=>`<span class="item-badge">${esc(t)}</span>`).join('')}</div>`;
  }

  // 描述段落
  if(item.desc) html += `<p class="detail-desc">${esc(item.desc)}</p>`;

  // 贴士高亮块
  if(kind==='poi' && item.tip) html += `<div class="detail-tip"><span class="tip-ic">💡</span><div>${esc(item.tip)}</div></div>`;

  // 全景入口
  if(kind==='poi' && item.panoUrl) html += `<button class="pano-chip detail-action" id="detailPanoBtn">🏞️ 打开 720 全景</button>`;

  html += `</div>`;
  detailBody.innerHTML = html;
  const panoBtn=document.getElementById('detailPanoBtn');
  if(panoBtn) panoBtn.addEventListener('click',()=>{ closeDetail(); openPano(item); });
  detailModal.classList.add('open');
}
function closeDetail(){ detailModal.classList.remove('open'); detailBody.innerHTML=''; }
detailClose.addEventListener('click', closeDetail);
detailModal.addEventListener('click', e=>{ if(e.target===detailModal) closeDetail(); });

function renderDeliver(r){
  deliverBox.innerHTML='';
  const head=document.createElement('div'); head.className='trip-head';
  const lastCheck=(r.checks||[]).slice(-1)[0];
  const checkTag = lastCheck ? `<span class="selfcheck ${lastCheck.ok?'ok':'bad'}">${lastCheck.ok?'自检通过':'已按自检修正'}</span>` : '';
  head.innerHTML=`<div class="kicker">Ziquejie Terrace · AI Itinerary ${checkTag}</div><h2>${esc(r.title||'紫鹊界梯田行程')}</h2><p>${esc(r.summary||'')}</p>`; deliverBox.appendChild(head);

  if (r.pois && r.pois.length) {
    const mapCard=document.createElement('div'); mapCard.className='section-card';
    mapCard.innerHTML=`<h3 class="section-title">🗺️ 行程线路地图</h3><div class="map-box" id="amapBox"></div>`;
    deliverBox.appendChild(mapCard);
    renderMap(r.pois, mapCard.querySelector('#amapBox'));

    const poiCard=sectionCard('📍','途经点位 · 实景详情','');
    const rows=r.pois.map((p,i)=>`
      <button class="media-row" data-kind="poi" data-i="${i}">
        ${imgOrFallback(p.img, p.name, 'thumb-sm')}
        <span class="media-row-body">
          <span class="media-row-name">${i+1}. ${esc(p.name)}</span>
          <span class="media-row-meta">${p.bestTime?(esc(p.bestTime)+' · '):''}${typeof p.lng==='number'?`${p.lng.toFixed(4)}, ${p.lat.toFixed(4)}`:'坐标待补'}</span>
        </span>
        <span class="media-row-arrow">详情 ›</span>
      </button>`).join('');
    poiCard.insertAdjacentHTML('beforeend',`<div class="media-list">${rows}</div>`);
    poiCard.querySelectorAll('.media-row').forEach(btn=>btn.addEventListener('click',()=>openDetail('poi', r.pois[+btn.dataset.i])));
    deliverBox.appendChild(poiCard);
  }

  // 景点节点：按天分组的时段大卡片
  if (r.itinerary && r.itinerary.length) {
    const dayGroups=r.itinerary.map(day=>{
      const slots=[
        {icon:'🌅', label:'上午抵达', value:day.morning},
        {icon:'🍚', label:'午餐', value:day.noon},
        {icon:'🌤', label:'下午', value:day.afternoon},
        {icon:'🌆', label:'傍晚 / 夜晚', value:day.evening},
        {icon:'🏨', label:'当晚住宿', value:day.lodging},
        {icon:'🍜', label:'当日餐饮', value:day.food}
      ].filter(n=>n.value && String(n.value).trim());
      const rows=slots.map(n=>`
        <div class="slot-card">
          <div class="slot-head"><span class="slot-icon">${n.icon}</span><span class="slot-label">${esc(n.label)}</span></div>
          <div class="slot-value">${esc(n.value)}</div>
        </div>`).join('');
      return `<div class="day-group"><div class="day-sub">${esc(day.day)}</div>${rows}</div>`;
    }).join('');
    deliverBox.appendChild(sectionCard('🗺️','景点节点',`<div class="group-list">${dayGroups}</div>`));
  }

  // 美食推荐（带图卡片，可点开详情）
  if (r.foods && r.foods.length) {
    const cards=r.foods.map((f,i)=>`
      <button class="food-card" data-kind="food" data-i="${i}">
        ${imgOrFallback(f.img, f.name, 'thumb-food')}
        <span class="food-name">${esc(f.name)}</span>
        <span class="food-price">${esc(f.price||'')}</span>
      </button>`).join('');
    const card=sectionCard('🍚','美食推荐',`<div class="food-grid">${cards}</div>`);
    card.querySelectorAll('.food-card').forEach(btn=>btn.addEventListener('click',()=>openDetail('food', r.foods[+btn.dataset.i])));
    deliverBox.appendChild(card);
  }

  // 交通安排
  if (r.transports && r.transports.length) {
    const rows=r.transports.map(t=>`<div class="item-row"><div class="item-head"><span class="item-arrow">➜</span><span class="item-title">${esc(t.mode)}</span>${t.fit?`<span class="item-badge">${esc(t.fit)}</span>`:''}</div><div class="item-desc">${esc(t.detail||'')}${t.note?`（${esc(t.note)}）`:''}</div></div>`).join('');
    deliverBox.appendChild(sectionCard('✈️','交通安排',`<div class="group-list">${rows}</div>`));
  }

  // 住宿推荐（带图卡片，可点开详情）
  if (r.lodgings && r.lodgings.length) {
    const rows=r.lodgings.map((l,i)=>`
      <button class="media-row" data-kind="lodging" data-i="${i}">
        ${imgOrFallback(l.img, l.name, 'thumb-sm')}
        <span class="media-row-body">
          <span class="media-row-name">${esc(l.name)}</span>
          <span class="media-row-meta">${esc(l.area||'')}${l.price?` · ${esc(l.price)}`:''}</span>
        </span>
        <span class="media-row-arrow">详情 ›</span>
      </button>`).join('');
    const card=sectionCard('🏨','住宿推荐',`<div class="media-list">${rows}</div>`);
    card.querySelectorAll('.media-row').forEach(btn=>btn.addEventListener('click',()=>openDetail('lodging', r.lodgings[+btn.dataset.i])));
    deliverBox.appendChild(card);
  }

  // 预订入口
  const bookLinks=[
    {title:'携程机票', sub:'查询往返航班', url:'https://flights.ctrip.com/'},
    {title:'12306 火车票', sub:'查询高铁 / 动车', url:'https://www.12306.cn/index/'},
    {title:'携程景点门票', sub:'门票与预约查询', url:'https://you.ctrip.com/sight/'},
    {title:'携程酒店', sub:'查询住宿价格', url:'https://hotels.ctrip.com/'}
  ];
  const bookHtml=`<div class="book-grid">${bookLinks.map(b=>`<a class="book-card" href="${esc(b.url)}" target="_blank" rel="noopener"><div class="book-title">${esc(b.title)}</div><div class="book-sub">${esc(b.sub)}</div></a>`).join('')}</div>`;
  deliverBox.appendChild(sectionCard('🔗','预订入口',bookHtml));

  if (r.budget?.length){
    const b=sectionCard('💰','费用构成（估算口径）','');
    const rows=r.budget.map(i=>`<tr><td>${esc(i.item)}</td><td>${esc(i.note)}</td><td>${esc(i.estimate)}</td></tr>`).join('');
    b.insertAdjacentHTML('beforeend',`<div class="table-wrap"><table class="budget"><thead><tr><th>项目</th><th>说明</th><th>估算</th></tr></thead><tbody>${rows}</tbody></table></div>`);
    deliverBox.appendChild(b);
  }
  if (r.tips?.length){
    const t=sectionCard('🎒','出行贴士',`<ul class="tips-list">${r.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);
    deliverBox.appendChild(t);
  }

  // 接着改：把“改一下”这类真实动作变成一键，验证记忆是否生效
  const follows=['太赶了，砍掉一站','换成带老人，走慢一点','加一晚景区里的民宿','把日落那站挪到第二天'];
  const fr=document.createElement('div'); fr.className='follow-row';
  fr.innerHTML=`<span class="follow-label">接着改</span>`+follows.map(t=>`<button class="chip follow" type="button">${t}</button>`).join('');
  fr.querySelectorAll('.follow').forEach(b=>b.addEventListener('click',()=>submit(b.textContent)));
  deliverBox.appendChild(fr);
}

function loadLeaflet(){
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject)=>{
    if (window.L){ resolve(window.L); return; }
    const urls = [
      'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
      'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    ];
    let idx = 0;
    const tryNext = ()=>{
      if (idx >= urls.length){ reject(new Error('Leaflet 加载失败')); return; }
      const s=document.createElement('script');
      const timer=setTimeout(()=>{ s.remove(); idx++; tryNext(); }, 6000);
      s.src=urls[idx];
      s.onload=()=>{ clearTimeout(timer); if (window.L) resolve(window.L); else { idx++; tryNext(); } };
      s.onerror=()=>{ clearTimeout(timer); s.remove(); idx++; tryNext(); };
      document.head.appendChild(s);
    };
    tryNext();
  });
  return leafletPromise;
}

function fallbackSvg(pois){
  const xs=pois.map(p=>p.lng), ys=pois.map(p=>p.lat);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const W=100,H=60,pad=13;
  const px=l=>maxX===minX?50:pad+(l-minX)/(maxX-minX)*(W-2*pad);
  const py=t=>maxY===minY?30:pad+(1-(t-minY)/(maxY-minY))*(H-2*pad);
  const pts=pois.map(p=>[px(p.lng),py(p.lat)]);
  const line=pts.map((q,i)=>`${i?'L':'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  const dots=pois.map((p,i)=>`<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="3.2" fill="#2f6b4f"/><text x="${(pts[i][0]+4).toFixed(1)}" y="${(pts[i][1]+3).toFixed(1)}" font-size="5" fill="#1e4a36">${i+1}</text>`).join('');
  return `<div class="map-fallback"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${line}" fill="none" stroke="#d9a441" stroke-width="1.5"/>${dots}</svg><span>线路示意图（地图未就绪时展示）</span></div>`;
}

function renderMap(pois, box){
  if (!box) return;
  box.innerHTML = fallbackSvg(pois);
  loadLeaflet().then(L=>{
    try {
      const latlngs = pois.map(p=>[p.lat, p.lng]);
      const map = L.map(box, { zoomControl:true, attributionControl:false, minZoom:10, maxZoom:16, zoomSnap:0.5, zoomDelta:0.5 });
      map.setView(latlngs[0], 13);

      // 多瓦片源依次兜底：高德路网（GCJ-02）→ 腾讯路网 → OSM；某源瓦片报错超阈值即切下一个
      const sources = [
        { url:'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', sub:['1','2','3','4'] },
        { url:'https://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={y}&styleid=1&scene=0&version=347', sub:['0','1','2','3'] },
        { url:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', sub:['a','b','c'] }
      ];
      let ready = false, activeLayer = null, failCount = 0, sourceIdx = 0;
      const markReady = ()=>{ ready = true; };

      const attachSource = (idx)=>{
        if (idx >= sources.length) return;
        const src = sources[idx];
        const layer = L.tileLayer(src.url, { subdomains:src.sub, maxZoom:16, crossOrigin:false });
        failCount = 0;
        layer.on('tileerror', ()=>{
          failCount += 1;
          if (failCount >= 4 && activeLayer) { layer.remove(); attachSource(idx+1); }
        });
        layer.on('tileload', markReady);
        layer.addTo(map);
        activeLayer = layer;
      };
      attachSource(0);

      map.on('load', markReady);
      map.on('resize', ()=>map.invalidateSize());

      pois.forEach((p,i)=>{
        const icon = L.divIcon({ className:'leaf-dot-wrap', html:`<div class="leaf-dot">${i+1}</div>`, iconSize:[28,28], iconAnchor:[14,14] });
        L.marker([p.lat, p.lng], { icon, title:`${i+1}. ${p.name}` }).addTo(map);
      });
      if (pois.length>1) L.polyline(latlngs, { color:'#2f6b4f', weight:4, opacity:.9 }).addTo(map);
      map.fitBounds(latlngs, { padding:[20,20], maxZoom:14 });

      // 容器可能在布局未完成时初始化，延时校正尺寸，避免放大后瓦片错位/空白
      setTimeout(()=>{ map.invalidateSize(); }, 200);
      // 6 秒内仍未取到任何瓦片，才回退离线线路示意
      setTimeout(()=>{ if(!ready) box.innerHTML = fallbackSvg(pois); }, 6000);
    } catch (err) { box.innerHTML = fallbackSvg(pois); }
  }).catch(()=>{ /* Leaflet 加载失败，保留已渲染的线路示意 */ });
}

function openPano(p){
  panoTitle.textContent=`${p.name} · 芊云全景`;
  if (p.panoUrl){
    panoBody.innerHTML=`<iframe src="${esc(p.panoUrl)}" allow="fullscreen" referrerpolicy="no-referrer"></iframe>`;
  } else {
    panoBody.innerHTML=`<div class="pano-empty"><div class="big">🏞️</div><div>「${esc(p.name)}」的芊云全景尚未接入。</div><div>把该点位的芊云全景作品链接填入后，将在此打开 720 实景。</div></div>`;
  }
  panoModal.classList.add('open');
}
panoClose.addEventListener('click',()=>{ panoModal.classList.remove('open'); panoBody.innerHTML=''; });
panoModal.addEventListener('click',e=>{ if (e.target===panoModal){ panoModal.classList.remove('open'); panoBody.innerHTML=''; } });

async function submit(message){
  const text=message.trim(); if(!text) return;
  appendMsg(text,'user'); resetPanels();
  const loading=appendMsg('鹊渠正在拆解需求、调用工具并编排行程…','agent loading');
  let result;
  try {
    const resp = await fetch(API_URL, { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ message:text, history:MEM.history.slice(-6), prev:MEM.prev }) });
    if (!resp.ok) throw new Error(`接口 ${resp.status}`);
    result = await resp.json();
  } catch (e) {
    loading.remove();
    appendMsg('连接后端失败：'+e.message+'，请稍后重试。','agent');
    return;
  }
  loading.remove();
  if (result.mode === 'chat') {
    modeBadge.textContent = '闲聊应答';
    modeBadge.className = 'badge fallback';
    deliverBox.innerHTML = '';
    planList.innerHTML = '<li class="muted">闲聊咨询，未进入行程编排。</li>';
    stepList.innerHTML = '<li class="muted">未调用知识库检索。</li>';
    checkList.innerHTML = '<li class="muted">未进入交付，无需自检。</li>';
    appendMsg(result.reply || '', 'agent');
    MEM.history.push({role:'user',content:text},{role:'assistant',content:result.reply||''});
    saveMem();
    return;
  }
  modeBadge.textContent = result.mode==='llm' ? 'DeepSeek 在线' : '规则兜底模式';
  modeBadge.className = 'badge ' + (result.mode==='llm'?'llm':'fallback');
  renderPlan(result.plan); renderSteps(result.steps); renderChecks(result.checks); renderDeliver(result);
  if (result.agentError) appendMsg('模型接口提示：'+result.agentError+'，已切换本地规则为你编排。','agent');

  // 记住这一版，下一句“改一下”才有东西可改
  MEM.prev = { title:result.title, summary:result.summary, itinerary:result.itinerary, budget:result.budget, tips:result.tips };
  MEM.history.push({role:'user',content:text},{role:'assistant',content:result.answer||result.summary||''});
  saveMem();
}

inputForm.addEventListener('submit', e=>{ e.preventDefault(); submit(input.value); input.value=''; });
chips.addEventListener('click', e=>{ if(e.target.classList.contains('chip')) submit(e.target.textContent); });
