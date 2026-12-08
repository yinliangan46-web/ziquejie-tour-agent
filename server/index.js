/**
 * 本地服务：静态托管前端 + /api/agent 智能体接口
 * 零第三方依赖，Node 18+ 即可运行：node server/index.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { runAgent } = require('./agent');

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
// 直接托管线上版前端，保证本地 npm start 与部署版一致
const PUBLIC_DIR = path.join(__dirname, '..', 'worker', 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function handleAgent(req, res) {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 1e6) req.destroy();
  });
  req.on('end', async () => {
    try {
      const { message } = JSON.parse(body || '{}');
      if (!message || !message.trim()) {
        return sendJson(res, 400, { error: 'message 不能为空' });
      }
      const result = await runAgent(message.trim());
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, 500, { error: err.message });
    }
  });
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
  if (req.method === 'GET') return serveStatic(req, res);
  sendJson(res, 405, { error: 'Method Not Allowed' });
});

server.listen(PORT, () => {
  console.log(`鹊渠（紫鹊界梯田智能体）已启动：http://localhost:${PORT}`);
  console.log(`大模型接口：${process.env.DEEPSEEK_API_KEY ? '已配置密钥' : '未配置密钥（本地兜底模式）'}`);
});
