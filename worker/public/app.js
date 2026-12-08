const chatBox=document.getElementById('chatBox'), deliverBox=document.getElementById('deliverBox'),
  planList=document.getElementById('planList'), stepList=document.getElementById('stepList'),
  modeBadge=document.getElementById('modeBadge'), inputForm=document.getElementById('inputForm'),
  input=document.getElementById('input'), chips=document.getElementById('chips');

const processDetails=document.querySelector('.process-details');
if(processDetails && window.matchMedia('(min-width:900px)').matches) processDetails.open=true;

const TOOL_LABELS = { search_attractions:'景点检索', list_foods:'美食查询', list_lodgings:'住宿查询', get_transport:'交通查询', get_ticket_info:'票务政策', get_season_tips:'季节贴士' };

// 接口地址：本地 / Worker 同源直连；仅 GitHub Pages 静态托管时回连线上 Worker
const SAME_ORIGIN = location.protocol !== 'file:' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname.endsWith('workers.dev'));
const API_URL = SAME_ORIGIN ? '/api/agent' : 'https://quequ-ziquejie.yinliangan46.workers.dev/api/agent';
// 静态素材：同源直出；Pages 环境回连 Worker 取图
const ASSET_BASE = SAME_ORIGIN ? '' : 'https://quequ-ziquejie.yinliangan46.workers.dev';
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
function resetPanels(){ planList.innerHTML='<li class="muted">正在拆解任务…</li>'; stepList.innerHTML='<li class="muted">等待工具调用…</li>'; deliverBox.innerHTML=''; }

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
function renderSteps(steps){ if(!steps?.length){ stepList.innerHTML='<li class="muted">兜底模式：直接调用内置知识库编排。</li>'; return; } stepList.innerHTML=''; steps.forEach(s=>{ const li=document.createElement('li'); li.className='step-item'; const label=TOOL_LABELS[s.tool]||s.tool; const args=Object.keys(s.args||{}).length?esc(JSON.stringify(s.args)):'无参数'; li.innerHTML=`<div class="tool">${esc(label)}</div><div class="args">参数 ${args}</div><div class="summary">${esc(s.summary)}</div>`; stepList.appendChild(li); }); }

