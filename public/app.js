const chatBox = document.getElementById('chatBox');
const deliverBox = document.getElementById('deliverBox');
const planList = document.getElementById('planList');
const stepList = document.getElementById('stepList');
const memoryList = document.getElementById('memoryList');
const modeBadge = document.getElementById('modeBadge');
const inputForm = document.getElementById('inputForm');
const input = document.getElementById('input');
const chips = document.getElementById('chips');
const resetBtn = document.getElementById('resetBtn');

const TOOL_LABELS = {
  search_attractions: '景点检索',
  get_weather_forecast: '实时天气',
  list_foods: '美食查询',
  list_lodgings: '住宿查询',
  get_transport: '交通查询',
  get_ticket_info: '票务政策',
  get_season_tips: '季节贴士'
};

const STORE_KEY = 'quequ_session_v1';

function uuid() {
  return (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : 's-' + Date.now() + '-' + Math.random().toString(16).slice(2);
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (raw && raw.sessionId) {
      return {
        sessionId: raw.sessionId,
        history: Array.isArray(raw.history) ? raw.history.slice(-20) : [],
        profile: raw.profile && typeof raw.profile === 'object' ? raw.profile : {}
      };
    }
  } catch (e) {}
  return { sessionId: uuid(), history: [], profile: {} };
}

const state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      sessionId: state.sessionId,
      history: state.history.slice(-20),
      profile: state.profile
    }));
  } catch (e) {}
}

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function appendMsg(text, role) {
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  return div;
}

function toast(message) {
  const div = document.createElement('div');
  div.className = 'toast';
  div.textContent = message;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 2400);
}

function resetPanels() {
  planList.innerHTML = '<li class="muted">正在拆解任务…</li>';
  stepList.innerHTML = '<li class="muted">等待工具调用…</li>';
  deliverBox.innerHTML = '';
}

function renderPlan(plan) {
  if (!plan || !plan.length) {
    planList.innerHTML = '<li class="muted">本次由规则兜底，未产生模型思考过程。</li>';
    return;
  }
  planList.innerHTML = '';
  plan.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'plan-item';
    li.textContent = p.thought;
    planList.appendChild(li);
  });
}

function renderSteps(steps) {
  if (!steps || !steps.length) {
    stepList.innerHTML = '<li class="muted">兜底模式：直接调用内置知识库编排。</li>';
    return;
  }
  stepList.innerHTML = '';
  steps.forEach((s) => {
    const li = document.createElement('li');
    li.className = 'step-item';
    const label = TOOL_LABELS[s.tool] || s.tool;
    const args = Object.keys(s.args || {}).length ? esc(JSON.stringify(s.args)) : '无参数';
    li.innerHTML = `
      <div class="tool">🔧 ${esc(label)}</div>
      <div class="args">参数：${args}</div>
      <div class="summary">${esc(s.summary)}</div>`;
    stepList.appendChild(li);
  });
}

function renderMemory(memory) {
  const profile = (memory && memory.profile) || state.profile || {};
  const turns = memory && typeof memory.turns === 'number'
    ? memory.turns
    : state.history.filter((m) => m.role === 'user').length;

  const items = [];
  if (profile.days) items.push(`${profile.days} 天`);
  if (profile.origin) items.push(`从${profile.origin}出发`);
  if (profile.companions) items.push(profile.companions);
  if (profile.diet) items.push(profile.diet);
  if (profile.budget) items.push(`预算 ${profile.budget}`);
  (profile.interests || []).forEach((i) => items.push(i));

  memoryList.innerHTML = '';
  if (!items.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = turns > 0 ? `已记住 ${turns} 轮对话，继续聊会补全偏好。` : '多聊几句，我会记住你的偏好。';
    memoryList.appendChild(li);
    return;
  }
  items.forEach((text) => {
    const li = document.createElement('li');
    li.className = 'memory-item';
    li.textContent = text;
    memoryList.appendChild(li);
  });
  const li = document.createElement('li');
  li.className = 'muted memory-turns';
  li.textContent = `已记住 ${turns} 轮对话`;
  memoryList.appendChild(li);
}

function renderWeather(wx) {
  if (!wx || !wx.ok || !wx.data || !Array.isArray(wx.data.days) || !wx.data.days.length) return null;
  const box = document.createElement('div');
  box.className = 'wx-strip';
  const days = wx.data.days.map((d) => `
    <div class="wx-day">
      <div class="wx-date">${esc(d.date.slice(5))}</div>
      <div class="wx-main">${esc(d.weather)} <span>${esc(d.tempMin)}~${esc(d.tempMax)}℃</span></div>
      <div class="wx-meta">降水 ${esc(d.rainProb)}% · 云量 ${esc(d.cloudCover)}%</div>
      <div class="wx-meta">日出 ${esc(d.sunrise)} · 日落 ${esc(d.sunset)}</div>
      <div class="wx-advice ${esc(d.photoLevel)}">${esc(d.photoAdvice)}</div>
    </div>`).join('');
  box.innerHTML = `
    <div class="wx-head">🌦️ 实时天气 <span>Open-Meteo · 预报仅供参考</span></div>
    <div class="wx-days">${days}</div>`;
  return box;
}

