// Cloudflare Worker: असली API keys यहाँ secret में रहती हैं, ऐप या GitHub में नहीं।
// पहले Gemini आज़माता है; न चले (और आवाज़ न हो) तो Grok पर जाता है।
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || (env.ALLOWED_ORIGIN && origin !== env.ALLOWED_ORIGIN)) return json({ error: 'forbidden' }, 403);

    let parts;
    try { parts = (await req.json()).parts; } catch { return json({ error: 'bad' }, 400); }
    if (!Array.isArray(parts) || JSON.stringify(parts).length > 3000000) return json({ error: 'bad' }, 400);
    const hasAudio = parts.some(p => p.inline_data && /^audio/.test(p.inline_data.mime_type));

    let gs = 0;
    // 1) Gemini
    if (env.GEMINI_KEY) {
      try {
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + (env.GEMINI_MODEL || 'gemini-3.5-flash-lite') + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
          body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } })
        });
        gs = r.status;
        if (r.ok) { const j = await r.json(); const t = (j.candidates[0].content.parts || []).map(p => p.text || '').join(''); if (t) return json({ text: t, by: 'gemini' }); }
      } catch (e) {}
    }
    // 2) Grok (xAI): सिर्फ़ टेक्स्ट+तस्वीर, आवाज़ नहीं
    if (env.GROK_KEY && env.GROK_MODEL && !hasAudio) {
      try {
        const content = parts.map(p => p.text
          ? { type: 'text', text: p.text }
          : { type: 'image_url', image_url: { url: 'data:' + p.inline_data.mime_type + ';base64,' + p.inline_data.data } });
        const r = await fetch('https://api.x.ai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + env.GROK_KEY },
          body: JSON.stringify({ model: env.GROK_MODEL, messages: [{ role: 'user', content }] })
        });
        if (r.ok) {
          const j = await r.json();
          const t = j.choices[0].message.content.replace(/```json|```/g, '').trim();
          return json({ text: t, by: 'grok' });
        }
      } catch (e) {}
    }
    return json({ error: 'unavailable g' + gs }, 502);
  }
};
