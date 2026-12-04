/**
 * DeepSeek（OpenAI 兼容）大模型调用封装
 * 配置项通过环境变量读取，密钥不写入代码仓库：
 *   DEEPSEEK_API_KEY   必填
 *   DEEPSEEK_BASE_URL  默认 https://api.deepseek.com
 *   DEEPSEEK_MODEL    默认 deepseek-chat
 */

const BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS || 20000);

function hasKey() {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

/**
 * 发起一次 chat.completions 请求
 * @param {Array} messages OpenAI 消息数组
 * @param {Array} tools 工具定义（可为空）
 * @returns {Promise<{ok, content, toolCalls, error, status}>}
 */
async function chat(messages, tools = []) {
  if (!hasKey()) {
    return { ok: false, error: '未配置 DEEPSEEK_API_KEY，已切换本地规则兜底。', status: 401 };
  }

  const body = {
    model: MODEL,
    messages,
    temperature: 0.7,
    tools: tools.length ? tools : undefined,
    tool_choice: tools.length ? 'auto' : undefined
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const resp = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      return { ok: false, error: `模型接口 ${resp.status}：${text.slice(0, 200)}`, status: resp.status };
    }

    const json = await resp.json();
    const msg = json.choices && json.choices[0] && json.choices[0].message;
    if (!msg) return { ok: false, error: '模型返回结构异常' };

    const toolCalls = (msg.tool_calls || []).map((tc) => ({
      id: tc.id,
      name: tc.function.name,
      args: safeParse(tc.function.arguments)
    }));

    return { ok: true, content: msg.content || '', toolCalls, raw: msg };
  } catch (err) {
    return { ok: false, error: `请求失败：${err.message}`, status: 500 };
  } finally {
    clearTimeout(timer);
  }
}

function safeParse(str) {
  if (!str) return {};
  if (typeof str === 'object') return str;
  try { return JSON.parse(str); } catch { return {}; }
}

module.exports = { chat, hasKey };