function renderValidation(v) {
  if (!v) return null;
  const issues = v.issues || [];
  const errors = issues.filter((i) => i.level === 'error');
  const warns = issues.filter((i) => i.level !== 'error');
  const box = document.createElement('div');
  box.className = 'validation-card ' + (v.ok ? 'ok' : 'warn');
  const head = v.ok ? '✅ 行程校验通过' : `⚠️ 校验发现 ${errors.length} 处问题`;
  const stats = v.stats
    ? `<span class="val-stats">${v.stats.days} 天 · ${v.stats.uniquePois} 个点位</span>`
    : '';
  const list = issues.length
    ? `<ul>${issues.map((i) => `<li class="${i.level === 'error' ? 'err' : 'warn'}">${esc(i.msg)}</li>`).join('')}</ul>`
    : '<p class="val-ok-text">天数、点位数量、字段完整性与预算贴士均已通过检查。</p>';
  box.innerHTML = `<div class="val-head">${head}${stats}</div>${list}`;
  return box;
}

function isoDate(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function buildPlainText(r) {
  const lines = [r.title || '紫鹊界梯田行程', r.summary || ''];
  (r.itinerary || []).forEach((d) => {
    lines.push('');
    lines.push(d.day);
    if (d.morning) lines.push(`上午：${d.morning}`);
    if (d.noon) lines.push(`午餐：${d.noon}`);
    if (d.afternoon) lines.push(`下午：${d.afternoon}`);
    if (d.evening) lines.push(`傍晚：${d.evening}`);
    if (d.lodging) lines.push(`住宿：${d.lodging}`);
    if (d.food) lines.push(`餐饮：${d.food}`);
  });
  if (r.tips && r.tips.length) {
    lines.push('');
    lines.push('贴士：');
    r.tips.forEach((t) => lines.push(`- ${t}`));
  }
  return lines.join('\n');
}

async function addToCalendar(r, dateValue) {
  try {
    const resp = await fetch('/api/itinerary/ics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: r.title,
        startDate: dateValue,
        itinerary: r.itinerary || [],
        tips: r.tips || []
      })
    });
    if (!resp.ok) throw new Error('日历生成失败');
    const blob = await resp.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `紫鹊界行程-${dateValue || 'plan'}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    toast('行程已导出，可直接导入手机日历');
  } catch (err) {
    toast(err.message || '导出失败，请重试');
  }
}

async function shareTrip(r) {
  const text = buildPlainText(r);
  try {
    if (navigator.share) {
      await navigator.share({ title: r.title || '紫鹊界梯田行程', text });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      toast('行程已复制到剪贴板');
    } else {
      toast('当前浏览器不支持分享，请手动复制');
    }
  } catch (e) {}
}

function renderActions(r) {
  const box = document.createElement('div');
  box.className = 'action-bar';
  const tomorrow = isoDate(new Date(Date.now() + 86400000));
  box.innerHTML = `
    <label class="date-field">出发日期
      <input type="date" id="calDate" value="${tomorrow}" />
    </label>
    <button type="button" class="btn primary" id="calBtn">📅 添加到日历</button>
    <button type="button" class="btn" id="shareBtn">📤 分享行程</button>
    <span class="action-note">.ics 可直接导入手机日历</span>`;
  box.querySelector('#calBtn').addEventListener('click', () => {
    addToCalendar(r, box.querySelector('#calDate').value);
  });
  box.querySelector('#shareBtn').addEventListener('click', () => shareTrip(r));
  return box;
}

function renderNav(r) {
  if (!r.pois || !r.pois.length) return null;
  const box = document.createElement('div');
  box.className = 'nav-card';
  const pills = r.pois.map((p) => {
    const href = `https://uri.amap.com/marker?position=${p.lng},${p.lat}&name=${encodeURIComponent(p.name)}&src=quequ&coordinate=gaode&callnative=1`;
    return `<a class="nav-pill" href="${href}" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a>`;
  }).join('');
  box.innerHTML = `<h3>🧭 景点导航</h3><div class="nav-pills">${pills}</div>`;
  return box;
}

