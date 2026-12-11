const chatBox=document.getElementById('chatBox'), deliverBox=document.getElementById('deliverBox'), infoBox=document.getElementById('infoBox'),
  planList=document.getElementById('planList'), stepList=document.getElementById('stepList'),
  modeBadge=document.getElementById('modeBadge'), inputForm=document.getElementById('inputForm'),
  input=document.getElementById('input'), chips=document.getElementById('chips'),
  voiceBtn=document.getElementById('voiceBtn'), photoBtn=document.getElementById('photoBtn'),
  photoFile=document.getElementById('photoFile');

// 多语 interface 文案（i18n.js 先加载，window.t 可用；兜底返回原 key）
const TT=(k)=> (typeof window.t==='function' ? window.t(k) : k);

// 多轮对话上下文：保留最近若干轮 user/assistant 文本，随请求回传后端承接追问
const history = [];
const HISTORY_LIMIT = 6;

const TOOL_LABELS = { search_attractions:'景点检索', list_foods:'美食查询', list_lodgings:'住宿查询', get_transport:'交通查询', get_ticket_info:'票务政策', get_season_tips:'季节贴士', get_overview:'概况资料' };

// 点位类型配色（分层着色用）
const CATEGORY_COLORS = { '观景台':'#2f6b4f', '古村':'#d9a441', '古道':'#7a6a4f', '周边':'#6b7fb5' };
function categoryColor(cat){ return CATEGORY_COLORS[cat] || '#2f6b4f'; }

// 接口地址：Worker 同源（workers.dev / 自定义域）走相对路径；仅 GitHub Pages 静态托管回连 Worker 公网
const API_URL = location.hostname.endsWith('github.io') ? 'https://quequ-ziquejie.yinliangan46.workers.dev/api/agent' : '/api/agent';
const IDENTIFY_URL = location.hostname.endsWith('github.io') ? 'https://quequ-ziquejie.yinliangan46.workers.dev/api/identify' : '/api/identify';
// 静态素材：Worker 同源直出；Pages 环境回连 Worker 取图
const ASSET_BASE = location.hostname.endsWith('github.io') ? 'https://quequ-ziquejie.yinliangan46.workers.dev' : '';
function assetUrl(src){
  if(!src) return src;
  if(src.indexOf('http')===0) return src;
  var p = src.startsWith('./') ? src.slice(2) : src;
  if(p.charAt(0)!=='/') p = '/'+p;
  return ASSET_BASE + p;
}

// 收藏点位（本地持久化）
const FAV_KEY='quequ_fav';
const favs=new Set(JSON.parse(localStorage.getItem(FAV_KEY)||'[]'));
function saveFavs(){ try{ localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); }catch(e){} }

// 出行偏好（本地记忆，随请求回传后端，优先参考）
const PREF_KEY='quequ_pref';
function loadPrefs(){ try{ return JSON.parse(localStorage.getItem(PREF_KEY)||'{}'); }catch(e){ return {}; } }
function savePrefs(p){ try{ localStorage.setItem(PREF_KEY, JSON.stringify(p)); }catch(e){} }
const SID_KEY='quequ_sid';
function getSessionId(){
  try{
    let sid=localStorage.getItem(SID_KEY);
    if(!sid){ sid='s_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8); localStorage.setItem(SID_KEY,sid); }
    return sid;
  }catch(e){ return ''; }
}
function readPrefs(){
  const fields=[['companion','prefCompanion'],['month','prefMonth'],['budget','prefBudget']];
  const p={};
  fields.forEach(([k,id])=>{ const el=document.getElementById(id); if(el && el.value.trim()) p[k]=el.value.trim(); });
  return p;
}

// 全景双版本应用（谷地版 / 落日观景台版），首页统一入口选择后新标签打开
const PANORAMAS=[
  { id:'valley', icon:'🌾', url:'https://4mneex4ezrgn2.doubao.link/app/app_17kcp7rabem' },
  { id:'sunset', icon:'🌇', url:'https://4mneex4ezrgn2.doubao.link/app/app_17kcs6456cp' }
];
window.PANORAMAS=PANORAMAS;
const detailModal=document.getElementById('detailModal'), detailTitle=document.getElementById('detailTitle'),
  detailBody=document.getElementById('detailBody'), detailClose=document.getElementById('detailClose');
const stampEntry=document.getElementById('stampEntry'), stampModal=document.getElementById('stampModal'),
  stampClose=document.getElementById('stampClose'), stampGrid=document.getElementById('stampGrid'),
  stampCount=document.getElementById('stampCount'), stampBarFill=document.getElementById('stampBarFill'),
  stampAllDone=document.getElementById('stampAllDone'), stampShare=document.getElementById('stampShare');
const shotEntry=document.getElementById('shotEntry'), shotModal=document.getElementById('shotModal'),
  shotClose=document.getElementById('shotClose'), shotMeta=document.getElementById('shotMeta'),
  shotPalette=document.getElementById('shotPalette'), shotSpots=document.getElementById('shotSpots'),
  shotOutfitText=document.getElementById('shotOutfitText'), shotLightText=document.getElementById('shotLightText');
const postcardModal=document.getElementById('postcardModal'), postcardClose=document.getElementById('postcardClose'),
  pcBg=document.getElementById('pcBg'), pcCode=document.getElementById('pcCode'), pcMsg=document.getElementById('pcMsg'),
  pcStampDate=document.getElementById('pcStampDate'), pcCopy=document.getElementById('pcCopy'), pcSave=document.getElementById('pcSave');
const audienceModal=document.getElementById('audienceModal'), audienceClose=document.getElementById('audienceClose'),
  audienceList=document.getElementById('audienceList');
const STAMP_URL = location.hostname.endsWith('github.io') ? 'https://quequ-ziquejie.yinliangan46.workers.dev/api/spots3' : '/api/spots3';
let stampSpots=[];
let audiencePlansCache=[];
let audienceFoodsCache=[];
let leafletPromise=null;

function esc(str){ return String(str ?? '')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

// 内容多语：英文界面下按 id 取 en-data.js 英译；日韩界面静态条目回退中文，模型正文跟随提问语言
function curLang(){ const l=localStorage.getItem('quequ_lang'); return ['zh','en','ja','ko'].includes(l)?l:'zh'; }
function groupOf(kind){ return kind==='food'?'foods':kind==='lodging'?'lodgings':kind==='surround'?'surroundings':'attractions'; }
const CONTENT_DATA={en:'EN_DATA',ja:'JA_DATA',ko:'KO_DATA'};
const CONTENT_SUF={en:'En',ja:'Ja',ko:'Ko'};
function enRow(group,id){ return (window.EN_DATA && window.EN_DATA[group] && window.EN_DATA[group][id]) || {}; }
function contentRow(group,id){ const lang=curLang(); const w=CONTENT_DATA[lang]; if(!w||!window[w]) return {}; return (window[w][group]&&window[w][group][id])||{}; }
function pick(item,field,group){
  if(!item) return '';
  const lang=curLang();
  if(CONTENT_SUF[lang]){ const r=contentRow(group,item.id); return r[field+CONTENT_SUF[lang]] || item[field] || ''; }
  return item[field] || '';
}
function nameOf(item){
  if(!item) return '';
  const g=item.category==='周边'?'surroundings':(item.kind==='food'?'foods':item.kind==='lodging'?'lodgings':'attractions');
  return pick(item,'name',g);
}

// 行内样式：加粗 / 斜体 / 行内代码（入参已转义）
function mdInline(s){
  return s
    .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g,'<em>$1</em>')
    .replace(/`([^`]+)`/g,'<code>$1</code>');
}
// 轻量 Markdown：标题 / 列表 / 表格 / 分隔线 / 段落分层渲染
function mdTableCells(row){
  return row.replace(/^\s*\|/,'').replace(/\|\s*$/,'').split('|').map(s=>mdInline(esc(s.trim())));
}
function isSepRow(row){ return row.includes('-') && /^\|?[\s:|-]+\|?$/.test(row); }

function renderMarkdown(md){
  const lines=String(md??'').split(/\r?\n/);
  let html='', listTag=null, inP=false;
  const closeList=()=>{ if(listTag){html+='</'+listTag+'>'; listTag=null;} };
  const closeP=()=>{ if(inP){html+='</p>'; inP=false;} };
  for(let i=0;i<lines.length;i++){
    const line=lines[i].trim();
    if(!line){ closeList(); closeP(); continue; }

    // 表格块：连续以 | 开头的行
    if(line.startsWith('|')){
      const block=[];
      while(i<lines.length && lines[i].trim().startsWith('|')){ block.push(lines[i].trim()); i++; }
      i--;
      if(block.length>=2){
        closeList(); closeP();
        const head=mdTableCells(block[0]);
        let bodyStart=1;
        if(isSepRow(block[1])) bodyStart=2;
        let t='<div class="md-table-wrap"><table class="md-table"><thead><tr>';
        head.forEach(h=>t+=`<th>${h}</th>`);
        t+='</tr></thead><tbody>';
        for(let k=bodyStart;k<block.length;k++){
          const c=mdTableCells(block[k]);
          t+='<tr>'; c.forEach(x=>t+=`<td>${x}</td>`); t+='</tr>';
        }
        t+='</tbody></table></div>';
        html+=t;
      }
      continue;
    }

    if(/^---+$/.test(line)){ closeList(); closeP(); html+='<hr class="md-hr"/>'; continue; }
    let m;
    if((m=line.match(/^(#{1,4})\s+(.*)/))){
      closeList(); closeP();
      const lvl=m[1].length;
      const cls=lvl===1?'md-h1':lvl===2?'md-h2':'md-h3';
      html+=`<div class="${cls}">${mdInline(esc(m[2]))}</div>`;
      continue;
    }
    if((m=line.match(/^[-•]\s+(.*)/))){
      closeP();
      if(listTag!=='ul'){ closeList(); html+='<ul class="md-ul">'; listTag='ul'; }
      html+=`<li>${mdInline(esc(m[1]))}</li>`;
      continue;
    }
    if((m=line.match(/^\d+\s*[.、)]\s+(.*)/))){
      closeP();
      if(listTag!=='ol'){ closeList(); html+='<ol class="md-ol">'; listTag='ol'; }
      html+=`<li>${mdInline(esc(m[1]))}</li>`;
      continue;
    }
    closeList();
    if(!inP){ html+='<p class="md-p">'; inP=true; } else { html+='<br/>'; }
    html+=mdInline(esc(line));
  }
  closeList(); closeP();
  return html;
}

function plainText(md){
  return String(md??'').replace(/```[\s\S]*?```/g,' ').replace(/[#>*`|-]/g,'').replace(/\s+/g,' ').trim();
}
function speak(text){
  if(!('speechSynthesis' in window)){ toast('当前浏览器不支持朗读'); return; }
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang = ({ zh:'zh-CN', en:'en-US', ja:'ja-JP', ko:'ko-KR' })[curLang()] || 'zh-CN';
  u.rate=parseFloat(localStorage.getItem('quequ_rate')||'1'); u.pitch=1;
  window.speechSynthesis.speak(u);
  return u;
}
function appendMsg(text, role){
  const d=document.createElement('div'); d.className=`msg ${role}`;
  if(role.includes('loading') || role==='user' || role.includes('error') || !text){ d.textContent=text; }
  else {
    d.innerHTML=renderMarkdown(text);
    // 朗读按钮：TTS 在多数手机浏览器也可用，弥补麦克风不可用
    const btn=document.createElement('button'); btn.className='speak-btn'; btn.textContent=TT('listen');
    let utter=null;
    btn.addEventListener('click',()=>{
      if(btn.classList.contains('speaking')){
        window.speechSynthesis.cancel(); btn.classList.remove('speaking'); btn.textContent=TT('listen'); return;
      }
      utter=speak(plainText(text));
      if(utter){ utter.onend=()=>{ btn.classList.remove('speaking'); btn.textContent=TT('listen'); }; }
      btn.classList.add('speaking'); btn.textContent=TT('stop');
    });
    d.appendChild(btn);
  }
  chatBox.appendChild(d); chatBox.scrollTop=chatBox.scrollHeight;
  return d;
}
// 主动追问引导：回答末尾挂一组可点的下一步问题
function renderSuggests(list){
  chatBox.querySelectorAll('.suggest-row').forEach(el=>el.remove());
  if(!list || !list.length) return;
  const row=document.createElement('div'); row.className='suggest-row';
  list.forEach(q=>{
    const b=document.createElement('button'); b.className='suggest-chip'; b.textContent=q;
    b.addEventListener('click',()=>submit(q));
    row.appendChild(b);
  });
  chatBox.appendChild(row); chatBox.scrollTop=chatBox.scrollHeight;
}
function resetPanels(){ const pp=document.getElementById('processPanel'); if(pp) pp.hidden=false; planList.innerHTML='<li class="muted">正在拆解任务…</li>'; stepList.innerHTML='<li class="muted">等待工具调用…</li>'; if(infoBox) infoBox.innerHTML=''; }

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
function renderSteps(steps){
  if(!steps?.length){ stepList.innerHTML='<li class="muted">兜底模式：直接调用内置知识库编排。</li>'; return; }
  stepList.innerHTML='';
  steps.forEach(s=>{
    const li=document.createElement('li'); li.className='step-item';
    const label=TOOL_LABELS[s.tool]||s.tool;
    const args=Object.keys(s.args||{}).length?esc(JSON.stringify(s.args)):'无参数';
    const refs=(s.refs||[]).slice(0,6).map(r=>`<span class="ref-chip" title="${esc(r.id)}">📄 ${esc(r.name)}</span>`).join('');
    li.innerHTML=`<div class="tool">🔧 ${esc(label)}</div><div class="args">参数：${args}</div><div class="summary">${esc(s.summary)}</div>${refs?`<div class="ref-list">${refs}</div>`:''}`;
    stepList.appendChild(li);
  });
}

// 季节自适应：按当前月份给欢迎区与主题色打标（不替换知识库配图）
function applySeason(){
  const w=document.getElementById('welcome'); if(!w) return;
  const m=new Date().getMonth()+1;
  let season='year';
  if(m>=3&&m<=6) season='spring';
  else if(m>=7&&m<=8) season='summer';
  else if(m>=9&&m<=10) season='autumn';
  w.classList.add('season-'+season);
  // 英文界面下保留 i18n 注入的 kicker，不被中文季节标签覆盖
  if(localStorage.getItem('quequ_lang')==='en') return;
  const label={ spring:'灌水镜面期 · 春', summer:'浓绿山乡 · 夏', autumn:'金黄秋收期 · 秋', year:'晨雾梯田 · 冬' }[season];
  const kicker=w.querySelector('.welcome-kicker'); if(kicker) kicker.textContent=label+' ｜ 鹊衔山渠，导你一程';
}
applySeason();

