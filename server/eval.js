/**
 * 离线评测：不配置 DEEPSEEK_API_KEY 也能跑，验证兜底与校验链路。
 * 运行：npm run eval
 */
const { runAgent } = require('./agent');
const { validateItinerary } = require('./validate');
const db = require('./data');

const CASES = [
  { name: '澄清追问', input: '帮我规划一下', expectMode: 'clarify' },
  { name: '闲聊直答', input: '你好', expectMode: 'chat' },
  { name: '2 天日出线', input: '2天1晚从长沙自驾，想看日出云海，住推窗见梯田的民宿' },
  { name: '3 天带老人', input: '3天带老人慢慢玩，不吃辣' },
  { name: '1 天精简', input: '1天从新化县城出发怎么玩' },
  { name: '周末两日', input: '周末从娄底出发，2天，想看日落和梯田曲线' }
];

async function main() {
  let failed = 0;
  console.log('鹊渠 · 离线评测\n');
  for (const c of CASES) {
    const r = await runAgent(c.input, { skipWeather: true, sessionId: `eval-${c.name}` });
    const problems = [];

    if (r.mode === 'error') problems.push('返回 error');
    if (c.expectMode && r.mode !== c.expectMode) {
      problems.push(`模式应为 ${c.expectMode}，实际 ${r.mode}`);
    }
    if (r.mode === 'clarify' && !r.question) problems.push('澄清缺少问题');
    if (r.mode === 'chat' && !r.reply) problems.push('闲聊缺少回复');

    if (r.itinerary && r.itinerary.length) {
      const v = r.validation || validateItinerary(r, c.input, db.attractions);
      if (!v.ok) {
        problems.push(`校验未通过：${v.issues.filter((i) => i.level === 'error').map((i) => i.msg).join('；')}`);
      }
      if (!r.meta || !r.meta.traceId) problems.push('缺少 traceId');
    }

    if (problems.length) {
      failed++;
      console.log(`FAIL  ${c.name} -> ${problems.join(' | ')}`);
    } else {
      console.log(`PASS  ${c.name}  [${r.mode}] ${r.title || ''}`);
    }
  }

  console.log(`\n结果：${CASES.length - failed}/${CASES.length} 通过`);
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error('评测异常：', err);
  process.exit(1);
});
