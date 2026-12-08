const chatBox = document.getElementById('chatBox');
const deliverBox = document.getElementById('deliverBox');
const planList = document.getElementById('planList');
const stepList = document.getElementById('stepList');
const modeBadge = document.getElementById('modeBadge');
const inputForm = document.getElementById('inputForm');
const input = document.getElementById('input');
const chips = document.getElementById('chips');
const intro = document.getElementById('intro');

const TOOL_LABELS = {
  search_attractions: '景点检索',
  list_foods: '美食查询',
  list_lodgings: '住宿查询',
  get_transport: '交通查询',
  get_ticket_info: '票务政策',
  get_season_tips: '季节贴士'
};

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
      <div class="tool">${esc(label)}</div>
      <div class="args">参数 ${args}</div>
      <div class="summary">${esc(s.summary)}</div>`;
    stepList.appendChild(li);
  });
}

function renderDeliver(r) {
  deliverBox.innerHTML = '';

  // 头部总览
  const head = document.createElement('div');
  head.className = 'trip-head';
  head.innerHTML = `<h2>${esc(r.title || '紫鹊界梯田行程')}</h2><p>${esc(r.summary || '')}</p>`;
  deliverBox.appendChild(head);

  // 每日行程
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

  // 报价表
  if (r.budget && r.budget.length) {
    const b = document.createElement('div');
    b.className = 'budget-card';
    const rows = r.budget.map((item) => `
      <tr>
        <td>${esc(item.item)}</td>
        <td>${esc(item.note)}</td>
        <td>${esc(item.estimate)}</td>
      </tr>`).join('');
    b.innerHTML = `<h3>费用构成</h3>
      <table class="budget">
        <thead><tr><th>项目</th><th>说明</th><th>估算</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
    deliverBox.appendChild(b);
  }

  // 贴士
  if (r.tips && r.tips.length) {
    const t = document.createElement('div');
    t.className = 'tips-card';
    t.innerHTML = `<h3>出行贴士</h3><ul>${r.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    deliverBox.appendChild(t);
  }
}

async function submit(message) {
  const text = message.trim();
  if (!text) return;
  if (intro) intro.classList.add('hidden');
  appendMsg(text, 'user');
  resetPanels();
  const loading = appendMsg('鹊渠正在拆解需求、调用工具并编排行程…', 'agent loading');

  try {
    const resp = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const result = await resp.json();
    loading.remove();

    if (result.error) {
      appendMsg('出错了：' + result.error, 'agent');
      return;
    }

    modeBadge.textContent = result.mode === 'llm' ? 'DeepSeek 在线' : '本地知识库';
    modeBadge.className = 'badge ' + (result.mode === 'llm' ? 'llm' : 'fallback');

    renderPlan(result.plan);
    renderSteps(result.steps);
    renderDeliver(result);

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
