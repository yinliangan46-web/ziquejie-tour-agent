# 鹊渠 · 紫鹊界梯田 AI 自主行程智能体（L3）

**鹊渠**：取名自紫鹊界的灵鹊与千年自流灌溉的水圳——鹊为向导，渠串联脉络，喻智能体把景点、交通、餐饮、住宿顺势串成一条完整行程。

面向湖南娄底新化**紫鹊界梯田**景区的智慧旅游网络终端设计作品。作品形态为 **Web 端 AI 自主智能体**：用户用自然语言提出出行需求（天数、出发地、偏好、同行人等），鹊渠自主拆解任务、调用本地知识库工具、多步收集信息后，交付一份完整的结构化行程单、费用构成表与出行贴士。

## 一、L3 自主智能体判定对照

课程将文旅 AI 应用分为三类，本作品对应 **L3 自主智能体**：

| 层级 | 能力特征 | 本作品对应实现 |
| --- | --- | --- |
| L1 单点 AI 功能 | 识别 / 生成 / 预测，不算智能体 | —— |
| L2 对话式助手 | 问答 / 推荐 / 讲解，只会问答 | —— |
| **L3 自主智能体** | **规划 · 调工具 · 多步交付** | 自主拆解子任务 → function calling 调用 6 类工具 → 多轮迭代后交付完整行程 |

判定口诀对应：能自己拆任务、能调工具、能做完一整件事，三件都能 = L3。

## 二、快速开始

环境要求：Node.js ≥ 18（零第三方依赖，内置 fetch 即可运行）。

```bash
# 1. 克隆后进入目录
cd ziquejie-agent

# 2. 配置密钥（复制模板并填入 DeepSeek 密钥）
cp .env.example .env
# 编辑 .env，填入 DEEPSEEK_API_KEY

# 3. 启动
npm start
# 浏览器打开 http://localhost:3000
```

> 未配置 `DEEPSEEK_API_KEY` 时，系统自动切换**本地规则兜底模式**，仍可完整演示行程编排；配置密钥后进入 DeepSeek 在线 L3 模式。

## 三、目录结构

```
ziquejie-agent/
├── server/
│   ├── index.js      # HTTP 服务：静态托管 + /api/agent 接口
│   ├── agent.js      # L3 循环：规划 → 工具调用 → 多步交付；规则兜底
│   ├── llm.js        # DeepSeek（OpenAI 兼容）调用封装
│   ├── tools.js      # 工具定义与执行处理器
│   └── data.js       # 紫鹊界本地知识库（景点/美食/住宿/交通/票务/贴士）
├── public/
│   ├── index.html   # 页面结构
│   ├── app.js        # 对话、过程面板、行程交付渲染
│   └── style.css     # 梯田绿 + 金稻主题样式
├── worker/           # Cloudflare Worker 托管形态（后端 + 静态前端一体）
│   ├── wrangler.toml
│   ├── src/worker.js # Worker 入口：/api/agent 智能体循环 + 静态兜底
│   └── public/index.html
├── .env.example      # 环境变量模板（密钥不入库）
├── DESIGN.md         # 设计说明书（课程作业提交件）
└── package.json
```

## 四、接口

### `POST /api/agent`

请求体：

```json
{ "message": "从长沙自驾，2 天 1 晚，想看日出云海，住推窗见梯田的民宿" }
```

返回：

```json
{
  "mode": "llm | fallback",
  "plan": [{ "round": 1, "thought": "任务拆解与思考" }],
  "steps": [{ "tool": "search_attractions", "args": {}, "summary": "命中 N 个景点" }],
  "title": "行程标题",
  "summary": "行程总览",
  "itinerary": [{ "day": "Day 1", "morning": "", "noon": "", "afternoon": "", "evening": "", "lodging": "", "food": "" }],
  "budget": [{ "item": "", "note": "", "estimate": "" }],
  "tips": [""]
}
```

## 五、工具清单（本地知识库）

| 工具 | 作用 |
| --- | --- |
| `search_attractions` | 检索观景台 / 古村 / 古道，支持关键词与标签筛选 |
| `list_foods` | 本地特色美食与农家菜 |
| `list_lodgings` | 景区民宿 / 山庄 / 县城酒店 |
| `get_transport` | 自驾、高铁拼车、普速大巴等到达方案 |
| `get_ticket_info` | 门票优惠政策与凭证类别 |
| `get_season_tips` | 最佳观赏期、云海规律与出行贴士 |

## 六、数据来源与说明

景点、美食、住宿、交通信息整理自湖南省文化和旅游厅、娄底市文旅广体局公开攻略及实地游记（2026 年）；票价、班次等易变信息以景区当日官方公示为准，系统不写死门票金额。

## 七、部署

### 方式 A：Node 服务（完整工程）

- 可直接部署到任意支持 Node 18+ 的平台（Vercel / Render / 云主机等），启动命令 `node server/index.js`，端口读取 `PORT` 环境变量。
- 密钥通过环境变量注入，不要把 `.env` 提交到仓库。

### 方式 B：Cloudflare Worker（当前线上形态）

`worker/` 目录为托管在 Cloudflare Workers 的部署形态：Worker 运行 L3 智能体循环，前端静态资源由 `[assets]` 兜底；DeepSeek 密钥作为 Worker Secret 注入，不进入前端与仓库，访问者打开即可用、无需自行填密钥。

```bash
cd worker
# 1. 部署脚本与静态资源
wrangler deploy
# 2. 注入密钥（值不会写入代码或仓库）
wrangler secret put DEEPSEEK_API_KEY
```

线上地址形如 `https://<worker-name>.<account>.workers.dev`。无密钥或模型接口异常时，Worker 自动回退到本地规则兜底，保证作品可演示。
