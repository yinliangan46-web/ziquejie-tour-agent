/**
 * 本地服务：静态托管前端 + 智能体接口
 * 零第三方依赖，Node 18+ 即可运行：node server/index.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { runAgent } = require('./agent');
const { buildICS } = require('./ics');

// 轻量加载本地 .env（不入库）；已存在的环境变量优先
(function loadEnv() {
  const envFile = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envFile)) return;
  fs.readFileSync(envFile, 'utf8').split('\n').forEach((line) => {
    const m = line.match(/^\s*([^=#]+)=\s*(.*)\s*$/);
    if (m && process.env[m[1].trim()] === undefined) {
      process.env[m[1].trim()] = m[2].replace(/^["']|["']$/g, '');
    }
  });
})();

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_BODY = 256 * 1024;
const MAX_MESSAGE = 1000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

/* ---------------- 限流护栏（单机内存滑动窗口） ---------------- */
const RATE_WINDOW = 5 * 60 * 1000;
const RATE_MAX = 30;
const rateBuckets = new Map();

function rateLimit(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return { ok: true };
  }
  bucket.count++;
  if (bucket.count > RATE_MAX) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true };
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY) {
        reject(new Error('请求体过大'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

async function handleAgent(req, res) {
  const ip = req.socket.remoteAddress || 'unknown';
  const limit = rateLimit(ip);
  if (!limit.ok) {
    return sendJson(res, 429, { error: `请求过于频繁，请 ${limit.retryAfter} 秒后再试` });
  }

  try {
    const { message, sessionId, history, profile, prefs } = JSON.parse((await readBody(req)) || '{}');
    if (!message || typeof message !== 'string' || !message.trim()) {
      return sendJson(res, 400, { error: 'message 不能为空' });
    }
    if (message.length > MAX_MESSAGE) {
      return sendJson(res, 400, { error: `需求描述请控制在 ${MAX_MESSAGE} 字以内` });
    }
    const result = await runAgent(message.trim(), { sessionId, history, profile, prefs });
    sendJson(res, 200, result);
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
}

async function handleIcs(req, res) {
  try {
    const body = JSON.parse((await readBody(req)) || '{}');
    if (!Array.isArray(body.itinerary) || !body.itinerary.length) {
      return sendJson(res, 400, { error: 'itinerary 不能为空' });
    }
    const ics = buildICS({
      title: body.title,
      startDate: body.startDate,
      itinerary: body.itinerary,
      tips: Array.isArray(body.tips) ? body.tips.slice(0, 20) : []
    });
    res.writeHead(200, {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="quequ-itinerary.ics"'
    });
    res.end(ics);
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, urlPath);

  // 防止路径穿越
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403); return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/agent') {
    return handleAgent(req, res);
  }
  if (req.method === 'POST' && req.url === '/api/itinerary/ics') {
    return handleIcs(req, res);
  }
  if (req.method === 'GET') return serveStatic(req, res);
  sendJson(res, 405, { error: 'Method Not Allowed' });
});

server.listen(PORT, () => {
  console.log(`鹊渠（紫鹊界梯田智能体）已启动：http://localhost:${PORT}`);
  console.log(`大模型接口：${process.env.DEEPSEEK_API_KEY ? '已配置密钥' : '未配置密钥（本地兜底模式）'}`);
});