// 实时天气：Open-Meteo 免密钥格点预报，失败静默降级，不影响主流程
const WEATHER_LAT=27.69, WEATHER_LNG=110.96;
let liveWeather=null;
const WMO_TEXT={0:'晴',1:'大部晴',2:'多云',3:'阴',45:'雾',48:'雾凇',51:'毛毛雨',53:'毛毛雨',55:'毛毛雨',61:'小雨',63:'中雨',65:'大雨',71:'小雪',73:'中雪',75:'大雪',80:'阵雨',81:'阵雨',82:'强阵雨',95:'雷雨',96:'雷雨夹冰雹',99:'雷雨夹冰雹'};
const WMO_ICON={0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',71:'🌨️',73:'🌨️',75:'❄️',80:'🌦️',81:'🌧️',82:'⛈️',95:'⛈️',96:'⛈️',99:'⛈️'};
function dressTip(t, code){
  if(code>=51&&code<=99) return '带雨具，穿防滑鞋';
  if(t>=28) return '穿短袖，注意防晒补水';
  if(t>=18) return '长袖或薄外套';
  if(t>=10) return '备一件外套，山间早晚偏凉';
  return '厚外套保暖，注意防风';
}
async function loadWeather(){
  const bar=document.getElementById('weatherBar'); if(!bar) return;
  try{
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${WEATHER_LAT}&longitude=${WEATHER_LNG}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FShanghai&forecast_days=3`;
    const r=await fetch(url); if(!r.ok) return;
    const j=await r.json();
    const c=j.current, d=j.daily;
    const code=c.weather_code, t=Math.round(c.temperature_2m);
    liveWeather={ code, t, icon:WMO_ICON[code]||'🌤️', text:WMO_TEXT[code]||'多云' };
    const icon=liveWeather.icon, text=liveWeather.text;
    const days=(d?.time||[]).slice(0,3).map((day,i)=>{
      const dc=d.weather_code[i];
      return `<span class="w-day">${['今','明','后'][i]} ${WMO_ICON[dc]||''} ${Math.round(d.temperature_2m_min[i])}°/${Math.round(d.temperature_2m_max[i])}°</span>`;
    }).join('');
    bar.innerHTML=`<div class="w-now">${icon} <b>${t}°</b> ${text} · 体感 ${Math.round(c.apparent_temperature)}° · 风 ${Math.round(c.wind_speed_10m)}km/h</div><div class="w-days">${days}</div><div class="w-tip">🧥 ${dressTip(t,code)}</div>`;
    bar.hidden=false;
  }catch(e){ /* 天气不可用则隐藏 */ }
}
loadWeather();

function sectionCard(icon, title, innerHtml){
  const card=document.createElement('div'); card.className='section-card';
  card.innerHTML=`<h3 class="section-title">${icon} ${esc(title)}</h3>${innerHtml||''}`;
  return card;
}
function tagChips(tags){ return (tags||[]).map(t=>`<span class="item-badge">${esc(t)}</span>`).join(''); }
function foodPhIcon(name){
  const n=String(name||'');
  if(/粉|面/.test(n)) return '🍜';
  if(/汤/.test(n)) return '🥣';
  if(/鱼/.test(n)) return '🐟';
  if(/丸子/.test(n)) return '🍡';
  if(/腊肉|炒肉|蒸肉|炒腊/.test(n)) return '🥘';
  if(/米|饭/.test(n)) return '🍚';
  if(/茶/.test(n)) return '🍵';
  if(/粑/.test(n)) return '🥟';
  return '🍲';
}
function imgOrFallback(src, alt, cls, icon){
  const ph=icon||(/food/.test(cls||'')?'🍲':/stay/.test(cls||'')?'🏨':/poi/.test(cls||'')?'🌾':'🖼️');
  if(!src) return `<div class="thumb-ph ${cls||''}"><span>${ph}</span></div>`;
  return `<img class="thumb-ph ${cls||''}" src="${esc(assetUrl(src))}" alt="${esc(alt||'')}" onerror="this.outerHTML='<div class=&quot;thumb-ph ${cls||''}&quot;><span>${ph}</span></div>'">`;
}

/* ---------- 通用详情弹窗 ---------- */
function openDetail(kind, item){
  if(!item) return;
  const group=groupOf(kind);
  const dName=pick(item,'name',group), dDesc=pick(item,'desc',group), dGuide=pick(item,'guide',group);
  const lang=curLang();
  const KIND_LABEL={
    zh:{poi:'景点',food:'美食',lodging:'住宿',surround:'周边'},
    en:{poi:'Attraction',food:'Food',lodging:'Stay',surround:'Nearby'},
    ja:{poi:'展望台',food:'料理',lodging:'宿泊',surround:'周辺'},
    ko:{poi:'전망대',food:'음식',lodging:'숙박',surround:'주변'}
  };
  const KL=KIND_LABEL[lang]||KIND_LABEL.zh;
  const kindLabel=KL[kind==='poi'?'poi':kind==='food'?'food':kind==='lodging'?'lodging':'surround'];
  const guideHead={zh:'现场讲解词',en:'Guide',ja:'現地解説',ko:'현장 해설'}[lang]||'现场讲解词';
  const coordNote={zh:'（GCJ-02 近似落位）',en:' (GCJ-02 approx.)',ja:'（GCJ-02 概略位置）',ko:'（GCJ-02 근사 위치）'}[lang]||'';
  detailTitle.textContent = dName || ({zh:'详情',en:'Detail',ja:'詳細',ko:'상세'}[lang]||'详情');

  const isSpot = kind === 'poi' || kind === 'surround';
  const isFood = kind === 'food';
  const isLodge = kind === 'lodging';
  const nowH = new Date().getHours();
  const wk = typeof weatherKind === 'function' ? weatherKind(liveWeather ? liveWeather.code : null) : 'unknown';
  const wxIcon = liveWeather ? (liveWeather.icon || '🌤️') : '🌤️';
  const wxText = liveWeather ? (liveWeather.text || '') : '天气加载中';
  const KINDMAP = { yajizhai:'sunrise', laomadang:'sunrise', changshi:'sunrise', yueyashan:'sunset', baguachong:'sunset', jiulongpo:'sunset', zhenglong:'village', qinren:'village', yaorenchong:'village', meishanlonggong:'surround', daxiongshan:'surround', youxi:'surround' };
  const sk = KINDMAP[item.id] || (kind === 'surround' ? 'surround' : 'sunrise');
  const RANK = { sunrise:'日出榜 TOP2', sunset:'日落榜 TOP1', village:'古村榜 TOP1', surround:'周边榜 TOP3' };
  const rtSeed = (String(item.id || 'x').charCodeAt(0) + String(item.name || '').length) % 4;
  const rating = (4.5 + rtSeed / 10).toFixed(1);
  const sc = (isSpot && typeof window.spotShotScore === 'function') ? window.spotShotScore(item) : null;
  const score = sc ? sc.score : null;
  const phaseTxt = sc ? sc.phase : ({ sunrise:'清晨', sunset:'傍晚', village:'白天', surround:'全天' }[sk] || '白天');
  const golden = { sunrise:'05:30—07:00 日出黄金档', sunset:'17:20—18:40 落日黄金档', village:'09:00—11:00 柔光慢走', surround:'10:00—16:00 全天可玩' }[sk];
  const crowd = ((nowH >= 9 && nowH <= 11) || (nowH >= 14 && nowH <= 17)) ? '偏多' : (nowH >= 6 && nowH <= 8 ? '适中' : '舒适');
  const vis = wk === 'fog' ? '薄雾' : wk === 'rain' ? '雨幕' : wk === 'clear' ? '通透' : wk === 'overcast' ? '灰蒙' : '一般';
  const tempTxt = (liveWeather && liveWeather.t != null) ? liveWeather.t + '°' : '—';
  const sunPct = Math.max(0, Math.min(100, ((nowH + new Date().getMinutes() / 60) - 5) / 17 * 100));

  const FOOD_PROFILE = {
    sanhetang:[85, 82, 74, 58, 46], lairou:[32, 8, 88, 78, 44], yudong:[18, 26, 64, 38, 86],
    fenzhenrou:[44, 6, 80, 74, 48], xuezhawa:[28, 14, 84, 52, 50], gongmi:[4, 0, 34, 14, 96],
    leicha:[8, 18, 46, 28, 88], niuroufen:[68, 34, 70, 58, 62]
  };
  const FLAVORS = ['辣度', '酸度', '咸香', '油润', '清鲜'];
  const FOOD_COMBO = {
    sanhetang:['坛子粉蒸肉', '紫鹊界贡米'], lairou:['新化三合汤', '时令山笋'], yudong:['柴火腊肉', '贡米饭'],
    fenzhenrou:['新化三合汤', '擂茶'], xuezhawa:['向东街牛肉粉', '贡米饭'], gongmi:['三合汤', '山笋炒腊肉'],
    leicha:['猪血丸子', '蒿子粑粑'], niuroufen:['猪血丸子', '擂茶']
  };
  const mealNow = nowH < 10 ? '早餐' : (nowH < 15 ? '午餐' : '晚餐');

  let html = '';
  if (item.img) {
    html += `<div class="dt2-hero">
      <img src="${esc(assetUrl(item.img))}" alt="${esc(dName)}" onerror="this.parentElement.classList.add('no-img')">
      <div class="dt2-hero-in">
        <div class="dt2-chips">
          ${kind === 'poi' ? '<span class="dt2-chip gold">4A 景区</span>' : (kind === 'surround' ? '<span class="dt2-chip gold">周边目的地</span>' : '')}
          <span class="dt2-chip">${kindLabel}</span>
          ${item.category ? `<span class="dt2-chip">${esc(item.category)}</span>` : ''}
          ${(item.tags && item.tags[0]) ? `<span class="dt2-chip">${esc(item.tags[0])}</span>` : ''}
        </div>
        <h2>${esc(dName)}</h2>
        ${(isSpot || isFood) ? `<div class="dt2-rate"><b>${rating}</b><span class="dt2-stars">★★★★★</span><span>超棒</span><span class="dt2-rank">${isSpot ? RANK[sk] : '本地必吃'}</span></div>` : ''}
      </div>
    </div>`;
  }
  html += `<div class="detail-sheet dt2-sheet">`;
  if (!item.img) {
    html += `<div class="detail-head"><span class="hero-kind">${kindLabel}</span><h2>${esc(dName)}</h2></div>`;
  }

  // 高德式信息行
  const metas = [];
  if (isSpot) {
    if (item.bestTime) metas.push(['🕐', '最佳时段', item.bestTime + ' · 景区 07:00—22:00', '今天可去']);
    metas.push(['📍', '位置', '湖南省娄底市新化县水车镇 · 紫鹊界梯田景区', item.distance ? item.distance : '园内']);
    metas.push(['🚗', '到达', (sk === 'surround' ? '景区外独立目的地，建议自驾前往' : '新化县城出发约 1 小时 10 分，园内可自驾'), '有停车']);
  } else if (isFood) {
    if (item.price) metas.push(['💰', '人均', item.price, '农家餐']);
    metas.push(['📍', '吃法', '景区农家乐 / 水车镇街边小馆均可吃到', '本地味']);
  } else if (isLodge) {
    if (item.level) metas.push(['🏨', '类型', item.level, '可订']);
    if (item.price) metas.push(['💰', '价格', item.price, '参考价']);
    if (item.area) metas.push(['📍', '位置', item.area, '近景区']);
  }
  if (metas.length) {
    html += `<div class="dt2-metas">${metas.map(m => `<div class="dt2-meta"><span class="dm-ic">${m[0]}</span><div class="dm-txt"><b>${esc(m[1])}</b><span>${esc(m[2])}</span></div><span class="dm-tag">${esc(m[3])}</span></div>`).join('')}</div>`;
  }

  // 到达方式三分栏（对标高德「南门 / 入口」）
  if (isSpot) {
    const gates = sk === 'sunrise' ? [['提前 30′', '到场占机位'], ['台阶 120 级', '慢行防滑'], ['5:30 出发', '看云海日出']]
      : sk === 'sunset' ? [['提前 40′', '到场占机位'], ['观景平台', '无遮挡'], ['18:40 后', '返程注意天黑']]
      : sk === 'village' ? [['石板路', '慢走 40 分钟'], ['古村口', '可停车'], ['9:00—11:00', '最舒服']]
      : [['自驾直达', '景区外'], ['门票另计', '以公示为准'], ['10:00—16:00', '全天可玩']];
    html += `<div class="dt2-gates">${gates.map((g, i) => `<div class="dt2-gate${i === 0 ? ' hot' : ''}"><b>${esc(g[0])}</b><span>${esc(g[1])}</span></div>`).join('')}</div>`;
  }

  // 门票（仅园内景点，内联展示，不在底部）
  if (kind === 'poi') {
    html += `<div class="dt2-ticket">
      <div class="tk-info"><b>紫鹊界梯田 · 景区门票</b><span>入园一票通 · 园内观景台不单独售票 · 以当日公示为准</span></div>
      <div class="tk-price"><s>¥68</s><b>¥63<small>起</small></b></div>
      <button class="tk-buy" id="dtBuy" type="button">订</button>
    </div>`;
  }

  // 此刻实况（景点创新模块）
  if (isSpot) {
    html += `<div class="dt2-sec">
      <div class="dt2-sec-h"><b>此刻实况</b><span>${esc(phaseTxt)} · ${wxIcon} ${esc(wxText)}</span></div>
      <div class="dt2-live">
        <div class="dt2-live-top">
          <div class="dl-ring" style="--p:${score == null ? 0 : score}"><span>${score == null ? '—' : score}</span><i>出片指数</i></div>
          <div class="dl-info">
            <div class="dl-phase">现在 · ${esc(phaseTxt)} · ${esc(golden.split(' ')[1] || '光线正好')}</div>
            <p class="dl-advice">${esc(sc ? sc.advice : '站到观景台边缘，把田埂曲线放进画面三分线，等一束侧光。')}</p>
            <div class="dl-actions">
              <button class="dl-btn primary" id="dlShot" type="button">📸 此刻出片卡</button>
              <button class="dl-btn" id="dlPano" type="button">🧭 360° 实景</button>
            </div>
          </div>
        </div>
        <div class="dl-sun">
          <i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i><i class="s5"></i>
          <span class="dl-sun-bar" style="left:${sunPct.toFixed(1)}%"></span>
        </div>
        <div class="dl-sun-labels"><span>05:00</span><span>10:00</span><span>16:00</span><span>19:00</span><span>22:00</span></div>
        <div class="dl-metrics">
          <div class="dl-metric"><b>${score == null ? '—' : score}</b><span>出片</span></div>
          <div class="dl-metric"><b>${crowd}</b><span>人流</span></div>
          <div class="dl-metric"><b>${vis}</b><span>能见度</span></div>
          <div class="dl-metric"><b>${tempTxt}</b><span>体感</span></div>
        </div>
      </div>
    </div>`;
  }

  // 美食创新模块：口味画像 / 饭点 / 配一桌
  if (isFood) {
    const prof = FOOD_PROFILE[item.id] || [45, 30, 60, 45, 60];
    html += `<div class="dt2-sec">
      <div class="dt2-sec-h"><b>口味画像</b><span>本地人点单大数据</span></div>
      <div class="food-radar">${prof.map((v, i) => `<div class="fr-row"><em>${FLAVORS[i]}</em><span class="fr-bar"><i style="width:${v}%"></i></span><b>${v}</b></div>`).join('')}</div>
    </div>
    <div class="dt2-sec">
      <div class="dt2-sec-h"><b>怎么吃才地道</b><span>饭点 · 搭配</span></div>
      <div class="dl-meal">${['早餐', '午餐', '晚餐'].map(m => `<button type="button" data-meal="${m}" class="${m === mealNow ? 'active' : ''}">${m}</button>`).join('')}</div>
      <div class="food-combo">配一桌：<span class="fc-tag">${esc(dName)}</span><span class="fc-plus">+</span>${(FOOD_COMBO[item.id] || ['紫鹊界贡米']).map(n => `<span class="fc-tag">${esc(n)}</span>`).join('<span class="fc-plus">+</span>')}</div>
      <div class="detail-live food-live">
        <p class="dl-advice">📸 出片贴士：趁热上桌、侧逆光拍，让热气入镜；本地馆子下午两点后更清净。</p>
        <div class="dl-actions"><button class="dl-btn primary" id="dlFoodPlan" type="button">🍚 排进${mealNow}</button></div>
      </div>
    </div>`;
  }

  // 标签云
  if (item.tags && item.tags.length) {
    html += `<div class="detail-badges">${item.tags.map(t => `<span class="item-badge">${esc(t)}</span>`).join('')}</div>`;
  }

  // 描述段落
  if (dDesc) html += `<p class="dt2-desc">${esc(dDesc)}</p>`;

  // 讲解词块（可朗读）
  if (dGuide) {
    html += `<div class="detail-guide"><div class="guide-head"><span class="guide-ic">📖</span><span>${guideHead}</span><button class="guide-speak" id="guideSpeak">${TT('listen')}</button></div><p>${esc(dGuide)}</p></div>`;
  }

  // 贴士高亮块
  if ((kind === 'poi' || kind === 'surround') && item.tip) html += `<div class="detail-tip"><span class="tip-ic">💡</span><div>${esc(item.tip)}</div></div>`;

  html += `</div>`;

  // 高德式底部操作条
  html += `<div class="dt2-bar">
    <div class="db-side">
      <button class="db-ic${favs.has(item.id) ? ' on' : ''}" id="favBtn" type="button"><span>${favs.has(item.id) ? '★' : '☆'}</span>收藏</button>
      <button class="db-ic" id="dbShare" type="button"><span>↗</span>分享</button>
      <button class="db-ic" id="dbNav" type="button"><span>🧭</span>导航</button>
    </div>
    <button class="db-cta alt" id="dlPlan" type="button">排进行程</button>
  </div>`;

  detailBody.innerHTML = html;
  detailBody.scrollTop = 0;

  const favBtn = document.getElementById('favBtn');
  if (favBtn) favBtn.addEventListener('click', () => {
    if (favs.has(item.id)) { favs.delete(item.id); favBtn.classList.remove('on'); favBtn.querySelector('span').textContent = '☆'; toast('已取消收藏'); }
    else { favs.add(item.id); favBtn.classList.add('on'); favBtn.querySelector('span').textContent = '★'; toast('已加入收藏'); }
    saveFavs(); refreshStamps();
  });
  const guideSpeak = document.getElementById('guideSpeak');
  if (guideSpeak) guideSpeak.addEventListener('click', () => {
    if (guideSpeak.classList.contains('speaking')) { window.speechSynthesis.cancel(); guideSpeak.classList.remove('speaking'); guideSpeak.textContent = TT('listen'); return; }
    const ut = speak(dGuide || dDesc || '');
    if (ut) { ut.onend = () => { guideSpeak.classList.remove('speaking'); guideSpeak.textContent = TT('listen'); }; }
    guideSpeak.classList.add('speaking'); guideSpeak.textContent = TT('stop');
  });
  const dlShot = document.getElementById('dlShot');
  if (dlShot) dlShot.addEventListener('click', () => { closeDetail(); if (window.openShotFor) setTimeout(() => window.openShotFor(item.id), 180); });
  const dlPano = document.getElementById('dlPano');
  if (dlPano) dlPano.addEventListener('click', () => { if (window.openPano360) window.openPano360(item.id); });
  const dbShare = document.getElementById('dbShare');
  if (dbShare) dbShare.addEventListener('click', () => {
    const url = location.origin + location.pathname + '?spot=' + encodeURIComponent(item.id || '');
    const txt = dName + ' · 紫鹊界梯田 ' + url;
    if (navigator.share) { navigator.share({ title: dName, text: txt, url }).catch(() => {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(() => toast('链接已复制，去分享吧')).catch(() => toast('长按地址栏复制分享')); }
    else toast('长按地址栏复制分享');
  });
  const dbNav = document.getElementById('dbNav');
  if (dbNav) dbNav.addEventListener('click', () => {
    if (typeof item.lng === 'number') {
      const u = 'https://uri.amap.com/marker?position=' + item.lng + ',' + item.lat + '&name=' + encodeURIComponent(dName) + '&src=quequ&coordinate=gaode&callnative=1';
      window.open(u, '_blank', 'noopener');
    } else toast('该点位暂无坐标，可在导览图中查看');
  });
  const dtBuy = document.getElementById('dtBuy');
  if (dtBuy) dtBuy.addEventListener('click', () => { if (typeof openTicketSheet === 'function') openTicketSheet(); });
  document.querySelectorAll('.dl-meal [data-meal]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.dl-meal [data-meal]').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    const inp = document.getElementById('input');
    if (inp) { inp.value = '把' + dName + '安排进' + b.dataset.meal + '，顺路就好'; closeDetail(); inp.focus(); toast('已放进输入框，点发送让鹊渠安排'); }
  }));
  const dlPlan = document.getElementById('dlPlan');
  if (dlPlan) dlPlan.addEventListener('click', () => { const inp = document.getElementById('input'); if (inp) { inp.value = '把' + dName + '排进行程' + (item.bestTime ? '，最好在' + item.bestTime + '前后' : ''); closeDetail(); inp.focus(); toast('已放进输入框，点发送让鹊渠重排'); } });
  const dlFoodPlan = document.getElementById('dlFoodPlan');
  if (dlFoodPlan) dlFoodPlan.addEventListener('click', () => { const hr2 = new Date().getHours(); const meal2 = hr2 < 10 ? '早餐' : (hr2 < 15 ? '午餐' : '晚餐'); const inp = document.getElementById('input'); if (inp) { inp.value = '把' + dName + '安排进' + meal2 + '，顺路就好'; closeDetail(); inp.focus(); toast('已放进输入框，点发送让鹊渠安排'); } });
  detailModal.classList.add('open');
}
function closeDetail(){ detailModal.classList.remove('open'); detailBody.innerHTML=''; }
detailClose.addEventListener('click', closeDetail);
detailModal.addEventListener('click', e=>{ if(e.target===detailModal) closeDetail(); });

// 电子集章册：收藏点位即盖章；网格墙渲染已集 / 未集态，进度条与打卡清单复制
let spotsJsonPromise=null;
function loadSpotsJson(){
  if(!spotsJsonPromise){
    spotsJsonPromise=fetch(STAMP_URL)
      .then(r=>{ if(!r.ok) throw new Error('spots '+r.status); return r.json(); })
      .catch(()=>{ spotsJsonPromise=null; return {}; });
  }
  return spotsJsonPromise;
}
async function ensureStampSpots(){
  if(stampSpots.length) return stampSpots;
  const j=await loadSpotsJson();
  stampSpots=j.spots||[];
  if(Array.isArray(j.audiencePlans) && j.audiencePlans.length) audiencePlansCache=j.audiencePlans;
  if(Array.isArray(j.foods) && j.foods.length) audienceFoodsCache=j.foods;
  return stampSpots;
}
function renderStamps(){
  if(!stampGrid) return;
  const total=stampSpots.length||1;
  const got=stampSpots.filter(s=>favs.has(s.id)).length;
  stampCount.textContent=`${got}/${stampSpots.length||0}`;
  const heroNum=document.getElementById('stampHeroCount'); if(heroNum) heroNum.textContent=got;
  stampBarFill.style.width=Math.round(got/total*100)+'%';
  stampAllDone.hidden=got!==stampSpots.length||stampSpots.length===0;
  stampGrid.innerHTML='';
  stampSpots.forEach((s,i)=>{
    const on=favs.has(s.id);
    const no=String(i+1).padStart(2,'0');
    const b=document.createElement('button');
    b.className='stamp '+(on?'on':'off');
    b.innerHTML=`
      <span class="stamp-top"><span class="stamp-no">NO.${no}</span><span class="stamp-state">${on?'✓ '+TT('faved'):TT('stampOff')}</span></span>
      <span class="stamp-ring">${on?`<img src="${esc(assetUrl(s.img))}" alt="">`:'<span class="stamp-q">?</span>'}</span>
      <span class="stamp-name">${esc(nameOf(s))}</span>
      <span class="stamp-barcode" aria-hidden="true"></span>`;
    b.addEventListener('click',()=>openDetail(s.kind==='surround'?'surround':'poi', s));
    stampGrid.appendChild(b);
  });
}
async function openStamp(){ await ensureStampSpots(); renderStamps(); stampModal.classList.add('open'); }
function closeStamp(){ stampModal.classList.remove('open'); }
async function shareStamps(){
  const got=stampSpots.filter(s=>favs.has(s.id)).map(s=>nameOf(s));
  const list=got.length?got.join('、'):'（还没打卡，先去逛逛吧）';
  const text=`我在紫鹊界梯田集章 ${got.length}/${stampSpots.length||12}：${list}`;
  try{ await navigator.clipboard.writeText(text); }
  catch(e){ const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  toast(TT('stampShareDone'));
}
if(stampEntry) stampEntry.addEventListener('click', openStamp);
if(stampClose) stampClose.addEventListener('click', closeStamp);
if(stampModal) stampModal.addEventListener('click', e=>{ if(e.target===stampModal) closeStamp(); });
if(stampShare) stampShare.addEventListener('click', shareStamps);
function refreshStamps(){ if(stampModal && stampModal.classList.contains('open')) renderStamps(); }

// 行程时间轴：景点名可点击、门票与预订入口
const SPOT_NAMES=['丫髻寨观景台','老马凼观景台','瑶人冲观景台','八卦冲观景台','月牙山观景台','九龙坡观景台','长石梯田观景台','正龙古村','秦人古道','梅山龙宫','大熊山','油溪河漂流'];
const SPOT_ALIAS={'丫髻寨':'丫髻寨观景台','老马凼':'老马凼观景台','瑶人冲':'瑶人冲观景台','八卦冲':'八卦冲观景台','月牙山':'月牙山观景台','九龙坡':'九龙坡观景台','长石':'长石梯田观景台','油溪河':'油溪河漂流'};
const SPOT_MAP=new Map();
SPOT_NAMES.forEach(n=>SPOT_MAP.set(n,n));
Object.entries(SPOT_ALIAS).forEach(([a,f])=>SPOT_MAP.set(a,f));
const SPOT_RE=new RegExp('('+[...SPOT_MAP.keys()].sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
function linkifySpots(text){
  return esc(text).replace(SPOT_RE,m=>`<button type="button" class="tl-spot" data-spot-name="${esc(SPOT_MAP.get(m)||m)}">${esc(m)}</button>`);
}
function openTicketSheet(){
  let el=document.getElementById('ticketSheet');
  if(!el){
    el=document.createElement('div');
    el.id='ticketSheet'; el.className='ticket-sheet';
    el.innerHTML=`<div class="ts-mask"></div><div class="ts-panel">
      <div class="ts-head"><b>紫鹊界门票 · 购买渠道</b><button type="button" class="ts-x">关闭</button></div>
      <a class="ts-row" href="https://you.ctrip.com/sight/" target="_blank" rel="noopener"><b>携程门票</b><span>搜「紫鹊界梯田」在线购票、预约</span></a>
      <a class="ts-row" href="https://www.meituan.com/" target="_blank" rel="noopener"><b>美团 / 大众点评</b><span>搜「紫鹊界梯田」查看当日票价</span></a>
      <div class="ts-row"><b>官方公众号</b><span>微信搜索「紫鹊界梯田景区」，认证号内可预约</span></div>
      <p class="ts-note">票价与优惠政策以景区当日公示为准；园内观景台不单独售票。</p>
    </div>`;
    document.body.appendChild(el);
    el.querySelector('.ts-mask').addEventListener('click',()=>el.classList.remove('open'));
    el.querySelector('.ts-x').addEventListener('click',()=>el.classList.remove('open'));
  }
  el.classList.add('open');
}
// 摄影出片卡：机位参数、出片清单、光线时间轴
const SHOT_INFO={
  yajizhai:{lens:'24-70mm',ap:'f/8',sh:'1/125s',iso:'ISO100',comp:'前景稻穗 + 远山层次'},
  laomadang:{lens:'16-35mm',ap:'f/11',sh:'1/200s',iso:'ISO100',comp:'低角度俯拍，田垄做引导线'},
  yaorenchong:{lens:'70-200mm',ap:'f/8',sh:'1/250s',iso:'ISO200',comp:'长焦压缩，田埂纹理'},
  jiulongpo:{lens:'70-200mm',ap:'f/11',sh:'1/60s',iso:'ISO100',comp:'龙鳞曲线 + 村落同框'},
  yueyashan:{lens:'24-70mm',ap:'f/8',sh:'1/160s',iso:'ISO100',comp:'侧逆光曲线，人物放右下'},
  baguachong:{lens:'16-35mm',ap:'f/11',sh:'1/125s',iso:'ISO100',comp:'高机位俯拍八卦阵'},
  zhenglong:{lens:'35mm',ap:'f/2.8',sh:'1/250s',iso:'ISO400',comp:'青瓦木屋做背景，抓晒秋'}
};
const SHOT_LIST=[
  {id:'sunrise',label:'云海日出',hint:'丫髻寨 / 月牙山'},
  {id:'curve',label:'梯田曲线',hint:'月牙山 / 八卦冲'},
  {id:'bagua',label:'八卦田俯拍',hint:'八卦冲'},
  {id:'sunset',label:'龙鳞日落',hint:'九龙坡'},
  {id:'harvest',label:'晒秋人文',hint:'正龙古村'},
  {id:'yao',label:'瑶寨遗迹',hint:'瑶人冲'}
];
const SHOT_KEY='qq_shot_done';
function getShotDone(){ try{ return new Set(JSON.parse(localStorage.getItem(SHOT_KEY)||'[]')); }catch(e){ return new Set(); } }
function saveShotDone(s){ try{ localStorage.setItem(SHOT_KEY, JSON.stringify([...s])); }catch(e){} }
// 紫鹊界日出/日落近似（NOAA 简化式，误差约几分钟）
function sunTimes(lat,lng,tz){
  const d=new Date();
  const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/86400000);
  const rad=Math.PI/180;
  const decl=23.44*rad*Math.sin(2*Math.PI*(284+doy)/365);
  const latR=lat*rad;
  let cosH=Math.cos(90.833*rad)/(Math.cos(latR)*Math.cos(decl))-Math.tan(latR)*Math.tan(decl);
  cosH=Math.max(-1,Math.min(1,cosH));
  const H=Math.acos(cosH)/rad/15;
  const noon=12-lng/15+tz;
  return {rise:noon-H, set:noon+H};
}
function photoHudHtml(){
  const t=sunTimes(27.7019,110.929,8);
  const now=new Date(), nowMin=now.getHours()*60+now.getMinutes();
  const rise=t.rise*60, set=t.set*60, gold=set-60;
  const fmt=m=>{ m=((Math.round(m)%1440)+1440)%1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
  const dur=m=>{ m=Math.max(1,Math.round(m)); return m>=60?(Math.floor(m/60)+' 小时 '+(m%60)+' 分'):(m+' 分钟'); };
  let msg, tone='day';
  if(nowMin<rise-60){ msg='距日出 '+dur(rise-nowMin); tone='dawn'; }
  else if(nowMin<gold){ msg='距黄金时刻 '+dur(gold-nowMin); }
  else if(nowMin<set){ msg='黄金时刻进行中 · 距日落 '+dur(set-nowMin); tone='gold'; }
  else { msg='光线已收工 · 明晨 '+fmt(rise)+' 日出'; tone='night'; }
  const t0=rise-75, t1=set+30;
  const pos=m=>Math.max(3,Math.min(97,(m-t0)/(t1-t0)*100));
  const showNow=nowMin>=t0&&nowMin<=t1;
  const wk=weatherKind(liveWeather?liveWeather.code:null);
  const wxTip=wk==='clear'?'主攻日出与日落光线':wk==='fog'?'追丫髻寨/老马凼云海':wk==='overcast'?'转正龙古村人文与柔光曲线':wk==='rain'?'拍古村檐下与雨雾梯田':'';
  const wxLine=liveWeather?`<div class="ph-wx">${liveWeather.icon} ${esc(liveWeather.text)}${wxTip?' · '+esc(wxTip):''}</div>`:'';
  const alert=(nowMin>=gold-30&&nowMin<gold)?`<div class="ph-alert">该去占位了 · 黄金时刻还有 ${Math.round(gold-nowMin)} 分钟</div>`:'';
  return `<div class="photo-hud tone-${tone}">
    <div class="ph-top"><span>今日光线</span><span>黄金 ${fmt(gold)}—${fmt(set)}</span></div>
    <div class="ph-msg">${msg}</div>
    ${wxLine}${alert}
    <div class="lux-rail">
      <i class="lux-gold" style="left:${pos(gold).toFixed(1)}%;width:${(pos(set)-pos(gold)).toFixed(1)}%"></i>
      ${showNow?`<i class="lux-now" style="left:${pos(nowMin).toFixed(1)}%"></i>`:''}
      <span class="lux-tick tick-l" style="left:${pos(rise).toFixed(1)}%">日出</span>
      <span class="lux-tick tick-r" style="left:${pos(set).toFixed(1)}%">日落</span>
    </div>
  </div>`;
}
function shotListHtml(){
  const done=getShotDone();
  return `<div class="shot-list">
    <div class="shot-head"><span>出片清单</span><span class="shot-count">${done.size}/${SHOT_LIST.length}</span></div>
    <div class="shot-progress"><i style="width:${(done.size/SHOT_LIST.length*100).toFixed(0)}%"></i></div>
    <div class="shot-items">${SHOT_LIST.map(s=>`<button type="button" class="shot-item ${done.has(s.id)?'on':''}" data-shot="${s.id}"><i>✓</i><span>${s.label}</span></button>`).join('')}</div>
  </div>`;
}
// 把生成的画布展示为可「长按保存到相册」的预览图；移动端再调起系统分享，
// 解决直接用 <a download> 下载 dataURL 在手机端无法写入相册的问题。
function openShotImgPreview(src, label){
  const modal=document.getElementById('imgPreviewModal');
  if(!modal) return false;
  const img=document.getElementById('imgPreviewImg');
  const title=document.getElementById('imgPreviewTitle');
  if(title) title.textContent=label||'图片预览';
  if(img) img.src=src;
  modal.classList.add('open');
  return true;
}
async function presentShotCanvas(canvas, filename, label){
  try{
    const dataUrl=canvas.toDataURL('image/png');
    openShotImgPreview(dataUrl, label);
    toast('长按图片保存到相册，桌面端可点右上角下载');
    if(navigator.canShare && typeof canvas.toBlob==='function'){
      const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
      if(blob){
        const file=new File([blob], filename, {type:'image/png'});
        try{ if(navigator.canShare({files:[file]})) await navigator.share({files:[file], title:filename, text:label}); }catch(e){}
      }
    }
  }catch(e){ toast('图片生成失败，请重试'); }
}
async function exportShotCard(card,label){
  if(typeof window.html2canvas!=='function'){ toast('长图组件还在加载，请稍后再试'); return; }
  const wrap=document.createElement('div');
  wrap.style.cssText='position:fixed;left:-99999px;top:0;width:600px;background:#fffdf8;padding:20px;box-sizing:border-box;border-radius:20px';
  const clone=card.cloneNode(true);
  clone.style.width='560px';
  const rw=clone.querySelector('.aud-route-wrap'); if(rw) rw.removeAttribute('hidden');
  const tb=clone.querySelector('.aud-toggle'); if(tb) tb.remove();
  wrap.appendChild(clone); document.body.appendChild(wrap);
  try{
    await new Promise(r=>setTimeout(r,700));
    const canvas=await window.html2canvas(wrap,{scale:2,backgroundColor:'#fffdf8',useCORS:true,logging:false});
    await presentShotCanvas(canvas, '紫鹊界·出片作战卡.png', '出片作战卡 · 长按保存');
  }catch(e){ toast('长图生成失败，请重试'); }
  wrap.remove();
}
async function exportNineGrid(card){
  if(typeof window.html2canvas!=='function'){ toast('长图组件还在加载，请稍后再试'); return; }
  await ensureStampSpots();
  const byId={}; stampSpots.forEach(s=>byId[s.id]=s);
  const pick={sunrise:'yajizhai',curve:'yueyashan',bagua:'baguachong',sunset:'jiulongpo',harvest:'zhenglong',yao:'yaorenchong'};
  const done=getShotDone();
  const cells=SHOT_LIST.map((s,i)=>{
    const sp=byId[pick[s.id]];
    return {no:i+1,label:s.label,img:sp?assetUrl(sp.img):'',on:done.has(s.id)};
  });
  const cellHtml=c=>`<div class="ng-cell">
    ${c.img?`<img src="${esc(c.img)}" alt="">`:''}
    <span class="ng-no">NO.${String(c.no).padStart(2,'0')}</span>
    <span class="ng-label">${esc(c.label)}</span>
    ${c.on?'<span class="ng-done">已出片</span>':''}
  </div>`;
  const wrap=document.createElement('div');
  wrap.style.cssText='position:fixed;left:-99999px;top:0;width:900px;height:900px;background:#0f1a14;padding:20px;box-sizing:border-box;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:10px;font-family:inherit';
  wrap.innerHTML=[
    cellHtml(cells[0]),cellHtml(cells[1]),cellHtml(cells[2]),
    cellHtml(cells[3]),
    `<div class="ng-center"><b>紫鹊界</b><span>出片九宫格</span><em>${done.size}/${SHOT_LIST.length} 已出片</em></div>`,
    cellHtml(cells[4]),
    cellHtml(cells[5]),
    `<div class="ng-progress"><b>${done.size}/${SHOT_LIST.length}</b><span>已出片</span><i><em style="width:${(done.size/SHOT_LIST.length*100).toFixed(0)}%"></em></i></div>`,
    `<div class="ng-motto"><b>跟着光走</b><span>下次直接来，按下快门就有</span></div>`
  ].join('');
  document.body.appendChild(wrap);
  try{
    // 等单元格图片真正加载完成再截图，避免截到空白导致相册里看不了
    const imgs=[...wrap.querySelectorAll('img')];
    await Promise.all(imgs.map(im=>new Promise(r=>{ if(im.complete && im.naturalWidth) r(); else { im.onload=r; im.onerror=r; } })));
    await new Promise(r=>setTimeout(r,350));
    const canvas=await window.html2canvas(wrap,{scale:2,backgroundColor:'#0f1a14',useCORS:true,logging:false});
    await presentShotCanvas(canvas, '紫鹊界·出片九宫格.png', '出片九宫格 · 长按保存');
  }catch(e){ toast('九宫格生成失败，请重试'); }
  wrap.remove();
}

function audDayLabel(i){
  const l=curLang();
  if(l==='en') return 'Day '+(i+1);
  if(l==='ja') return (i+1)+'日目';
  if(l==='ko') return (i+1)+'일차';
  return '第 '+(i+1)+' 天';
}

// 人群方案卡片：交付流与二级弹窗复用同一套卡片构造
function buildAudCard(a, poiMap, foodMap, planHandler){
  poiMap = poiMap||{}; foodMap = foodMap||{};
  const ar=contentRow('audience',a.id);
  const label=pick(a,'label','audience');
  const fitFor=pick(a,'fitFor','audience');
  const pace=pick(a,'pace','audience');
  const cautions=pick(a,'cautions','audience');
  const suf=CONTENT_SUF[curLang()];
  const isLocal=!!suf;
  // 每天线路的本地化副本文本：Day1 用 route，Day2/3 用 day2/day3
  const routeOf=(i)=> i===0 ? ((ar&&ar['route'+suf])||[]) : ((ar&&ar['day'+(i+1)+suf])||[]);

  // 线路节点：左侧点位缩略图（取 poiMap.img），无关联点位时显示占位图标
  const nodeHtml=(route,routeLocal)=>route.map((n,i)=>{
    const rn=(isLocal&&routeLocal&&routeLocal[i])?routeLocal[i]:n;
    let zhName=n.name, localName=(isLocal&&routeLocal&&routeLocal[i]&&routeLocal[i].name)||n.name;
    const linked=n.poiId?poiMap[n.poiId]:null;
    if(linked){
      zhName=linked.name||zhName;
      const g=linked.category==='周边'?'surroundings':'attractions';
      const lr=contentRow(g,n.poiId);
      localName=(lr&&lr['name'+suf])||localName;
    }
    const displayName=isLocal?localName:zhName;
    const ph = n.poiId ? '🌾' : '🍲';
    const thumb = `<span class="route-thumb" data-ph="${ph}">${linked&&linked.img?`<img src="${esc(assetUrl(linked.img))}" alt="" onerror="this.remove()">`:''}</span>`;
    const shot=(a.id==='a-photo'&&SHOT_INFO[n.poiId])?SHOT_INFO[n.poiId]:null;
    const shotHtml=shot?`<span class="route-shot"><span class="sh-tech">${shot.lens} · ${shot.ap} · ${shot.sh} · ${shot.iso}</span><span class="sh-compose">${esc(shot.comp)}</span></span>`:'';
    return `<div class="route-node${shot?' has-shot':''}">
      ${thumb}
      <span class="route-slot">${esc(rn.slot)}</span>
      <span class="route-name">${esc(displayName)}</span>
      <span class="route-note">${esc(n.note||'')}</span>
      ${shotHtml}
    </div>`;
  }).join('');

  // 天数以数据为准：标签写几天就渲染几天，不再出现“写 2 天只排 1 天”
  const dayList=(Array.isArray(a.days)&&a.days.length)?a.days:[(a.route||[])];
  const days=dayList.map((r,i)=>({route:r, label:audDayLabel(i)}));
  const tabs=days.length>1
    ? `<div class="aud-tabs">${days.map((d,i)=>`<button type="button" class="aud-tab ${i===0?'active':''}" data-i="${i}">${esc(d.label)}</button>`).join('')}</div>`
    : '';
  const panes=days.map((d,i)=>`<div class="aud-route" data-day="${i}"${i?' hidden':''}>${nodeHtml(d.route,routeOf(i))}</div>`).join('');

  // 美食推荐：取自 a.foodIds，点击打开美食详情
  const foods=(a.foodIds||[]).map(id=>foodMap[id]).filter(Boolean);
  const foodHtml = foods.length ? `
    <div class="aud-foods">
      <div class="aud-foods-head">🍜 ${esc(TT('audFood'))}</div>
      <div class="aud-food-row">
        ${foods.map(f=>{
          const fname=pick(f,'name','foods')||f.name||'';
          return `<button type="button" class="aud-food" data-food="${esc(f.id)}">
            ${imgOrFallback(f.img, fname, 'aud-food-img', foodPhIcon(fname))}
            <span class="aud-food-name">${esc(fname)}</span>
          </button>`;
        }).join('')}
      </div>
    </div>` : '';

  const card=document.createElement('div'); card.className='aud-card';
  const isPhoto=a.id==='a-photo';
  card.innerHTML=`
    <div class="aud-head"><span class="aud-label">${esc(label)}</span>${a.bestDays?`<span class="aud-days">${esc(a.bestDays)}</span>`:''}</div>
    <div class="aud-brief">
      ${fitFor?`<p class="aud-fit"><b>${TT('audFit')}</b>${esc(fitFor)}</p>`:''}
      ${pace?`<p class="aud-pace"><b>${TT('audPace')}</b>${esc(pace)}</p>`:''}
    </div>
    ${isPhoto?photoHudHtml():''}
    <button class="aud-toggle" type="button" aria-expanded="false">
      <span class="aud-toggle-label">${esc(TT('audExpand'))}</span>
      <span class="aud-toggle-ic" aria-hidden="true">▾</span>
    </button>
    <div class="aud-route-wrap" hidden>${tabs}${panes}</div>
    ${isPhoto?shotListHtml():''}
    ${foodHtml}
    ${cautions?`<details class="aud-caution"><summary>⚠ ${TT('audNote')}</summary><p>${esc(cautions)}</p></details>`:''}
    <div class="aud-actions">
      <button class="aud-map-btn" type="button">${esc(TT('audMap'))}</button>
      <button class="aud-plan-btn" type="button">${TT('planForMe')}</button>
    </div>
    ${isPhoto?`<div class="aud-export-row"><button class="aud-export" type="button" data-export="poster">出片长图</button><button class="aud-export" type="button" data-export="grid">九宫格</button></div>`:''}`;

  // 展开 / 收起线路（默认收起）
  const toggleBtn=card.querySelector('.aud-toggle');
  const routeWrap=card.querySelector('.aud-route-wrap');
  const toggleLabel=toggleBtn.querySelector('.aud-toggle-label');
  toggleBtn.addEventListener('click',()=>{
    const open=routeWrap.hasAttribute('hidden');
    if(open){ routeWrap.removeAttribute('hidden'); } else { routeWrap.setAttribute('hidden',''); }
    toggleBtn.setAttribute('aria-expanded', open?'true':'false');
    toggleBtn.classList.toggle('open', open);
    toggleLabel.textContent = open ? TT('audCollapse') : TT('audExpand');
  });

  card.querySelectorAll('.aud-tab').forEach(btn=>btn.addEventListener('click',()=>{
    card.querySelectorAll('.aud-tab').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    card.querySelectorAll('.aud-route').forEach(p=>{ p.hidden = p.dataset.day !== btn.dataset.i; });
  }));
  card.querySelectorAll('.aud-food').forEach(btn=>btn.addEventListener('click',()=>{
    const f=foodMap[btn.dataset.food]; if(f) openDetail('food', f);
  }));
  // 摄影卡：出片清单勾选
  card.querySelectorAll('.shot-item').forEach(btn=>btn.addEventListener('click',()=>{
    const done=getShotDone(), id=btn.dataset.shot;
    if(done.has(id)) done.delete(id); else done.add(id);
    saveShotDone(done);
    btn.classList.toggle('on', done.has(id));
    const cnt=card.querySelector('.shot-count'), bar=card.querySelector('.shot-progress i');
    if(cnt) cnt.textContent=done.size+'/'+SHOT_LIST.length;
    if(bar) bar.style.width=(done.size/SHOT_LIST.length*100)+'%';
    if(done.size===SHOT_LIST.length) toast('全部机位都出片了，今天收工');
  }));
  card.querySelectorAll('.aud-export').forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.dataset.export==='grid') exportNineGrid(card);
    else exportShotCard(card,label);
  }));
  card.querySelector('.aud-plan-btn').addEventListener('click',()=>{
    const q=`我属于「${label}」：${fitFor||''}，请按这个人群和节奏安排行程`;
    if(typeof planHandler==='function') planHandler(q); else submit(q);
  });
  card.querySelector('.aud-map-btn').addEventListener('click',()=>{
    const ids=[], dayIds=[];
    days.forEach(d=>{
      const row=[];
      d.route.forEach(n=>{ if(n.poiId){ row.push(n.poiId); if(ids.indexOf(n.poiId)<0) ids.push(n.poiId); } });
      if(row.length) dayIds.push(row);
    });
    closeAudienceModal();
    if(typeof window.openGuideSpots==='function' && ids.length) window.openGuideSpots(ids, label, dayIds);
  });
  return card;
}

async function ensureAudiencePlans(){
  if(audiencePlansCache.length) return audiencePlansCache;
  const j=await loadSpotsJson();
  audiencePlansCache=j.audiencePlans||[];
  if(Array.isArray(j.foods) && j.foods.length) audienceFoodsCache=j.foods;
  if(Array.isArray(j.spots) && j.spots.length) stampSpots=j.spots;
  return audiencePlansCache;
}

function renderAudienceList(){
  if(!audienceList) return;
  audienceList.innerHTML='';
  if(!audiencePlansCache.length){
    audienceList.innerHTML='<div class="aud-loading">暂时没取到人群方案，请稍后重试</div>';
    return;
  }
  const poiMap={}; stampSpots.forEach(p=>poiMap[p.id]=p);
  const foodMap={}; audienceFoodsCache.forEach(f=>foodMap[f.id]=f);
  audiencePlansCache.forEach(a=>{
    audienceList.appendChild(buildAudCard(a, poiMap, foodMap, (q)=>{
      closeAudienceModal();
      const w=document.getElementById('welcome'); if(w) w.classList.add('hidden');
      submit(q);
    }));
  });
}

function openAudienceModal(){
  // 先开弹窗再取数：避免网络慢时点击像“失灵”
  if(audienceModal) audienceModal.classList.add('open');
  const body=audienceModal&&audienceModal.querySelector('.modal-body');
  if(body) body.scrollTop=0;
  if(audienceList && !audiencePlansCache.length){
    audienceList.innerHTML='<div class="aud-loading">正在准备人群方案…</div>';
  }
  ensureAudiencePlans().then(function(){ renderAudienceList(); }).catch(function(){ renderAudienceList(); });
}
// 空闲时预取点位与人群方案，点开即出
if('requestIdleCallback' in window) requestIdleCallback(function(){ loadSpotsJson(); },{timeout:2000});
else setTimeout(function(){ loadSpotsJson(); },1500);
function closeAudienceModal(){ if(audienceModal) audienceModal.classList.remove('open'); }
if(audienceClose) audienceClose.addEventListener('click', closeAudienceModal);
if(audienceModal) audienceModal.addEventListener('click', e=>{ if(e.target===audienceModal) closeAudienceModal(); });
window.openAudienceModal=openAudienceModal;

// 此刻出片卡：时段可选 + 结合实时天气（晴/阴/雾/雨）动态修正机位与光线，复用点位清单
const SHOT_SLOTS={
  morning:{ ids:['yajizhai','laomadang','qinren'], slot:'slotMorning', light:'lightMorning' },
  forenoon:{ ids:['changshi','yaorenchong','zhenglong'], slot:'slotForenoon', light:'lightForenoon' },
  afternoon:{ ids:['yaorenchong','baguachong','yueyashan'], slot:'slotAfternoon', light:'lightAfternoon' },
  sunset:{ ids:['baguachong','jiulongpo','zhenglong'], slot:'slotSunset', light:'lightSunset' },
  night:{ ids:['yajizhai','laomadang'], slot:'slotNight', light:'lightNight' }
};
const SEASONS={
  spring:{ label:'seasonSpring', colors:['#7ba86b','#cfe3c4','#f7f3e8'] },
  summer:{ label:'seasonSummer', colors:['#4e8c63','#9cc7a0','#e7f0ea'] },
  autumn:{ label:'seasonAutumn', colors:['#d9a441','#e8c98a','#f7ecd4'] },
  winter:{ label:'seasonWinter', colors:['#9aa5a0','#d3d8d4','#f2efe6'] }
};
function weatherKind(code){
  if(code==null) return 'unknown';
  if([0,1,2].includes(code)) return 'clear';
  if(code===3) return 'overcast';
  if([45,48].includes(code)) return 'fog';
  if(code>=51&&code<=99) return 'rain';
  return 'clear';
}
// 不同天气下优先机位（覆盖时段默认）：雾天追云海、阴天走人文微距、雨天檐下古村
const SHOT_WEATHER_SPOTS={
  fog:['yajizhai','laomadang','qinren'],
  overcast:['zhenglong','yaorenchong','changshi'],
  rain:['zhenglong','qinren','baguachong']
};
const SHOT_SLOT_KEYS=['morning','forenoon','afternoon','sunset','night'];
let shotSlotPref='auto';
function currentSlot(h){ if(h>=5&&h<8)return'morning'; if(h>=8&&h<11)return'forenoon'; if(h>=11&&h<16)return'afternoon'; if(h>=16&&h<19)return'sunset'; return'night'; }
function currentSeason(m){ if(m>=3&&m<=5)return'spring'; if(m>=6&&m<=8)return'summer'; if(m>=9&&m<=11)return'autumn'; return'winter'; }
function renderShotSlotBar(){
  const bar=document.getElementById('shotSlotBar'); if(!bar) return;
  const keys=[['auto','slotAuto'],...SHOT_SLOT_KEYS.map(k=>[k,SHOT_SLOTS[k].slot])];
  bar.innerHTML=keys.map(([k,label])=>`<button class="shot-slot-btn ${shotSlotPref===k?'active':''}" data-slot="${k}">${TT(label)}</button>`).join('');
  bar.querySelectorAll('.shot-slot-btn').forEach(b=>b.addEventListener('click',()=>{ shotSlotPref=b.dataset.slot; renderShot(); }));
}
function renderShot(){
  renderShotSlotBar();
  const now=new Date();
  const slotKey=shotSlotPref==='auto'?currentSlot(now.getHours()):shotSlotPref;
  const slot=SHOT_SLOTS[slotKey], sea=SEASONS[currentSeason(now.getMonth()+1)];
  const wk=weatherKind(liveWeather?liveWeather.code:null);
  const spotIds=(SHOT_WEATHER_SPOTS[wk]||slot.ids);
  const wSuffix=(wk==='overcast'||wk==='fog'||wk==='rain')?TT('w'+wk[0].toUpperCase()+wk.slice(1)):'';
  const wChip=liveWeather?`<span class="shot-chip weather">${liveWeather.icon} ${esc(liveWeather.text)}</span>`:'';
  shotMeta.innerHTML=`<span class="shot-chip">${TT(slot.slot)}</span><span class="shot-chip">${TT(sea.label)}</span>${wChip}`;
  shotPalette.innerHTML=sea.colors.map(c=>`<span class="swatch" style="background:${c}"></span>`).join('');
  const byId={}; stampSpots.forEach(s=>byId[s.id]=s);
  const list=spotIds.map(id=>byId[id]).filter(Boolean);
  shotSpots.innerHTML='';
  list.forEach(s=>{
    const b=document.createElement('button'); b.className='shot-spot';
    b.innerHTML=`<img src="${esc(assetUrl(s.img))}" alt=""><span class="shot-spot-body"><span class="shot-spot-name">${esc(nameOf(s))}</span><span class="shot-spot-time">${esc(s.bestTime||'')}</span></span>`;
    b.addEventListener('click',()=>openDetail(s.kind==='surround'?'surround':'poi',s));
    shotSpots.appendChild(b);
  });
  shotOutfitText.textContent=TT('outfitTip')+(wk==='rain'?' '+TT('wRain'):'');
  shotLightText.textContent=TT(slot.light)+(wSuffix?' '+wSuffix:'');
}
async function openShot(){ await ensureStampSpots(); renderShot(); shotModal.classList.add('open'); }
function closeShot(){ shotModal.classList.remove('open'); }
if(shotEntry) shotEntry.addEventListener('click', openShot);
if(shotClose) shotClose.addEventListener('click', closeShot);
if(shotModal) shotModal.addEventListener('click', e=>{ if(e.target===shotModal) closeShot(); });

function deriveEasy(r){
  return {
    ...r,
    title:(r.title||'行程')+' · 轻松版',
    summary:'节奏舒缓的轻松方案：每日只保留 1—2 个核心点位，不赶路，适合长辈同行或想慢游的安排。',
    pois:(r.pois||[]).slice(0,2),
    itinerary:(r.itinerary||[]).map(d=>({ ...d, evening:'节奏舒缓，傍晚尽早回民宿休息。' }))
  };
}

function posterText(R){
  const lines=[R.title||'紫鹊界梯田行程', R.summary||''];
  (R.itinerary||[]).forEach(d=>{
    lines.push(d.day);
    if(d.morning) lines.push('  上午：'+d.morning);
    if(d.noon) lines.push('  午餐：'+d.noon);
    if(d.afternoon) lines.push('  下午：'+d.afternoon);
    if(d.lodging) lines.push('  住宿：'+d.lodging);
  });
  (R.tips||[]).forEach(t=>lines.push('· '+t));
  return lines.join('\n');
}

function copyText(text){
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).catch(()=>fallbackCopy(text)); }
  else fallbackCopy(text);
}
function fallbackCopy(text){
  const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); }catch(e){}
  document.body.removeChild(ta);
}
function downloadIcs(R){
  const d=new Date();
  const pad=n=>String(n).padStart(2,'0');
  const dt=`${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T090000`;
  const desc=String(R.summary||'').replace(/[;,]/g,' ').replace(/\n/g,'\\n');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//quequ//ziquejie//CN','BEGIN:VEVENT',
    `UID:${Date.now()}@quequ.local`,`DTSTART:${dt}`,`SUMMARY:${String(R.title||'紫鹊界梯田行程').replace(/[;,]/g,' ')}`,
    `DESCRIPTION:${desc}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const blob=new Blob([ics],{type:'text/calendar;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ziquejie.ics';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
  toast('已导出日历文件，出行日期可在日历里再调整');
}
// 海报背景：按行程主题匹配实景图，兜底取首个点位图 / 梯田主图
function posterBg(R){
  const q=((R.title||'')+(R.summary||'')).trim();
  let file='';
  if(/日出|云海|晨雾|清晨|晨/.test(q)) file='sunrise.jpg';
  else if(/日落|夕阳|傍晚|黄昏|暮色/.test(q)) file='sunset.jpg';
  else if(/秋|金黄|稻熟|秋收/.test(q)) file='autumn.jpg';
  else if(/古村|村落|民居/.test(q)) file='village.jpg';
  const primary=(R.pois&&R.pois[0]&&R.pois[0].img)||'';
  if(file) return assetUrl('./assets/scenic/'+file);
  if(primary) return /^https?:/.test(primary)?primary:assetUrl(primary);
  return assetUrl('./assets/scenic/terrace.jpg');
}
function ellipsis(s,n){ s=String(s||'').replace(/\s+/g,' ').trim(); return s.length>n? s.slice(0,n)+'…' : s; }
function renderPoster(R){
  const card=sectionCard('🖼️',TT('poster'),'');
  const bg=posterBg(R);
  const pois=R.pois||[];
  const days=R.itinerary||[];
  const lodgings=R.lodgings||[];
  const transports=R.transports||[];
  const dayCount=days.length||1;
  const nights=Math.max(0,dayCount-1);
  const subTags=pois.slice(0,3).map(nameOf).filter(Boolean).join(' · ') || '日出云海 · 梯田观景 · 轻徒步路线';
  // 点位名核心词（去掉“观景台/观景/梯田/古村/民宿”等后缀），用于在当天行程长句里归类点位
  const coreName=n=>String(n||'').replace(/(观景台|观景台|观景|梯田|古村|村落|民宿|山庄|景区)$/g,'').trim();
  const placeByDay=days.map(d=>{
    const text=[d.morning,d.noon,d.afternoon,d.evening].filter(Boolean).join(' ');
    const hit=pois.map(p=>nameOf(p)).filter(n=>n && (text.includes(n) || (coreName(n).length>=2 && text.includes(coreName(n)))));
    return [...new Set(hit)];
  });
  // 未被任一天匹配到的点位，按顺序兜底补到各天，避免地点遗漏
  const assigned=new Set(placeByDay.flat());
  const rest=pois.map(nameOf).filter(n=>n&&!assigned.has(n));
  rest.forEach((n,i)=>{ if(placeByDay.length) placeByDay[i%placeByDay.length].push(n); });
  placeByDay.forEach(arr=>{ const u=[...new Set(arr)]; arr.length=0; arr.push(...u); });
  const dayBlocks=days.map((d,i)=>{
    const places=placeByDay[i]||[];
    const line=places.length?places.map(esc).join(' ｜ '):esc(ellipsis(d.morning||d.afternoon||'',24));
    return `<div class="pv-day">
      <div class="pv-day-tag">${esc(d.day)}</div>
      <div class="pv-day-places">${line}</div>
    </div>`;
  }).join('');
  const shots=pois.slice(0,4).map(p=>`
    <div class="pv-shot">
      ${imgOrFallback(p.img,nameOf(p),'pv-shot-img')}
      <div class="pv-shot-name">${esc(nameOf(p))}</div>
    </div>`).join('');
  const lodging=lodgings[0];
  const transport=transports[0];
  card.insertAdjacentHTML('beforeend',`
    <div class="poster pv-poster" id="posterCanvas">
      <div class="pv-hero">
        <img class="pv-bg" src="${esc(bg)}" alt="" crossorigin="anonymous" />
        <div class="pv-veil"></div>
        <div class="pv-hero-inner">
          <div class="pv-title-row">
            <h1 class="pv-title">紫鹊界梯田<br><span class="pv-days">${dayCount} 天 ${nights} 夜</span></h1>
            <div class="pv-en">ZIQUEJIE TERRACE<br>TRAVEL GUIDE</div>
          </div>
          <div class="pv-sub">${esc(subTags)}</div>
          <div class="pv-hero-meta">
            <span><b>${pois.length}</b> ${TT('metaPoi')}</span>
            <span><b>${(R.foods||[]).length}</b> ${TT('metaFood')}</span>
            <span><b>${lodgings.length}</b> ${TT('metaStay')}</span>
          </div>
        </div>
      </div>
      <div class="pv-body">
        ${dayBlocks?`<section class="pv-sec">
          <div class="pv-sec-head"><span class="pv-no">1</span><h3 class="pv-sec-title">怎么玩</h3></div>
          <div class="pv-days">${dayBlocks}</div>
        </section>`:''}
        ${shots?`<section class="pv-sec">
          <div class="pv-sec-head"><span class="pv-no">2</span><h3 class="pv-sec-title">拍什么</h3></div>
          <div class="pv-shots">${shots}</div>
        </section>`:''}
        ${lodging?`<section class="pv-sec">
          <div class="pv-sec-head"><span class="pv-no">3</span><h3 class="pv-sec-title">住哪里</h3></div>
          <div class="pv-info">
            <div class="pv-info-main">${esc(pick(lodging,'name','lodgings'))}</div>
            <div class="pv-info-sub">${esc(pick(lodging,'desc','lodgings')||lodging.price||'')}</div>
          </div>
        </section>`:''}
        ${transport?`<section class="pv-sec">
          <div class="pv-sec-head"><span class="pv-no">4</span><h3 class="pv-sec-title">怎么走</h3></div>
          <div class="pv-info">
            <div class="pv-info-main">${esc(transport.mode||'')}</div>
            <div class="pv-info-sub">${esc(transport.detail||'')}</div>
          </div>
        </section>`:''}
        <div class="pv-foot">最佳时间：清晨看云海，傍晚拍梯田日落</div>
      </div>
    </div>
    <div class="pv-themes">
      <button class="pv-theme active" data-theme="magazine">${TT('themeMagazine')}</button>
      <button class="pv-theme" data-theme="cool">${TT('themeCool')}</button>
    </div>
    <div class="poster-actions">
      <button class="share-btn" id="posterCopy">${TT('copyText')}</button>
      <button class="share-btn" id="posterImg">${TT('saveImg')}</button>
      <button class="share-btn" id="postcardBtn">${TT('postcard')}</button>
      <button class="share-btn" id="posterTicket">🎫 票根长图</button>
    </div>`);
  const copy=card.querySelector('#posterCopy');
  if(copy) copy.addEventListener('click',()=>{
    const text=posterText(R);
    copyText(text); copy.textContent='✓ 已复制'; setTimeout(()=>copy.textContent='📋 复制行程文案',1800);
  });
  const img=card.querySelector('#posterImg');
  if(img) img.addEventListener('click',exportPosterImg);
  const themes=card.querySelectorAll('.pv-theme');
  const canvas=card.querySelector('#posterCanvas');
  themes.forEach(btn=>btn.addEventListener('click',()=>{
    themes.forEach(b=>b.classList.remove('active')); btn.classList.add('active');
    const th=btn.dataset.theme;
    if(canvas) canvas.classList.remove('theme-cool');
    if(th!=='magazine' && canvas) canvas.classList.add('theme-'+th);
  }));
  const pc=card.querySelector('#postcardBtn');
  if(pc) pc.addEventListener('click',()=>openPostcard(R));
  const pt=card.querySelector('#posterTicket');
  if(pt) pt.addEventListener('click',()=>{
    if(typeof window.renderPoster!=='function'){ toast('长图模块加载中，请稍后再试'); return; }
    const holder=document.getElementById('posterHolder');
    const old=holder.querySelector('.ticket-poster');
    if(old){ old.remove(); return; }
    const wrap=document.createElement('div');
    wrap.className='ticket-poster';
    wrap.appendChild(window.renderPoster(R));
    holder.appendChild(wrap);
    wrap.scrollIntoView({behavior:'smooth',block:'start'});
  });
  return card;
}

async function exportPosterImg(){
  const node=document.getElementById('posterCanvas'); if(!node) return;
  if(!window.html2canvas){ toast('图片组件加载中，请稍后再试'); return; }
  toast('正在生成长图…');
  try{
    const bg=node.querySelector('.pv-bg')||node.querySelector('.poster-bg');
    if(bg && !bg.complete){ await new Promise(res=>{ bg.onload=res; bg.onerror=res; setTimeout(res,1600); }); }
    const canvas=await html2canvas(node,{backgroundColor:node.classList.contains('theme-cool')?'#16211b':'#f7f3e8',scale:2,useCORS:true,logging:false});
    const blob=await new Promise(res=>canvas.toBlob(res,'image/png'));
    if(!blob){ toast('长图生成失败，可直接截图海报'); return; }
    const file=new File([blob],'ziquejie-poster.png',{type:'image/png'});
    const isMobile=/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    // 移动端：优先唤起系统分享/保存面板（可存到照片、转发微信等）
    if(isMobile && navigator.share && navigator.canShare){
      try{
        if(navigator.canShare({files:[file]})){
          await navigator.share({files:[file],title:'紫鹊界梯田行程长图'});
          return;
        }
      }catch(err){ /* 用户取消或不支持文件分享，落到预览长按 */ }
    }
    // 桌面端：直接下载为本地图片
    if(!isMobile){
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url; a.download='ziquejie-poster.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(()=>URL.revokeObjectURL(url),2000);
      return;
    }
    // 移动端不支持文件分享：弹全屏预览，长按图片保存到相册
    const dataUrl=canvas.toDataURL('image/png');
    const previewModal=document.getElementById('imgPreviewModal');
    const previewImg=document.getElementById('imgPreviewImg');
    const previewTitle=document.getElementById('imgPreviewTitle');
    previewImg.src=dataUrl;
    previewTitle.textContent=TT('saveImg')||'长图预览';
    previewModal.classList.add('open');
  }catch(e){ toast('长图生成失败，可直接截图海报'); }
}

// 暗号明信片：实景背景 + 口令 + 邮戳日期，可复制口令或导出图片
function postcardCode(R){
  const spot=nameOf((R.pois||[])[0])||'梯田';
  const d=new Date();
  const md=(d.getMonth()+1).toString().padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  const seg=spot.replace(/(观景台|观景|梯田|古村|村落|民宿|山庄|森林公园|国家)$/g,'').slice(0,2)||'QJ';
  return 'ZQJ-'+md+'-'+seg;
}
function openPostcard(R){
  if(!postcardModal) return;
  const code=postcardCode(R);
  if(pcBg) pcBg.src=posterBg(R);
  if(pcCode) pcCode.textContent=code;
  if(pcMsg) pcMsg.textContent=TT('postcardMsg');
  const d=new Date();
  if(pcStampDate) pcStampDate.textContent=d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate();
  postcardModal.classList.add('open');
  if(pcCopy) pcCopy.onclick=()=>{ copyText(code); pcCopy.textContent='✓ '+TT('postcardCopy'); setTimeout(()=>pcCopy.textContent=TT('postcardCopy'),1800); };
  if(pcSave) pcSave.onclick=exportPostcardImg;
}
function closePostcard(){ if(postcardModal) postcardModal.classList.remove('open'); }
async function exportPostcardImg(){
  const node=document.getElementById('postcardCanvas'); if(!node) return;
  if(!window.html2canvas){ toast('图片组件加载中，请稍后再试'); return; }
  toast('正在生成明信片…');
  try{
    const bg=node.querySelector('.pc-bg');
    if(bg && !bg.complete){ await new Promise(res=>{ bg.onload=res; bg.onerror=res; setTimeout(res,1600); }); }
    const canvas=await html2canvas(node,{backgroundColor:'#16211b',scale:2,useCORS:true,logging:false});
    const blob=await new Promise(res=>canvas.toBlob(res,'image/png'));
    if(!blob){ toast('明信片生成失败，可直接截图'); return; }
    const file=new File([blob],'ziquejie-postcard.png',{type:'image/png'});
    const isMobile=/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if(isMobile && navigator.share && navigator.canShare){
      try{ if(navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:'紫鹊界明信片'}); return; } }catch(e){}
    }
    if(!isMobile){
      const url=URL.createObjectURL(blob); const a=document.createElement('a');
      a.href=url; a.download='ziquejie-postcard.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(()=>URL.revokeObjectURL(url),2000); return;
    }
    const dataUrl=canvas.toDataURL('image/png');
    const pm=document.getElementById('imgPreviewModal'), pi=document.getElementById('imgPreviewImg'), pt=document.getElementById('imgPreviewTitle');
    pi.src=dataUrl; pt.textContent=TT('postcardSave'); pm.classList.add('open');
  }catch(e){ toast('明信片生成失败，可直接截图'); }
}
if(postcardClose) postcardClose.addEventListener('click', closePostcard);
if(postcardModal) postcardModal.addEventListener('click', e=>{ if(e.target===postcardModal) closePostcard(); });

// 通用信息板块：人群方案 / 预算分档 / 出行须知 / FAQ，问答与行程交付后均可渲染
function renderInfoPanels(R){
  if(infoBox) infoBox.innerHTML='';
  // 周边联动景点（独立于梯田线路地图）
  if (R.surroundings?.length){
    const rows=R.surroundings.map((s,i)=>`
      <button class="media-row" data-kind="surround" data-i="${i}">
        ${imgOrFallback(s.img, pick(s,'name','surroundings'), 'thumb-sm')}
        <span class="media-row-body">
          <span class="media-row-name">${esc(pick(s,'name','surroundings'))}</span>
          <span class="media-row-meta">${esc(s.distance||'')}</span>
        </span>
        <span class="media-row-arrow">${TT('detailArrow')}</span>
      </button>`).join('');
    const card=sectionCard('🧭',TT('nearby'),`<div class="media-list">${rows}</div>`);
    card.querySelectorAll('.media-row').forEach(btn=>btn.addEventListener('click',()=>openDetail('surround', R.surroundings[+btn.dataset.i])));
    infoBox.appendChild(card);
  }
  // 交通安排（问答轮同样回传），卡片下附火车票 / 机票购票入口
  if (R.transports?.length){
    const rows=R.transports.map(t=>`<div class="tx-row"><div class="tx-head"><span class="tx-arrow">➜</span><span class="tx-title">${esc(t.mode)}</span>${t.fit?`<span class="tx-badge">${esc(t.fit)}</span>`:''}</div>${t.detail?`<div class="tx-desc">${esc(t.detail)}</div>`:''}${t.note?`<div class="tx-note">${esc(t.note)}</div>`:''}</div>`).join('');
    const links=[
      {title:'12306 火车票', sub:'高铁 / 动车购票', url:'https://www.12306.cn/index/'},
      {title:'机票查询', sub:'往返航班预订', url:'https://flights.ctrip.com/'}
    ];
    const linkHtml=`<div class="book-grid">${links.map(b=>`<a class="book-card" href="${esc(b.url)}" target="_blank" rel="noopener"><div class="book-title">${esc(b.title)}</div><div class="book-sub">${esc(b.sub)}</div></a>`).join('')}</div>`;
    infoBox.appendChild(sectionCard('✈️',TT('transport'),`<div class="tx-list">${rows}</div>${linkHtml}`));
  }
  // 两档预算总览
  if (R.budgetGuide){
    const g=R.budgetGuide;
    const lv=(g.levels||[]).map(l=>`
      <div class="budget-level">
        <div class="bl-head"><span class="bl-scale">${esc(l.scale)}</span><span class="bl-price">${esc(l.perPerson)}</span></div>
        <div class="bl-desc">${esc(l.desc)}</div>
      </div>`).join('');
    infoBox.appendChild(sectionCard('💰',TT('budget'),`<div class="budget-guide">${lv}<p class="guide-note">${esc(g.note||'')}</p></div>`));
  }
  // 出行须知已并入 FAQ 与通用贴士，不再单独出卡，避免同一安全 / 票务信息多处重复

  // FAQ 折叠问答
  if (R.faq?.length){
    const items=R.faq.map(f=>`
      <details class="faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
    infoBox.appendChild(sectionCard('❓',TT('faq'),`<div class="faq-list">${items}</div>`));
  }
}

function renderAgentDecision(r){
  const nodes=[];
  if(r.revision){
    const rev=r.revision;
    const changes=rev.changes?.length
      ? `<ol class="revision-list">${rev.changes.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>`
      : '<p class="muted">可以换一种更具体的说法，例如“第二天减少一个点位”。</p>';
    nodes.push(sectionCard('✍️','局部重排 · 未提及的天数保留',`<div class="revision-summary">${esc(rev.summary||'已收到修改要求')}</div>${changes}`));
  }
  const p=r.photoPlan;
  if(!p?.ok||!p.bestByDay?.length) return nodes;
  let updated='';
  try{ updated=new Date(p.generatedAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}); }catch(e){}
  const days=p.bestByDay.map(d=>{
    const score=Math.max(0,Math.min(100,Number(d.score)||0));
    const level=score>=82?'excellent':score>=70?'good':score>=58?'fair':'poor';
    const chips=[d.slotLabel,d.confidenceLabel?`置信度 ${d.confidenceLabel}`:'',d.cloudSea!==null&&d.cloudSea!==undefined?`云海 ${d.cloudSea}`:''].filter(Boolean);
    const backup=d.fallback?`<details class="light-backup"><summary>☂ 雨天 B 案</summary><p><b>${esc(d.fallback.name)}</b> · ${esc(d.fallback.reason)}</p></details>`:'';
    const better=d.betterAlternative?`<div class="light-better">若可换日：Day ${esc(d.betterAlternative.day)} 同机位 ${esc(d.betterAlternative.score)} 分，条件更优</div>`:'';
    return `<article class="light-day ${level}">
      <div class="light-day-head"><span class="light-date">DAY ${esc(d.day)} · ${esc(String(d.date).slice(5).replace('-','/'))}</span><span class="light-grade">${esc(d.grade)}</span></div>
      <div class="light-main"><div class="light-time">${esc(d.start)}<i>—</i>${esc(d.end)}</div><div class="light-spot">${esc(d.spotName)}</div><div class="light-score" aria-label="出片指数 ${score}"><b>${score}</b><span>/100</span></div></div>
      <div class="light-bar"><i style="width:${score}%"></i></div>
      <div class="light-chips">${chips.map(c=>`<span>${esc(c)}</span>`).join('')}</div>
      <ul class="light-reasons">${(d.reasons||[]).slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
      ${d.risks?.length?`<div class="light-risk">注意：${esc(d.risks.join(' · '))}</div>`:''}${better}${backup}
    </article>`;
  }).join('');
  const revise=(r.itinerary?.length>1?'把第二天改轻松一点':'把行程改轻松一点');
  const card=sectionCard('🌅','追光决策 · 未来 72 小时',`
    <div class="light-headline">${esc(p.headline)}</div>
    <div class="light-source">${esc(p.source)}${updated?` · 更新 ${esc(updated)}`:''}</div>
    <div class="light-days">${days}</div>
    <div class="light-revise"><span>继续用一句话改行程</span><div><button data-revise="${revise}">${revise}</button><button data-revise="减少赶路，每天少一个点位">减少赶路</button><button data-revise="把预算再压低一些">降低预算</button></div></div>
    <details class="light-method"><summary>评分依据与边界</summary><p>${(p.factors||[]).map(f=>`${esc(f.name)} ${esc(f.weight)}%`).join(' · ')}</p><p>${esc(p.disclaimer||'')}</p><a href="${esc(p.sourceUrl||'https://open-meteo.com/')}" target="_blank" rel="noopener">数据来源 Open-Meteo</a></details>`);
  card.querySelectorAll('[data-revise]').forEach(btn=>btn.addEventListener('click',()=>submit(btn.dataset.revise)));
  nodes.push(card);
  return nodes;
}

function renderRunbook(r){
  if(!r.photoPlan||!r.photoPlan.ok||!Array.isArray(r.photoPlan.bestByDay)||!r.photoPlan.bestByDay.length) return null;
  const card=sectionCard('🧭','今日执行 · 实时','<div class="rb-body"><div class="rb-loading">正在读取当前时间与光线窗口…</div></div>');
  const body=card.querySelector('.rb-body');
  const payload={ itinerary:r.itinerary||[], photoPlan:r.photoPlan, travelMinutes:40 };
  const openNav=(spot)=>{
    const poi=(r.pois||[]).find(p=>p.name&&spot&&(p.name.indexOf(spot)>=0||spot.indexOf(String(p.name).replace('观景台',''))>=0));
    if(!poi||typeof poi.lng!=='number'){ toast('未找到该机位坐标'); return; }
    window.open('https://uri.amap.com/marker?position='+poi.lng+','+poi.lat+'&name='+encodeURIComponent(poi.name)+'&src=queque&coordinate=gaode&callnative=1','_blank');
  };
  const render=(d)=>{
    if(d.state==='none'){
      body.innerHTML='<div class="rb-empty">这份追光计划已过期，重新生成一次行程即可获得今日执行提示。</div>';
      return;
    }
    const t=d.today;
    if(!t){
      const n=d.next||{};
      body.innerHTML='<div class="rb-top"><div class="rb-clock">'+esc((d.clock&&d.clock.time)||'')+'</div><div class="rb-status upcoming">等待窗口</div></div><p class="rb-advice">'+esc(n.advice||'等待下一个追光窗口')+'</p>';
      return;
    }
    const labels={before:'待出发',prepare:'该出发了',now:'黄金窗口',passed:'窗口已过'};
    const label=labels[t.status]||'待命';
    const navName=t.window.spot||'目标机位';
    const fallback=t.fallback?('<details class="rb-fallback"'+(t.status==='passed'?' open':'')+'><summary>如果天气变脸</summary><p>'+esc(t.fallback.name+' · '+t.fallback.reason)+'</p>'+(t.tomorrow?'<p>'+esc(t.tomorrow.note)+'</p>':'')+'</details>'):'';
    const tomorrow=t.status==='passed'&&t.tomorrow?('<div class="rb-tomorrow"><span>明天</span><b>'+esc(t.tomorrow.start)+'–'+esc(t.tomorrow.end)+' · '+esc(t.tomorrow.spot)+'</b><p>建议 '+esc(t.tomorrow.leaveBy||'—')+' 出发'+(t.tomorrow.countdown?' · '+esc(t.tomorrow.countdown):'')+'</p></div>'):'';
    body.innerHTML='<div class="rb-top"><div class="rb-clock">'+esc(d.clock.time)+'</div><div class="rb-status '+esc(t.status)+'">'+esc(label)+'</div></div>'+
      '<div class="rb-count">'+esc(t.countdown||'')+'</div>'+
      '<div class="rb-grid">'+
        '<div class="rb-cell"><span>建议出发</span><b>'+esc(t.leaveBy||'—')+'</b></div>'+
        '<div class="rb-cell"><span>黄金窗口</span><b>'+esc(t.window.start)+'–'+esc(t.window.end)+'</b></div>'+
        '<div class="rb-cell"><span>目标机位</span><b>'+esc(navName)+'</b></div>'+
        '<div class="rb-cell"><span>出片指数</span><b>'+esc(String(t.window.score))+'<i>/100</i></b></div>'+
      '</div>'+
      '<p class="rb-advice">'+esc(t.advice||'')+'</p>'+
      (t.weather?'<div class="rb-weather">'+esc(t.weather)+'</div>':'')+
      (t.risks&&t.risks.length?'<div class="rb-risk">注意：'+esc(t.risks.join(' · '))+'</div>':'')+tomorrow+
      '<div class="rb-actions"><button data-rb="refresh">刷新状态</button><button data-rb="nav">导航到'+esc(navName)+'</button>'+(t.fallback?'<button data-rb="fallback">雨天 B 案</button>':'')+'</div>'+fallback+
      '<div class="rb-note">按 '+esc(String(d.travelMinutes||40))+' 分钟山路预留 · '+esc(d.disclaimer||'')+'</div>';
    const refresh=body.querySelector('[data-rb="refresh"]'); if(refresh) refresh.addEventListener('click',load);
    const nav=body.querySelector('[data-rb="nav"]'); if(nav) nav.addEventListener('click',()=>openNav(navName));
    const fb=body.querySelector('[data-rb="fallback"]'); if(fb) fb.addEventListener('click',()=>{ const el=body.querySelector('.rb-fallback'); if(el) el.open=!el.open; });
  };
  const load=async()=>{
    try{
      const res=await fetch('/api/runbook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      if(!res.ok) throw new Error('HTTP '+res.status);
      const d=await res.json();
      if(!d.ok) throw new Error(d.error||'runbook unavailable');
      render(d);
    }catch(e){
      body.innerHTML='<div class="rb-error">实时执行状态暂时不可用，仍可按上方追光窗口出发。</div>';
    }
  };
  load();
  const timer=setInterval(()=>{ if(!document.body.contains(card)){ clearInterval(timer); return; } load(); },60000);
  return card;
}

function renderDeliver(r){
  lastResult=r;
  const R = planMode==='easy' ? deriveEasy(r) : r;
  deliverBox.innerHTML='';
  const head=document.createElement('div'); head.className='trip-head';
  head.innerHTML=`<div class="kicker">Ziquejie Terrace · AI Itinerary</div><h2>${esc(R.title||'紫鹊界梯田行程')}</h2><p>${esc(R.summary||'')}</p>
    <div class="trip-actions">
      <div class="plan-tabs">
        <button class="${planMode==='full'?'active':''}" data-mode="full">${TT('fullPlan')}</button>
        <button class="${planMode==='easy'?'active':''}" data-mode="easy">${TT('easyPlan')}</button>
      </div>
      <button class="poster-btn" id="posterBtn">🖼️ ${TT('poster')}</button>
      <button class="poster-btn" id="shareBtn">${TT('share')}</button>
      <button class="poster-btn" id="icsBtn">${TT('calendar')}</button>
    </div>`;
  deliverBox.appendChild(head);

  head.querySelectorAll('.plan-tabs button').forEach(b=>b.addEventListener('click',()=>{ planMode=b.dataset.mode; renderDeliver(lastResult); }));
  const posterHolder=document.createElement('div'); posterHolder.id='posterHolder';
  head.querySelector('#posterBtn').addEventListener('click',()=>{
    if(posterHolder.children.length){ posterHolder.innerHTML=''; return; }
    posterHolder.appendChild(renderPoster(R));
  });
  head.querySelector('#shareBtn').addEventListener('click',()=>{
    const text=posterText(R);
    copyText(text);
    toast('行程口令已复制，可粘贴分享');
  });
  head.querySelector('#icsBtn').addEventListener('click',()=>downloadIcs(R));
  deliverBox.appendChild(posterHolder);

  if (r.weather && r.weather.ok && r.weather.data && Array.isArray(r.weather.data.days) && r.weather.data.days.length) {
    const wxRows = r.weather.data.days.map(d=>`<div class="tx-row"><div class="tx-head"><span class="tx-title">${esc(d.date.slice(5))} ${esc(d.weather)}</span><span class="tx-badge">${esc(d.tempMin)}~${esc(d.tempMax)}℃</span></div><div class="tx-desc">降水 ${esc(d.rainProb)}% · 云量 ${esc(d.cloudCover)}% · 日出 ${esc(d.sunrise)} / 日落 ${esc(d.sunset)}</div><div class="tx-note">${esc(d.photoAdvice||'')}</div></div>`).join('');
    deliverBox.appendChild(sectionCard('🌦️', '实时天气 · 预报仅供参考', `<div class="tx-list">${wxRows}</div>`));
  }
  renderAgentDecision(r).forEach(node=>deliverBox.appendChild(node));
  const runbook=renderRunbook(r); if(runbook) deliverBox.appendChild(runbook);

  if (R.selfRepair && R.selfRepair.checked) {
    const fixed = Array.isArray(R.selfRepair.fixed) ? R.selfRepair.fixed : [];
    const warnings = R.quality && Array.isArray(R.quality.warnings) ? R.quality.warnings : [];
    if (fixed.length) {
      const fixHtml = `<div class="group-list">${fixed.map(f=>`<div class="tx-row">✅ ${esc(f)}</div>`).join('')}</div>`;
      deliverBox.appendChild(sectionCard('🛠️', `行程自检 · 已修正 ${fixed.length} 处`, fixHtml));
    } else if (warnings.length) {
      const warnHtml = `<div class="group-list">${warnings.map(w=>`<div class="tx-row">⚠️ ${esc(w)}</div>`).join('')}</div>`;
      deliverBox.appendChild(sectionCard('🧭', `行程自检 · ${warnings.length} 条提示`, warnHtml));
    } else {
      deliverBox.appendChild(sectionCard('✅', '行程自检通过', '<div class="tx-row">天数、每日点位数、库外点位与跨天折返均已检查。</div>'));
    }
  } else if (R.quality && Array.isArray(R.quality.warnings) && R.quality.warnings.length) {
    const warnHtml = `<div class="group-list">${R.quality.warnings.map(w=>`<div class="tx-row">⚠️ ${esc(w)}</div>`).join('')}</div>`;
    deliverBox.appendChild(sectionCard('🧭', '行程自检提示', warnHtml));
  }

  if (R.pois && R.pois.length) {
    const mapCard=document.createElement('div'); mapCard.className='section-card';
    mapCard.innerHTML=`<h3 class="section-title">🗺️ ${TT('map')}</h3><div class="map-box" id="amapBox"></div>`;
    deliverBox.appendChild(mapCard);
    renderMap(R.pois, mapCard.querySelector('#amapBox'));

    const poiCard=sectionCard('📍',TT('poiList'),'');
    const rows=R.pois.map((p,i)=>`
      <button class="poi-card" data-kind="poi" data-i="${i}" data-poi-i="${i}">
        ${imgOrFallback(p.img, pick(p,'name','attractions'), 'thumb-poi')}
        <span class="poi-body">
          <span class="poi-name">${i+1}. ${esc(pick(p,'name','attractions'))}<span class="row-fav">${favs.has(p.id)?'♥':'♡'}</span></span>
          <span class="poi-meta">${p.bestTime?esc(p.bestTime):(typeof p.lng==='number'?'坐标已收录':'坐标待补')}</span>
        </span>
      </button>`).join('');
    poiCard.insertAdjacentHTML('beforeend',`<div class="poi-grid">${rows}</div>`);
    poiCard.querySelectorAll('.poi-card').forEach(btn=>btn.addEventListener('click',()=>{ flyToPoi(+btn.dataset.i); openDetail('poi', R.pois[+btn.dataset.i]); }));
    deliverBox.appendChild(poiCard);
  }

  // 行程时间轴：每段只留「地点 + 玩法」，长句点开展开；住 / 食 独立成行
  if (R.itinerary && R.itinerary.length) {
    const brief=(s)=>{
      const full=String(s||'').replace(/\s+/g,' ').trim();
      if(!full) return {full:'',brief:'',long:false};
      const plain=full.replace(/[（(][^）)]*[）)]/g,'');
      let parts=plain.split(/[，。；;、]/).map(x=>x.trim()).filter(Boolean);
      const skip=/高速|出口|连接线|车程|公里|自驾|高铁|上路|服务区|导航|收费站/;
      const kept=parts.filter(p=>!skip.test(p));
      parts=kept.length?kept:parts;
      let out='';
      parts.forEach(p=>{
        if(!out) out=p;
        else if((out+'，'+p).length<=30) out+='，'+p;
      });
      if(out.length>34) out=out.slice(0,34);
      const long=full.length>out.length+2;
      return {full,brief:out+(long?'…':''),long};
    };
    const dayGroups=R.itinerary.map((day,dayIdx)=>{
      const slots=[
        {label:'上午', value:day.morning, time:'am', glyph:'晨'},
        {label:'下午', value:day.afternoon, time:'pm', glyph:'午'},
        {label:'傍晚', value:day.evening, time:'dusk', glyph:'暮'}
      ].filter(n=>n.value && String(n.value).trim());
      const rows=slots.map((n,si)=>{
        const b=brief(n.value);
        return `<div class="tl-node tl-${n.time}">
          <div class="tl-dot">${n.glyph}</div>
          <div class="tl-body"><div class="tl-label">${esc(n.label)}</div>
            <div class="tl-value"><span class="tl-text" data-brief="${esc(b.brief)}" data-full="${esc(b.full)}">${linkifySpots(b.brief)}</span>${b.long?'<button type="button" class="tl-more">展开</button>':''}</div>
            ${(dayIdx===0&&si===0)?'<div class="tl-links"><button type="button" class="tl-buy">景区门票 · 去购票</button></div>':''}
          </div>
        </div>`;
      }).join('');
      const facts=[
        day.lodging?`<div class="day-fact stay"><span class="df-k">住</span><span class="df-v">${esc(day.lodging)}</span>${(R.lodgings&&R.lodgings.length)?'<button type="button" class="df-link" data-jump="staySection">住宿 ›</button>':''}</div>`:'',
        (day.noon||day.food)?`<div class="day-fact food"><span class="df-k">食</span><span class="df-v">${esc([day.noon,day.food].filter(Boolean).join(' · '))}</span>${(R.foods&&R.foods.length)?'<button type="button" class="df-link" data-jump="foodSection">美食 ›</button>':''}</div>`:''
      ].join('');
      return `<div class="day-block"><div class="day-head">${esc(day.day)}</div><div class="timeline">${rows}</div>${facts?`<div class="day-facts">${facts}</div>`:''}</div>`;
    }).join('');
    const fromNJ=/南京/.test(JSON.stringify(R));
    const originHtml=`<details class="origin-card"${fromNJ?' open':''}>
      <summary>${fromNJ?'从南京出发 · 怎么到紫鹊界':'怎么到紫鹊界'}</summary>
      <div class="origin-rows">
        ${fromNJ?'<div><b>高铁</b>南京南 → 新化南，约 5.5—6.5 小时；新化南站包车/打车进景区约 1 小时。</div>':''}
        <div><b>高铁</b>长沙南 → 新化南，约 1 小时；新化南站进景区约 1 小时车程。</div>
        ${fromNJ?'<div><b>自驾</b>南京出发约 900 公里、10—11 小时，建议长沙或新化住一晚，次日上山。</div>':'<div><b>自驾</b>导航「紫鹊界梯田景区」，山路弯多，雨雾天减速。</div>'}
        ${fromNJ?'<div><b>飞机</b>南京禄口 → 长沙黄花，转高铁至新化南。</div>':''}
      </div>
      <p class="origin-note">班次与用时以 12306 / 导航实时为准。</p>
    </details>`;
    const tlCard=sectionCard('🗺️',TT('timeline'),
      `${originHtml}<div class="day-tools"><button class="speak-btn" id="tripListen">${TT('listenTrip')}</button><span>点景点看详情，长句点「展开」</span></div><div class="group-list">${dayGroups}</div>`);
    const tripBtn=tlCard.querySelector('#tripListen');
    let tripUtter=null;
    const tripText=[R.title||'',R.summary||'',...R.itinerary.map(d=>{
      const seg=[String(d.day||'')];
      if(d.morning)seg.push('上午：'+d.morning);
      if(d.noon)seg.push('午餐：'+d.noon);
      if(d.afternoon)seg.push('下午：'+d.afternoon);
      if(d.evening)seg.push('傍晚：'+d.evening);
      if(d.lodging)seg.push('住宿：'+d.lodging);
      if(d.food)seg.push('餐饮：'+d.food);
      return seg.join('，');
    })].filter(Boolean).join('。');
    tripBtn.addEventListener('click',()=>{
      if(tripBtn.classList.contains('speaking')){
        window.speechSynthesis.cancel(); tripBtn.classList.remove('speaking'); tripBtn.textContent=TT('listenTrip'); return;
      }
      tripUtter=speak(tripText);
      if(tripUtter){ tripUtter.onend=()=>{ tripBtn.classList.remove('speaking'); tripBtn.textContent=TT('listenTrip'); }; }
      tripBtn.classList.add('speaking'); tripBtn.textContent=TT('stop');
    });
    deliverBox.appendChild(tlCard);
    const tlHint=tlCard.querySelector('.day-tools span');
    if(tlHint && !tlCard.querySelector('.tl-more')) tlHint.style.display='none';
    tlCard.querySelectorAll('.tl-more').forEach(btn=>{
      btn.addEventListener('click',e=>{
        e.stopPropagation();
        const wrap=btn.closest('.tl-value'), span=wrap.querySelector('.tl-text');
        const open=wrap.classList.toggle('open');
        span.innerHTML=linkifySpots(open?span.dataset.full:span.dataset.brief);
        btn.textContent=open?'收起':'展开';
      });
    });
    tlCard.querySelectorAll('.tl-node').forEach(node=>{
      node.addEventListener('click',()=>{ const b=node.querySelector('.tl-more'); if(b) b.click(); });
    });
    tlCard.querySelectorAll('.df-link').forEach(b=>{
      b.addEventListener('click',e=>{
        e.stopPropagation();
        const el=document.getElementById(b.dataset.jump);
        if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
      });
    });
    // 景点名点击看详情、门票入口
    tlCard.addEventListener('click', async e=>{
      const sp=e.target.closest('.tl-spot');
      if(sp){
        e.stopPropagation();
        await ensureStampSpots();
        const s=stampSpots.find(x=>x.name===sp.dataset.spotName);
        if(s) openDetail('attraction', s);
        return;
      }
      const buy=e.target.closest('.tl-buy');
      if(buy){ e.stopPropagation(); openTicketSheet(); }
    });
  }

  // 美食推荐（带图卡片，可点开详情）
  if (R.foods && R.foods.length) {
    const cards=R.foods.map((f,i)=>`
      <button class="food-card" data-kind="food" data-i="${i}">
        ${imgOrFallback(f.img, pick(f,'name','foods'), 'thumb-food-sm', foodPhIcon(pick(f,'name','foods')))}
        <span class="food-body">
          <span class="food-name">${esc(pick(f,'name','foods'))}</span>
          <span class="food-desc">${esc(pick(f,'desc','foods')||'')}</span>
          <span class="food-price">${esc(f.price||'')}</span>
        </span>
      </button>`).join('');
    const card=sectionCard('🍚',TT('food'),`<div class="food-grid">${cards}</div>`);
    card.id='foodSection';
    card.querySelectorAll('.food-card').forEach(btn=>btn.addEventListener('click',()=>openDetail('food', R.foods[+btn.dataset.i])));
    deliverBox.appendChild(card);
  }

  // 交通统一由辅助板块的交通卡承载（含火车票 / 机票入口），行程页不再重复渲染

  // 住宿推荐（带图卡片，可点开详情）
  if (R.lodgings && R.lodgings.length) {
    const rows=R.lodgings.map((l,i)=>`
      <button class="stay-card" data-kind="lodging" data-i="${i}">
        ${imgOrFallback(l.img, pick(l,'name','lodgings'), 'thumb-stay')}
        <span class="stay-body">
          <span class="stay-top"><span class="stay-name">${esc(pick(l,'name','lodgings'))}</span>${l.price?`<span class="stay-price">${esc(l.price)}</span>`:''}</span>
          ${l.area?`<span class="stay-meta">📍 ${esc(l.area)}${l.level?` · ${esc(l.level)}`:''}</span>`:''}
          ${pick(l,'desc','lodgings')?`<span class="stay-desc">${esc(pick(l,'desc','lodgings'))}</span>`:''}
        </span>
      </button>`).join('');
    const card=sectionCard('🏨',TT('lodging'),`<div class="stay-list">${rows}</div>`);
    card.id='staySection';
    card.querySelectorAll('.stay-card').forEach(btn=>btn.addEventListener('click',()=>openDetail('lodging', R.lodgings[+btn.dataset.i])));
    deliverBox.appendChild(card);
  }

  // 预订入口
  const bookLinks=[
    {title:'携程机票', sub:'查出发地至新化 / 娄底航班', url:'https://flights.ctrip.com/'},
    {title:'12306 火车票', sub:'查至新化南 / 娄底高铁动车', url:'https://www.12306.cn/index/'},
    {title:'携程景点门票', sub:'检索紫鹊界梯田门票与预约', url:'https://you.ctrip.com/sight/'},
    {title:'携程酒店', sub:'检索新化 / 紫鹊界周边住宿', url:'https://hotels.ctrip.com/'}
  ];
  const bookHtml=`<div class="book-grid">${bookLinks.map(b=>`<a class="book-card" href="${esc(b.url)}" target="_blank" rel="noopener"><div class="book-title">${esc(b.title)}</div><div class="book-sub">${esc(b.sub)}</div></a>`).join('')}</div>`;
  deliverBox.appendChild(sectionCard('🔗',TT('book'),bookHtml));

  // 预算统一由辅助板块的结构化预算卡（budgetGuide）承载，行程页不再重复渲染模型生成的费用表，避免金额口径重复或编造
  if (R.tips?.length){
    const t=sectionCard('🎒',TT('tips'),`<ul class="tips-list">${R.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);
    deliverBox.appendChild(t);
  }

  if (R.seasonTips && R.seasonTips.length){
    const rows=R.seasonTips.map(s=>`<div class="tx-row"><b>${esc(s.month)}</b> · ${esc(s.label)}<div class="guide-note">${esc(s.desc)}</div></div>`).join('');
    deliverBox.appendChild(sectionCard('🌾',TT('season'),`<div class="group-list">${rows}</div>`));
  }

  renderInfoPanels(R);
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

let activeMap=null, activeMarkers=[], activePois=[];
let lastResult=null, planMode='full';

function flyToPoi(i){
  if(!activeMap || !activeMarkers[i]) return;
  const m=activeMarkers[i];
  activeMap.flyTo(m.getLatLng(), 14, { duration:.6 });
  m.openPopup();
  highlightPoiRow(i);
}
function highlightPoiRow(i){
  document.querySelectorAll('[data-poi-i]').forEach(el=>el.classList.toggle('active', +el.dataset.poiI===i));
}

function renderMap(pois, box){
  if (!box) return;
  activePois=pois; activeMarkers=[];
  box.innerHTML = fallbackSvg(pois);
  loadLeaflet().then(L=>{
    try {
      const latlngs = pois.map(p=>[p.lat, p.lng]);
      const map = L.map(box, { zoomControl:true, attributionControl:false, minZoom:10, maxZoom:16, zoomSnap:0.5, zoomDelta:0.5 });
      activeMap=map;
      map.setView(latlngs[0], 13);

      // 口径角标：坐标为近似落位，路网仅作线路示意
      const badge=document.createElement('div'); badge.className='map-badge'; badge.textContent='路网示意 · GCJ-02 近似坐标'; box.appendChild(badge);

      // 多瓦片源依次兜底：高德路网（GCJ-02）→ 腾讯路网 → OSM；某源瓦片报错超阈值即切下一个
      const sources = [
        { name:'高德路网', url:'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', sub:['1','2','3','4'] },
        { name:'腾讯路网', url:'https://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={y}&styleid=1&scene=0&version=347', sub:['0','1','2','3'] },
        { name:'OpenStreetMap', url:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', sub:['a','b','c'] }
      ];
      let ready = false, activeLayer = null, failCount = 0;
      const markReady = ()=>{ ready = true; };

      const attachSource = (idx)=>{
        if (idx >= sources.length) { badge.textContent='离线线路示意（瓦片暂不可用）'; return; }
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
        badge.textContent = '路网示意 · 基底：'+src.name+' · GCJ-02 近似坐标';
      };
      attachSource(0);

      map.on('load', markReady);
      map.on('resize', ()=>map.invalidateSize());

      pois.forEach((p,i)=>{
        const color=categoryColor(p.category);
        const icon = L.divIcon({ className:'leaf-dot-wrap', html:`<div class="leaf-dot" style="border-color:${color};color:${color}">${i+1}</div>`, iconSize:[28,28], iconAnchor:[14,14] });
        const marker = L.marker([p.lat, p.lng], { icon, title:`${i+1}. ${nameOf(p)}` }).addTo(map);
        activeMarkers.push(marker);
        const popHtml = `<div class="map-pop">
          <div class="map-pop-name">${i+1}. ${esc(nameOf(p))}</div>
          ${p.bestTime?`<div class="map-pop-meta">⏰ ${esc(p.bestTime)}</div>`:''}
          <button class="map-pop-btn" data-i="${i}">${TT('mapPopDetail')}</button>
        </div>`;
        marker.bindPopup(popHtml, { closeButton:true, offset:[0,-10] });
        marker.on('click', ()=>{ marker.openPopup(); highlightPoiRow(i); });
      });
      // 弹窗内「查看详情」按钮：打开景点详情弹窗
      map.on('popupopen', (e)=>{
        const btn = e.popup.getElement().querySelector('.map-pop-btn');
        if (btn) btn.addEventListener('click', ()=>openDetail('poi', pois[+btn.dataset.i]));
      });
      // 分段线路：相邻点位逐段连线，绿/金交替，区分行进顺序
      if (pois.length>1) {
        latlngs.forEach((ll,i)=>{
          if(i===0) return;
          L.polyline([latlngs[i-1], ll], { color: i%2 ? '#2f6b4f' : '#d9a441', weight:4, opacity:.9 }).addTo(map);
        });
      }
      map.fitBounds(latlngs, { padding:[20,20], maxZoom:14 });

      // 容器可能在布局未完成时初始化，延时校正尺寸，避免放大后瓦片错位/空白
      setTimeout(()=>{ map.invalidateSize(); }, 200);
      // 6 秒内仍未取到任何瓦片，才回退离线线路示意
      setTimeout(()=>{ if(!ready){ box.innerHTML = fallbackSvg(pois); badge.textContent='离线线路示意（瓦片暂不可用）'; } }, 6000);
    } catch (err) { box.innerHTML = fallbackSvg(pois); }
  }).catch(()=>{ /* Leaflet 加载失败，保留已渲染的线路示意 */ });
}

const imgPreviewModal=document.getElementById('imgPreviewModal'), imgPreviewClose=document.getElementById('imgPreviewClose');
imgPreviewClose.addEventListener('click',()=>{ imgPreviewModal.classList.remove('open'); });
imgPreviewModal.addEventListener('click',e=>{ if (e.target===imgPreviewModal){ imgPreviewModal.classList.remove('open'); } });
const imgPreviewDownload=document.getElementById('imgPreviewDownload');
if(imgPreviewDownload) imgPreviewDownload.addEventListener('click',()=>{
  const img=document.getElementById('imgPreviewImg');
  const src=img&&img.src;
  if(!src) return;
  const title=(document.getElementById('imgPreviewTitle')&&document.getElementById('imgPreviewTitle').textContent)||'image';
  const a=document.createElement('a');
  a.href=src; a.download='紫鹊界·'+title.replace(/[·\s]+/g,'_')+'.png';
  document.body.appendChild(a); a.click(); a.remove();
});

async function callApi(payload, timeoutMs=45000){
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(), timeoutMs);
  try{
    const resp=await fetch(API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload), signal:ctrl.signal });
    if(!resp.ok) throw new Error(`接口 ${resp.status}`);
    return await resp.json();
  } finally { clearTimeout(timer); }
}

// 新问题发出前，把上一轮的结果卡挪进聊天流，保证时间顺序（旧结果在上、新问题在下）
function flushDeliverToChat(){
  if(!deliverBox || !deliverBox.childElementCount) return;
  const wrap=document.createElement('section');
  wrap.className='deliver deliver-done';
  while(deliverBox.firstChild) wrap.appendChild(deliverBox.firstChild);
  chatBox.appendChild(wrap);
  chatBox.scrollTop=chatBox.scrollHeight;
}

async function submit(message){
  const text=message.trim(); if(!text) return;
  flushDeliverToChat();
  appendMsg(text,'user'); resetPanels();
  const revising=!!(lastResult?.itinerary?.length && !/重新规划|重新生成|另做一份|全新行程/.test(text) && /修改|改一下|改成|改为|调整|换成|换掉|去掉|删除|减少|增加|提前|推迟|轻松一点|慢一点|低一点|第[一二三四五六123456]天/.test(text));
  const loading=appendMsg(revising?'正在保留未调整的天数，并核对你的修改…':'鹊渠正在拆解需求，并结合逐小时天气计算追光窗口…','agent loading');
  const payload={ message:text, history:[...history], prefs:readPrefs(), sessionId:getSessionId() };
  if(revising){ payload.previousItinerary=lastResult.itinerary; payload.previousPois=lastResult.pois||[]; }
  let result, lastErr=null;
  // 慢响应/弱网下自动重试一次，避免偶发 Network request failed 直接失败
  for(let attempt=0; attempt<2; attempt++){
    try { result=await callApi(payload); break; }
    catch(e){ lastErr=e; if(attempt===0){ loading.textContent='网络抖动，正在重试…'; await new Promise(r=>setTimeout(r,1200)); } }
  }
  if(!result){
    loading.remove();
    const reason=lastErr && lastErr.name==='AbortError' ? '响应超时' : (lastErr&&lastErr.message||'网络错误');
    appendMsg('连接后端失败：'+reason+'。请检查网络后重试，或换个提问方式。','agent error');
    return;
  }
  loading.remove();
  // 写入多轮上下文（限制轮数），供下一轮追问承接
  history.push({ role:'user', content:text });
  const replyText = result.mode==='chat' ? (result.reply||'') : (result.answer || result.summary || '');
  if (replyText) history.push({ role:'assistant', content:replyText });
  if (history.length > HISTORY_LIMIT*2) history.splice(0, history.length - HISTORY_LIMIT*2);

  if (result.mode === 'chat') {
    modeBadge.textContent = TT('badgeChat');
    modeBadge.className = 'badge fallback';
    planList.innerHTML = '<li class="muted">闲聊咨询，未进入行程编排。</li>';
    stepList.innerHTML = '<li class="muted">未调用知识库检索。</li>';
    appendMsg(result.reply || '', 'agent');
    renderSuggests(result.suggests);
    return;
  }
  if (result.mode === 'qa') {
    modeBadge.textContent = TT('badgeQa');
    modeBadge.className = 'badge llm';
    renderPlan(result.plan); renderSteps(result.steps);
    appendMsg(result.answer || '（未返回内容）', 'agent');
    renderSuggests(result.suggests);
    renderInfoPanels(result);
    return;
  }
  if (result.mode === 'clarify') {
    modeBadge.textContent = TT('badgeChat');
    modeBadge.className = 'badge fallback';
    planList.innerHTML = '<li class="muted">先确认关键信息，再开始编排。</li>';
    stepList.innerHTML = '<li class="muted">尚未调用工具。</li>';
    appendMsg(result.question || '请再补充一点信息。', 'agent');
    renderSuggests(result.options);
    return;
  }
  modeBadge.textContent = result.mode==='llm' ? TT('badgeLlm') : TT('badgeFallback');
  modeBadge.className = 'badge ' + (result.mode==='llm'?'llm':'fallback');
  renderPlan(result.plan); renderSteps(result.steps); renderDeliver(result);
  renderSuggests(result.suggests);
  if (result.agentError) appendMsg('模型接口提示：'+result.agentError+'，已切换本地规则为你编排。','agent');
}

// 轻量提示条：语音不可用 / 识别失败时给可见反馈，不再静默
function toast(msg){
  let t=document.getElementById('toastTip');
  if(!t){ t=document.createElement('div'); t.id='toastTip'; t.className='toast-tip'; document.body.appendChild(t); }
  t.textContent=msg; t.classList.add('show');
  clearTimeout(t._timer); t._timer=setTimeout(()=>t.classList.remove('show'), 2200);
}

// 语音输入：仅在支持 Web Speech 的安卓/桌面浏览器启用；iOS 浏览器不支持，直接隐藏按钮
(function initVoice(){
  if(!voiceBtn) return;
  const ua=navigator.userAgent||'';
  const isIOS=/iPhone|iPad|iPod/i.test(ua);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(isIOS || !SR){ voiceBtn.style.display='none'; return; }
  let rec=null, listening=false, denied=0;
  try{ rec=new SR(); }catch(e){ voiceBtn.style.display='none'; return; }
  rec.lang='zh-CN'; rec.interimResults=false; rec.maxAlternatives=1;
  voiceBtn.addEventListener('click', ()=>{
    if(listening){ try{ rec.stop(); }catch(e){} return; }
    try{ rec.start(); }
    catch(e){ toast('语音启动失败，请手动输入文字'); }
  });
  rec.onstart=()=>{ listening=true; voiceBtn.classList.add('listening'); toast('正在听，请说普通话…'); };
  rec.onend=()=>{ listening=false; voiceBtn.classList.remove('listening'); };
  rec.onerror=(ev)=>{
    listening=false; voiceBtn.classList.remove('listening');
    const code=ev&&ev.error;
    if(code==='not-allowed'||code==='service-not-allowed'){
      denied++;
      if(denied>=2){ voiceBtn.style.display='none'; toast('语音不可用，已切换为手动输入'); return; }
      toast('麦克风权限被拒：点地址栏左侧锁形图标，把麦克风设为允许');
    }
    else if(code==='no-speech') toast('没听清，请再试一次');
    else toast('当前浏览器语音不可用，请手动输入');
  };
  rec.onresult=(e)=>{ const t=e.results[0][0].transcript; if(t){ input.value=t; input.focus(); } };
})();

window.submit = submit;
inputForm.addEventListener('submit', e=>{ e.preventDefault(); submit(input.value); input.value=''; });
chips.addEventListener('click', e=>{ var c=e.target.closest('.chip'); if(!c) return; if(c.getAttribute('data-buy')){ openTicketSheet(); return; } submit(c.getAttribute('data-q')||c.textContent); });

// 拍照识景：压缩到长边 1024 后上传识别；命中点位可点开详情，未命中回退手动选景
function fileToDataURL(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(); const url=URL.createObjectURL(file);
    img.onload=()=>{
      const MAX=1024; let w=img.width, h=img.height;
      if(Math.max(w,h)>MAX){ const s=MAX/Math.max(w,h); w=Math.round(w*s); h=Math.round(h*s); }
      const c=document.createElement('canvas'); c.width=w; c.height=h;
      c.getContext('2d').drawImage(img,0,0,w,h);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg',0.8));
    };
    img.onerror=()=>{ URL.revokeObjectURL(url); reject(new Error('img')); };
    img.src=url;
  });
}
async function handlePhoto(file){
  if(!file) return;
  const loading=appendMsg(TT('photoAnalyzing'),'agent loading');
  let dataURL;
  try{ dataURL=await fileToDataURL(file); }
  catch(e){ loading.remove(); appendMsg(TT('photoFail'),'agent error'); return; }
  try{
    const resp=await fetch(IDENTIFY_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:dataURL})});
    const j=await resp.json(); loading.remove();
    const matches=j.matches||[];
    if(matches.length){
      const wrap=appendMsg(TT('photoMatch'),'agent');
      matches.forEach(m=>{
        const kind=m.category==='周边'?'surround':'poi';
        const b=document.createElement('button'); b.className='suggest-chip photo-match';
        b.textContent=`${nameOf(m)}${m.bestTime?' · '+m.bestTime:''}`;
        b.addEventListener('click',()=>openDetail(kind,m));
        wrap.appendChild(b);
      });
      if(j.description){ const p=document.createElement('p'); p.className='muted'; p.textContent=j.description; wrap.appendChild(p); }
    } else {
      appendMsg(j.message||TT('photoFail'),'agent');
    }
  }catch(e){ loading.remove(); appendMsg(TT('photoFail'),'agent error'); }
}
if(photoBtn&&photoFile){
  photoBtn.addEventListener('click',()=>photoFile.click());
  photoFile.addEventListener('change',e=>{ handlePhoto(e.target.files[0]); photoFile.value=''; });
}

