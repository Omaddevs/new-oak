// POST /api/chat — sayt chat-boti. Javob NDJSON oqimi: har qatorda bitta hodisa ({type:'text'|'status'|'done'|'error'}).
import { Anthropic, chatConfigured, chatReply } from '@/lib/chat';
import { offlineReply } from '@/lib/chat-offline';
import { assertSameOrigin, clientKey, durableLimited, fail, readJson, route, str } from '@/lib/http';

export const dynamic = 'force-dynamic';

const PER_IP = 30; // 10 daqiqada bitta IP'dan
const WINDOW = 10 * 60 * 1000;
const DAILY = Number(process.env.CHAT_DAILY_LIMIT) || 3000; // butun sayt bo'yicha kunlik chegara (xarajat nazorati)
const MAX_TURNS = 20;
const LANGS = { uz: 'o‘zbek (lotin)', uzc: 'o‘zbek (kirill)', ru: 'rus', en: 'ingliz' };

/** Brauzerdan kelgan tarix: faqat matn, cheklangan uzunlikda, user bilan boshlanib user bilan tugaydi */
function parseHistory(raw) {
  if (!Array.isArray(raw)) return null;
  const turns = raw.slice(-MAX_TURNS).map((m) => ({
    role: m?.role === 'assistant' ? 'assistant' : 'user',
    content: str(m?.content, m?.role === 'assistant' ? 6000 : 2000),
  })).filter((m) => m.content);
  while (turns.length && turns[0].role !== 'user') turns.shift();
  // Ketma-ket bir xil rol birlashtiriladi
  const merged = [];
  for (const m of turns) {
    const last = merged.at(-1);
    if (last?.role === m.role) last.content = `${last.content}\n\n${m.content}`;
    else merged.push({ ...m });
  }
  return merged.length && merged.at(-1).role === 'user' ? merged : null;
}

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const body = await readJson(req, 96 * 1024);
  const history = parseHistory(body.messages);
  if (!history) fail(400, 'Xabar böş');
  if (durableLimited(`chat:${clientKey(req)}`, PER_IP, WINDOW)) fail(429, 'rate');
  if (durableLimited(`chat-day:${new Date().toISOString().slice(0, 10)}`, DAILY, 26 * 3600e3)) fail(429, 'daily');

  const encoder = new TextEncoder();
  const abort = new AbortController();
  req.signal?.addEventListener('abort', () => abort.abort());

  const stream = new ReadableStream({
    async start(controller) {
      let sentText = false;
      const send = (obj) => {
        if (obj.type === 'text') sentText = true;
        controller.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
      };
      // AI kaliti yo'q yoki AI javob bermadi: saytdan qidiruv asosidagi javob
      const offline = async () => {
        for await (const ev of offlineReply(history, { signal: abort.signal, lang: body.lang })) send(ev);
      };
      try {
        if (!chatConfigured()) await offline();
        else {
          let failed = null;
          for await (const ev of chatReply(history, { signal: abort.signal, lang: LANGS[body.lang] })) {
            if (ev.type === 'error' && !sentText && ev.code !== 'refusal') { failed = ev; break; }
            send(ev);
          }
          if (failed) await offline();
        }
      } catch (err) {
        if (!sentText && !abort.signal.aborted && err instanceof Anthropic.APIError) {
          console.error('[chat] AI ishlamadi, qidiruv rejimi:', err.status, err.message);
          try { await offline(); } catch (e) { console.error('[chat] offline', e); send({ type: 'error', code: 'failed' }); }
          try { controller.close(); } catch { /* */ }
          return;
        }
        if (abort.signal.aborted) { /* foydalanuvchi to'xtatdi */ } else if (err instanceof Anthropic.RateLimitError) send({ type: 'error', code: 'busy' });
        else if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
          console.error('[chat] API kaliti', err.status, err.message);
          send({ type: 'error', code: 'unavailable' });
        } else if (err instanceof Anthropic.APIError) {
          console.error('[chat] API', err.status, err.message);
          send({ type: 'error', code: 'busy' });
        } else {
          console.error('[chat]', err);
          send({ type: 'error', code: 'failed' });
        }
      }
      try { controller.close(); } catch { /* allaqachon yopilgan */ }
    },
    cancel() { abort.abort(); },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no', // nginx javobni bo'laklab uzatsin
    },
  });
});

/** Vidjet ochilganda: bot ishlayaptimi */
export const GET = route(async () => ({ ok: true, ai: chatConfigured(), mode: chatConfigured() ? 'ai' : 'search' }));
