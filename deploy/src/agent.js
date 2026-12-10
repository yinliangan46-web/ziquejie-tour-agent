import legacy from './live_worker.js';
import { buildPhotoPlan } from './photo.js';
import { buildRevisionBody, diffItineraries, isRevisionRequest, preserveUnmentionedDays } from './revision.js';

function jsonResponse(data, source) {
  const headers = new Headers(source?.headers || {});
  headers.set('Content-Type', 'application/json; charset=UTF-8');
  return new Response(JSON.stringify(data), { status: source?.status || 200, headers });
}

async function fullSpots(request, env) {
  if (!env?.ASSETS?.fetch) return [];
  try {
    const url = new URL('/api/spots', request.url);
    const response = await env.ASSETS.fetch(new Request(url.toString()));
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.spots) ? data.spots : [];
  } catch (_) { return []; }
}

function selectPhotoPois(resultPois, available, message) {
  const selected = [];
  const seen = new Set();
  const add = spot => {
    if (!spot || typeof spot.lng !== 'number' || typeof spot.lat !== 'number') return;
    const key = spot.id || spot.name;
    if (seen.has(key) || selected.length >= 7) return;
    seen.add(key); selected.push(spot);
  };
  (resultPois || []).forEach(add);
  const wantsLight = /日出|日落|云海|摄影|拍照|出片|追光|观景/.test(message || '');
  if (wantsLight && selected.length < 5) {
    const relevant = available.filter(spot => {
      const text = [spot.name, spot.bestTime, (spot.tags || []).join(' ')].join(' ');
      return /日出|日落|清晨|傍晚|云海|夕阳/.test(text);
    });
    relevant.forEach(add);
  }
  return selected;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/agent' || request.method !== 'POST') {
      return legacy.fetch(request, env, ctx);
    }

    let body;
    try { body = await request.clone().json(); }
    catch (_) { return legacy.fetch(request, env, ctx); }

    const originalMessage = String(body?.message || '');
    const previous = Array.isArray(body?.previousItinerary) ? body.previousItinerary : null;
    const revisionRequested = !!(previous && isRevisionRequest(originalMessage));
    const upstreamBody = revisionRequested ? buildRevisionBody(body) : body;
    const upstreamRequest = revisionRequested
      ? new Request(request, { body: JSON.stringify(upstreamBody) })
      : request;

    const response = await legacy.fetch(upstreamRequest, env, ctx);
    if (!response.ok) return response;
    const result = await response.clone().json().catch(() => null);
    if (!result || !Array.isArray(result.itinerary) || !result.itinerary.length) return response;

    if (revisionRequested) {
      result.itinerary = preserveUnmentionedDays(previous, result.itinerary, originalMessage).itinerary;
    }
    const revision = revisionRequested ? diffItineraries(previous, result.itinerary, originalMessage) : null;
    let photoPlan = null;
    try {
      const available = revisionRequested && Array.isArray(body.previousPois) && body.previousPois.length
        ? body.previousPois
        : await fullSpots(request, env);
      const pois = selectPhotoPois(result.pois, available, originalMessage);
      photoPlan = await buildPhotoPlan(pois);
    } catch (_) {
      photoPlan = { ok: false, error: '追光引擎暂不可用，已保留原行程' };
    }

    return jsonResponse({
      ...result,
      ...(photoPlan ? { photoPlan } : {}),
      ...(revision ? { revision } : {}),
      meta: {
        ...(result.meta || {}),
        lightEngine: photoPlan?.ok ? 'light-1.0' : 'unavailable',
        revision: revisionRequested
      }
    }, response);
  }
};
