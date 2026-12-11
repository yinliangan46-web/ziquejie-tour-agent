export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET') return new Response('quequ tts', { status: 200 });
    try {
      const body = await request.json();
      const text = String(body.text || '').slice(0, 600);
      if (!text) return new Response('no text', { status: 400 });
      const out = await env.AI.run('@cf/myshell-ai/melotts', { prompt: text, lang: 'zh' });
      if (out && out.audio) {
        const bin = Uint8Array.from(atob(out.audio), c => c.charCodeAt(0));
        return new Response(bin, { headers: { 'content-type': 'audio/mpeg' } });
      }
      return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e && e.message || e) }), { status: 500, headers: { 'content-type': 'application/json' } });
    }
  }
};
