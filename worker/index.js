const corsHeaders = (origin, env) => {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
  const safeOrigin = allowed.includes(origin) ? origin : (allowed[0] || 'null');
  return {
    'Access-Control-Allow-Origin': safeOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
};
const response = (status, body, origin, env) => new Response(body, {
  status,
  headers: { ...corsHeaders(origin, env), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowedOrigins = (env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    if (allowedOrigins.length && !allowedOrigins.includes(origin)) return response(403, '{"ok":false}', origin, env);
    if (url.pathname !== '/zgloszenie' || request.method !== 'POST') return response(404, '{"ok":false}', origin, env);
    if (!env.DISCORD_WEBHOOK_URL) return response(200, '{"ok":true}', origin, env);
    try {
      const input = await request.json();
      const company = String(input.company || 'Nie podano').slice(0, 80).replace(/[<>@]/g, '');
      const score = Math.max(0, Math.min(33, Number(input.score) || 0));
      const max = Math.max(1, Math.min(33, Number(input.max) || 33));
      const percent = Math.max(0, Math.min(100, Number(input.percent) || Math.round(score / max * 100)));
      const wave = String(input.fala || 'brak').slice(0, 40).replace(/[<>@]/g, '');
      const d = new Date(input.at || Date.now());
      const date = Number.isNaN(d.getTime()) ? new Date() : d;
      const when = new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
      const content = `Nowe zgłoszenie: ${company} — ${score}/${max} (${percent}%) — fala ${wave} — ${when}`;
      // Deliberately forward only summary fields. Never proxy arbitrary request input or contact data.
      try {
        await fetch(env.DISCORD_WEBHOOK_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }), signal: AbortSignal.timeout(4500)
        });
      } catch (_) { /* a notification outage must not block the saved form */ }
      return response(200, '{"ok":true}', origin, env);
    } catch (_) {
      // Keep the webhook a non-blocking notification; client submission is stored separately.
      return response(200, '{"ok":true}', origin, env);
    }
  }
};