function sectionCard(title, innerHtml){
  const card=document.createElement('div'); card.className='section-card';
  card.innerHTML=`<h3 class="section-title">${esc(title)}</h3>${innerHtml||''}`;
  return card;
}
function tagChips(tags){ return (tags||[]).map(t=>`<span class="item-badge">${esc(t)}</span>`).join(''); }
function imgOrFallback(src, alt, cls){
  if(!src) return `<div class="thumb-ph ${cls||''}"><span>实景</span></div>`;
  return `<img class="thumb-ph ${cls||''}" src="${esc(assetUrl(src))}" alt="${esc(alt||'')}" onerror="this.outerHTML='<div class=&quot;thumb-ph ${cls||''}&quot;><span>实景</span></div>'">`;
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
      <img src="${esc(assetUrl(item.img))}" alt="${esc(item.name||'')}" onerror="this.closest('.detail-hero').classList.add('img-failed')">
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
    if(item.category) cells.push(['类型',item.category]);
    if(item.bestTime) cells.push(['最佳时段',item.bestTime]);
    if(typeof item.lng==='number') cells.push(['坐标',`${item.lng.toFixed(4)}, ${item.lat.toFixed(4)}`]);
  } else if(kind==='food'){
    if(item.price) cells.push(['人均',item.price]);
  } else if(kind==='lodging'){
    if(item.level) cells.push(['类型',item.level]);
    if(item.price) cells.push(['价格',item.price]);
    if(item.area) cells.push(['位置',item.area]);
  }
  if(cells.length){
    const n=cells.length;
    html += `<div class="detail-grid">${cells.map((c,i)=>`<div class="grid-cell${n%2 && i===n-1?' full':''}"><div class="cell-label">${c[0]}</div><div class="cell-value">${esc(c[1])}</div></div>`).join('')}</div>`;
  }

  // 标签云
  if(item.tags && item.tags.length){
    html += `<div class="detail-badges">${item.tags.map(t=>`<span class="item-badge">${esc(t)}</span>`).join('')}</div>`;
  }

  // 描述段落
  if(item.desc) html += `<p class="detail-desc">${esc(item.desc)}</p>`;

  // 贴士高亮块
  if(kind==='poi' && item.tip) html += `<div class="detail-tip"><div>${esc(item.tip)}</div></div>`;

  // 全景入口
  if(kind==='poi' && item.panoUrl) html += `<button class="pano-chip detail-action" id="detailPanoBtn">打开 720° 全景</button>`;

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
  head.innerHTML=`<div class="kicker">紫鹊界 · 行程提案</div><h2>${esc(r.title||'紫鹊界梯田行程')}</h2><p>${esc(r.summary||'')}</p>`; deliverBox.appendChild(head);

  if (r.pois && r.pois.length) {
    const mapCard=document.createElement('div'); mapCard.className='section-card';
    mapCard.innerHTML=`<h3 class="section-title">行程线路</h3><div class="map-box" id="amapBox"></div>`;
    deliverBox.appendChild(mapCard);
    renderMap(r.pois, mapCard.querySelector('#amapBox'));

    const poiCard=sectionCard('途经点位','');
    const rows=r.pois.map((p,i)=>`
      <button class="media-row" data-kind="poi" data-i="${i}">
        ${imgOrFallback(p.img, p.name, 'thumb-sm')}
        <span class="media-row-body">
          <span class="media-row-name">${i+1}. ${esc(p.name)}</span>
          <span class="media-row-meta">${[p.category,p.bestTime].filter(Boolean).map(esc).join(' · ') || '观景台'}</span>
        </span>
        <span class="media-row-arrow">›</span>
      </button>`).join('');
    poiCard.insertAdjacentHTML('beforeend',`<div class="media-list">${rows}</div>`);
    poiCard.querySelectorAll('.media-row').forEach(btn=>btn.addEventListener('click',()=>openDetail('poi', r.pois[+btn.dataset.i])));
    deliverBox.appendChild(poiCard);
  }

  // 每日行程：紧凑时间轴 + 住宿/餐饮单行
  if (r.itinerary && r.itinerary.length) {
    const dayGroups=r.itinerary.map((day,di)=>{
      const steps=[
        {label:'上午', value:day.morning},
        {label:'下午', value:day.afternoon},
        {label:'傍晚', value:day.evening}
      ].filter(n=>n.value && String(n.value).trim());
      const route=steps.map(n=>`
        <div class="day-step">
          <span class="step-time">${esc(n.label)}</span>
          <p class="step-text">${esc(n.value)}</p>
        </div>`).join('');
      const foodText=[day.noon,day.food].filter(Boolean).join('；');
      const facts=[
        day.lodging?`<div class="day-fact"><span>住</span>${esc(day.lodging)}</div>`:'',
        foodText?`<div class="day-fact"><span>食</span>${esc(foodText)}</div>`:''
      ].join('');
      return `<div class="day-group">
        <div class="day-head"><span class="day-no">${String(di+1).padStart(2,'0')}</span><span class="day-name">${esc(day.day)}</span></div>
        <div class="day-route">${route}</div>
        ${facts?`<div class="day-facts">${facts}</div>`:''}
      </div>`;
    }).join('');
    const card=sectionCard('每日行程',`<div class="group-list">${dayGroups}</div>`);
    deliverBox.appendChild(card);
    card.querySelectorAll('.day-step').forEach(step=>{
      const text=step.querySelector('.step-text');
      if(text && text.scrollHeight>text.clientHeight+2) step.classList.add('expandable');
      step.addEventListener('click',()=>{ if(step.classList.contains('expandable')) step.classList.toggle('open'); });
    });
  }

  // 美食推荐（带图卡片，可点开详情）
  if (r.foods && r.foods.length) {
    const cards=r.foods.map((f,i)=>`
      <button class="food-card" data-kind="food" data-i="${i}">
        ${imgOrFallback(f.img, f.name, 'thumb-food')}
        <span class="food-name">${esc(f.name)}</span>
        <span class="food-price">${esc(f.price||'')}</span>
      </button>`).join('');
    const card=sectionCard('美食推荐',`<div class="food-grid">${cards}</div>`);
    card.querySelectorAll('.food-card').forEach(btn=>btn.addEventListener('click',()=>openDetail('food', r.foods[+btn.dataset.i])));
    deliverBox.appendChild(card);
  }

  // 交通安排
  if (r.transports && r.transports.length) {
    const rows=r.transports.map(t=>`<div class="item-row"><div class="item-head"><span class="item-title">${esc(t.mode)}</span>${t.fit?`<span class="item-badge">${esc(t.fit)}</span>`:''}</div><div class="item-desc">${esc(t.detail||'')}${t.note?`（${esc(t.note)}）`:''}</div></div>`).join('');
    deliverBox.appendChild(sectionCard('交通安排',`<div class="group-list">${rows}</div>`));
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
    const card=sectionCard('住宿推荐',`<div class="media-list">${rows}</div>`);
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
  deliverBox.appendChild(sectionCard('预订与查询',bookHtml));

  if (r.budget?.length){
    const b=sectionCard('费用构成','');
    const rows=r.budget.map(i=>`<tr><td>${esc(i.item)}</td><td>${esc(i.note)}</td><td>${esc(i.estimate)}</td></tr>`).join('');
    b.insertAdjacentHTML('beforeend',`<div class="table-wrap"><table class="budget"><thead><tr><th>项目</th><th>说明</th><th>估算</th></tr></thead><tbody>${rows}</tbody></table></div>`);
    deliverBox.appendChild(b);
  }
  if (r.tips?.length){
    const t=sectionCard('出行贴士',`<ul class="tips-list">${r.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);
    deliverBox.appendChild(t);
  }

  window.__quequResult = r;
  document.dispatchEvent(new CustomEvent('quequ:deliver', { detail:r }));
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
    panoBody.innerHTML=`<div class="pano-empty"><div class="big">720°</div><div>「${esc(p.name)}」的芊云全景尚未接入。</div><div>把该点位的芊云全景作品链接填入后，将在此打开 720 实景。</div></div>`;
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
    const resp = await fetch(API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ message:text }) });
    if (!resp.ok) throw new Error(`接口 ${resp.status}`);
    result = await resp.json();
  } catch (e) {
    loading.remove();
    appendMsg('连接后端失败：'+e.message+'，请稍后重试。','agent');
    return;
  }
  loading.remove();
  if (result.mode === 'chat') {
    modeBadge.textContent = '行程咨询';
    modeBadge.className = 'badge fallback';
    deliverBox.innerHTML = '';
    planList.innerHTML = '<li class="muted">闲聊咨询，未进入行程编排。</li>';
    stepList.innerHTML = '<li class="muted">未调用知识库检索。</li>';
    appendMsg(result.reply || '', 'agent');
    return;
  }
  modeBadge.textContent = result.mode==='llm' ? 'DeepSeek 在线' : '本地知识库';
  modeBadge.className = 'badge ' + (result.mode==='llm'?'llm':'fallback');
  renderPlan(result.plan); renderSteps(result.steps); renderDeliver(result);
  if (result.agentError) appendMsg('模型接口提示：'+result.agentError+'，已切换本地规则为你编排。','agent');
}

inputForm.addEventListener('submit', e=>{ e.preventDefault(); submit(input.value); input.value=''; });
chips.addEventListener('click', e=>{ if(e.target.classList.contains('chip')) submit(e.target.textContent); });

// 供增强脚本（此刻出片卡 / 集章册 / 海报）复用的最小接口
window.QueQu = { assetUrl, openDetail, esc };