function renderDeliver(r) {
  deliverBox.innerHTML = '';

  const head = document.createElement('div');
  head.className = 'trip-head';
  head.innerHTML = `<h2>${esc(r.title || '紫鹊界梯田行程')}</h2><p>${esc(r.summary || '')}</p>`;
  deliverBox.appendChild(head);

  const wx = renderWeather(r.weather);
  if (wx) deliverBox.appendChild(wx);

  const val = renderValidation(r.validation);
  if (val) deliverBox.appendChild(val);

  (r.itinerary || []).forEach((day) => {
    const card = document.createElement('div');
    card.className = 'day-card';
    card.innerHTML = `
      <h3>${esc(day.day)}</h3>
      <div class="day-grid">
        <div class="day-cell"><div class="label">上午</div><div class="value">${esc(day.morning)}</div></div>
        <div class="day-cell"><div class="label">午餐</div><div class="value">${esc(day.noon)}</div></div>
        <div class="day-cell"><div class="label">下午</div><div class="value">${esc(day.afternoon)}</div></div>
        <div class="day-cell"><div class="label">傍晚 / 夜晚</div><div class="value">${esc(day.evening)}</div></div>
        <div class="day-cell"><div class="label">当晚住宿</div><div class="value">${esc(day.lodging)}</div></div>
        <div class="day-cell"><div class="label">餐饮要点</div><div class="value">${esc(day.food)}</div></div>
      </div>`;
    deliverBox.appendChild(card);
  });

  if (r.budget && r.budget.length) {
    const b = document.createElement('div');
    b.className = 'budget-card';
    const rows = r.budget.map((item) => `
      <tr>
        <td>${esc(item.item)}</td>
        <td>${esc(item.note)}</td>
        <td>${esc(item.estimate)}</td>
      </tr>`).join('');
    b.innerHTML = `<h3>💰 费用构成（估算口径）</h3>
      <table class="budget">
        <thead><tr><th>项目</th><th>说明</th><th>估算</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
    deliverBox.appendChild(b);
  }

  if (r.tips && r.tips.length) {
    const t = document.createElement('div');
    t.className = 'tips-card';
    t.innerHTML = `<h3>🎒 出行贴士</h3><ul>${r.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    deliverBox.appendChild(t);
  }

  const nav = renderNav(r);
  if (nav) deliverBox.appendChild(nav);

  deliverBox.appendChild(renderActions(r));
}

function renderClarifyOptions(options) {
  if (!options || !options.length) return;
  const box = document.createElement('div');
  box.className = 'clarify-chips';
  options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      box.remove();
      submit(opt);
    });
    box.appendChild(btn);
  });
  chatBox.appendChild(box);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function submit(message) {
  const text = String(message || '').trim();
  if (!text) return;

  document.querySelectorAll('.clarify-chips').forEach((el) => el.remove());
  appendMsg(text, 'user');
  state.history.push({ role: 'user', content: text });
  saveState();
  renderMemory();
  resetPanels();

  const loading = appendMsg('鹊渠正在拆解需求、查询实时天气并编排行程…', 'agent loading');

  try {
    const resp = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        sessionId: state.sessionId,
        history: state.history.slice(0, -1).slice(-8),
        profile: state.profile
      })
    });
    const result = await resp.json();
    loading.remove();

    if (!resp.ok || result.error) {
      appendMsg('出错了：' + (result.error || resp.status), 'agent');
      return;
    }

    if (result.memory) {
      state.profile = result.memory.profile || state.profile;
      renderMemory(result.memory);
    }

    if (result.mode === 'clarify') {
      modeBadge.textContent = '待补充信息';
      modeBadge.className = 'badge fallback';
      appendMsg(result.question, 'agent');
      state.history.push({ role: 'assistant', content: result.question });
      saveState();
      renderClarifyOptions(result.options);
      return;
    }

    if (result.mode === 'chat') {
      modeBadge.textContent = '在线';
      modeBadge.className = 'badge llm';
      appendMsg(result.reply, 'agent');
      state.history.push({ role: 'assistant', content: result.reply });
      saveState();
      return;
    }

    modeBadge.textContent = result.mode === 'llm' ? 'DeepSeek L3 在线' : '本地兜底模式';
    modeBadge.className = 'badge ' + (result.mode === 'llm' ? 'llm' : 'fallback');

    renderPlan(result.plan);
    renderSteps(result.steps);
    renderDeliver(result);

    state.history.push({
      role: 'assistant',
      content: String(result.summary || result.title || '').slice(0, 1200)
    });
    saveState();

    if (result.agentError) {
      appendMsg('模型接口提示：' + result.agentError + '，已切换本地规则为你编排。', 'agent');
    }
  } catch (err) {
    loading.remove();
    appendMsg('网络异常：' + err.message, 'agent');
  }
}

inputForm.addEventListener('submit', (e) => {
  e.preventDefault();
  submit(input.value);
  input.value = '';
});

chips.addEventListener('click', (e) => {
  if (e.target.classList.contains('chip')) {
    submit(e.target.textContent);
  }
});

resetBtn.addEventListener('click', () => {
  if (!confirm('清空本机保存的会话记忆和对话记录？')) return;
  localStorage.removeItem(STORE_KEY);
  location.reload();
});

/* 恢复上次会话：对话气泡 + 记忆 */
(function restore() {
  if (state.history.length) {
    state.history.slice(-10).forEach((m) => {
      appendMsg(m.content, m.role === 'user' ? 'user' : 'agent');
    });
  }
  renderMemory();
})();
