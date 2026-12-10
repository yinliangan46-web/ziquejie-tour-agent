import legacy from './live_worker.js';
import { buildRunbook } from './runbook.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json; charset=UTF-8' }
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/runbook') {
      if (request.method === 'GET') return json({ ok: true, service: 'runbook', usage: 'POST { itinerary, photoPlan, travelMinutes, now }' });
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      let body;
      try { body = await request.json(); }
      catch (_) { return json({ error: 'invalid json' }, 400); }
      try {
        return json(buildRunbook(body));
      } catch (error) {
        return json({ ok: false, error: 'runbook failed', detail: String(error?.message || error).slice(0, 120) }, 500);
      }
    }
    return legacy.fetch(request, env, ctx);
  }
};