// 显示设置：字号 / 深浅主题 / 朗读语速，本地持久化
(function initSettings(){
  const btn=document.getElementById('settingBtn'), panel=document.getElementById('settingPanel');
  if(!btn||!panel) return;
  const syncSeg=(id,key,val)=>{ const seg=document.getElementById(id); if(!seg) return;
    seg.querySelectorAll('button').forEach(b=>b.classList.toggle('active', b.dataset[key]===val)); };
  const apply=()=>{
    const font=localStorage.getItem('quequ_font')||'md';
    const theme=localStorage.getItem('quequ_theme')||'light';
    const rate=localStorage.getItem('quequ_rate')||'1';
    document.body.dataset.font=font; document.body.dataset.theme=theme;
    document.documentElement.style.setProperty('--fs', ({sm:'13.5px',md:'15px',lg:'17.5px'})[font]||'15px');
    syncSeg('fontSeg','font',font); syncSeg('themeSeg','theme',theme); syncSeg('rateSeg','rate',rate);
    // 回填偏好输入
    const pref=loadPrefs();
    [['companion','prefCompanion'],['month','prefMonth'],['budget','prefBudget']].forEach(([k,id])=>{
      const el=document.getElementById(id); if(el) el.value=pref[k]||'';
    });
  };
  btn.addEventListener('click', e=>{ e.stopPropagation(); panel.hidden=!panel.hidden; });
  document.addEventListener('click', e=>{ if(!panel.hidden && !panel.contains(e.target) && e.target!==btn) panel.hidden=true; });
  const bind=(id,key,store)=>{ const seg=document.getElementById(id); if(!seg) return;
    seg.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return;
      localStorage.setItem(store, b.dataset[key]); apply(); }); };
  bind('fontSeg','font','quequ_font'); bind('themeSeg','theme','quequ_theme');
  const rateSeg=document.getElementById('rateSeg');
  if(rateSeg) rateSeg.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return;
    localStorage.setItem('quequ_rate', b.dataset.rate); apply(); });
  // 偏好输入：本地保存，随下次对话回传
  [['companion','prefCompanion'],['month','prefMonth'],['budget','prefBudget']].forEach(([k,id])=>{
    const el=document.getElementById(id);
    if(el) el.addEventListener('change',()=>{ const p=loadPrefs(); p[k]=el.value.trim(); savePrefs(p); });
  });
  apply();
})();
