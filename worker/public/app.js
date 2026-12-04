const chatBox=document.getElementById('chatBox'), deliverBox=document.getElementById('deliverBox'),
  planList=document.getElementById('planList'), stepList=document.getElementById('stepList'),
  modeBadge=document.getElementById('modeBadge'), inputForm=document.getElementById('inputForm'),
  input=document.getElementById('input'), chips=document.getElementById('chips');

const TOOL_LABELS = { search_attractions:'景点检索', list_foods:'美食查询', list_lodgings:'住宿查询', get_transport:'交通查询', get_ticket_info:'票务政策', get_season_tips:'季节贴士' };

// 地图底座：Leaflet + 高德免鉴权栅格瓦片，无需 JS API Key，避免白名单/安全密钥鉴权失败导致空图。
const panoModal=document.getElementById('panoModal'), panoTitle=document.getElementById('panoTitle'),
  panoBody=document.getElementById('panoBody'), panoClose=document.getElementById('panoClose');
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
    if(!thought || looksLikeJson(thought)) return; // 不把原始交付 JSON 铺到工作过程里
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
function itemRow(title, badge, desc){
  return `<div class="item-row">
    <div class="item-head"><span class="item-title">${esc(title)}</span>${badge?`<span class="item-badge">${esc(badge)}</span>`:''}</div>
    ${desc?`<div class="item-desc">${esc(desc)}</div>`:''}
  </div>`;
}

function renderDeliver(r){
  deliverBox.innerHTML='';
  const head=document.createElement('div'); head.className='trip-head';
  head.innerHTML=`<div class="kicker">Ziquejie Terrace · AI Itinerary</div><h2>${esc(r.title||'紫鹊界梯田行程')}</h2><p>${esc(r.summary||'')}</p>`; deliverBox.appendChild(head);

  if (r.pois && r.pois.length) {
    const mapCard=document.createElement('div'); mapCard.className='section-card';
    mapCard.innerHTML=`<h3 class="section-title">🗺️ 行程线路地图</h3><div class="map-box" id="amapBox"></div>`;
    deliverBox.appendChild(mapCard);
    renderMap(r.pois, mapCard.querySelector('#amapBox'));

    const poiCard=sectionCard('📍','途经点位 · 实景全景','');
    const rows=r.pois.map((p,i)=>`
      <div class="poi-row">
        <div><div class="poi-name">${i+1}. ${esc(p.name)}</div><div class="poi-meta">${typeof p.lng==='number'?`${p.lng.toFixed(4)}, ${p.lat.toFixed(4)}`:'坐标待补'}</div></div>
        <button class="pano-chip ${p.panoUrl?'':'off'}" data-poi="${i}">${p.panoUrl?'🏞️ 芊云全景':'🏞️ 全景待接入'}</button>
      </div>`).join('');
    poiCard.querySelector('.section-title').insertAdjacentHTML('afterend',`<div class="poi-list">${rows}</div>`);
    deliverBox.appendChild(poiCard);
    poiCard.querySelectorAll('.pano-chip').forEach(btn=>btn.addEventListener('click',()=>openPano(r.pois[+btn.dataset.poi])));
  }

  // 景点节点：按天分组的条目列表
  if (r.itinerary && r.itinerary.length) {
    const dayGroups=r.itinerary.map(day=>{
      const slots=[
        {label:'上午抵达', value:day.morning},
        {label:'午餐', value:day.noon},
        {label:'下午', value:day.afternoon},
        {label:'傍晚 / 夜晚', value:day.evening},
        {label:'当晚住宿', value:day.lodging},
        {label:'当日餐饮', value:day.food}
      ].filter(n=>n.value && String(n.value).trim());
      const rows=slots.map(n=>itemRow(n.label,'',n.value)).join('');
      return `<div class="day-group"><div class="day-sub">${esc(day.day)}</div>${rows}</div>`;
    }).join('');
    deliverBox.appendChild(sectionCard('🗺️','景点节点',`<div class="group-list">${dayGroups}</div>`));
  }

  // 美食推荐
  if (r.foods && r.foods.length) {
    const rows=r.foods.map(f=>itemRow(f.name, f.price||'', f.desc||'')).join('');
    deliverBox.appendChild(sectionCard('🍚','美食推荐',`<div class="group-list">${rows}</div>`));
  }

  // 交通安排
  if (r.transports && r.transports.length) {
    const rows=r.transports.map(t=>`<div class="item-row"><div class="item-head"><span class="item-arrow">➜</span><span class="item-title">${esc(t.mode)}</span>${t.fit?`<span class="item-badge">${esc(t.fit)}</span>`:''}</div><div class="item-desc">${esc(t.detail||'')}${t.note?`（${esc(t.note)}）`:''}</div></div>`).join('');
    deliverBox.appendChild(sectionCard('✈️','交通安排',`<div class="group-list">${rows}</div>`));
  }

  // 住宿推荐
  if (r.lodgings && r.lodgings.length) {
    const rows=r.lodgings.map(l=>itemRow(l.name, l.price||'', `${l.area?l.area+' · ':''}${l.desc||''}`)).join('');
    deliverBox.appendChild(sectionCard('🏨','住宿推荐',`<div class="group-list">${rows}</div>`));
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
  // 先画离线线路示意兜底，保证任何情况下地图区都不空；真实地图成功渲染后再覆盖。
  box.innerHTML = fallbackSvg(pois);
  loadLeaflet().then(L=>{
    try {
      box.innerHTML = '';
      const latlngs = pois.map(p=>[p.lat, p.lng]);
      const map = L.map(box, { zoomControl:true, attributionControl:false }).setView(latlngs[0], 13);
      L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
        { subdomains:['1','2','3','4'], maxZoom:17 }).addTo(map);
      pois.forEach((p,i)=>{
        const icon = L.divIcon({ className:'leaf-dot-wrap', html:`<div class="leaf-dot">${i+1}</div>`, iconSize:[28,28], iconAnchor:[14,14] });
        L.marker([p.lat, p.lng], { icon, title:`${i+1}. ${p.name}` }).addTo(map);
      });
      if (pois.length>1) L.polyline(latlngs, { color:'#2f6b4f', weight:4, opacity:.9 }).addTo(map);
      map.fitBounds(latlngs, { padding:[20,20], maxZoom:14 });
      // 3 秒后仍未生成 Leaflet 容器（CDN/瓦片异常），回退线路示意。
      setTimeout(()=>{ if (!box.querySelector('.leaflet-container')) box.innerHTML = fallbackSvg(pois); }, 3000);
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
    const resp = await fetch('/api/agent', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ message:text }) });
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
    appendMsg(result.reply || '', 'agent');
    return;
  }
  modeBadge.textContent = result.mode==='llm' ? 'DeepSeek 在线' : '规则兜底模式';
  modeBadge.className = 'badge ' + (result.mode==='llm'?'llm':'fallback');
  renderPlan(result.plan); renderSteps(result.steps); renderDeliver(result);
  if (result.agentError) appendMsg('模型接口提示：'+result.agentError+'，已切换本地规则为你编排。','agent');
}

inputForm.addEventListener('submit', e=>{ e.preventDefault(); submit(input.value); input.value=''; });
chips.addEventListener('click', e=>{ if(e.target.classList.contains('chip')) submit(e.target.textContent); });
