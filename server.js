// Vlastní AI postava na zavolání: malý server bez dalších balíčků. Spuštění: node server.js, pak otevřít http://localhost:3000
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DOMA = path.dirname(fileURLToPath(import.meta.url)), VEREJNE = path.join(DOMA, 'public');
if (fs.existsSync(path.join(DOMA, '.env'))) for (const r of fs.readFileSync(path.join(DOMA, '.env'), 'utf8').split(/\r?\n/)) { const m = r.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2'); }
const E = process.env, N = {
  port: +(E.PORT || 3000), limit: +(E.LIMIT_DENNE || 300), odpoved: E.MODEL_ODPOVED || 'gpt-6.3-astra', vyraz: E.MODEL_VYRAZ || 'gpt-6.1-terra', prepis: E.MODEL_PREPIS || 'gpt-transcribe',
  tts: E.MODEL_HLAS || 'gpt-4o-mini-tts', hlas: E.HLAS || 'sage', jak: E.JAK_MLUVIT || 'Mluv rodilou češtinou, svižně.' };
export const VYRAZY = { klid: 'smutek, nemoc, trápení', usmev: 'něco milého, hezkého nebo osobního', jizlivy: 'chlubení, podlézání, hloupá otázka', smich: 'vtip, trapas, legrační příhoda', prekvapeni: 'nečekaná novinka, něco neuvěřitelného', oboci: 'pochybnost, zvědavost, divná otázka', oci: 'otravné řeči, fráze, opakování', mraci: 'urážka, drzost, něco, co naštve' };

// ---------- volání modelů ----------
async function openai(cesta, telo, ms = 20000) {
  const f = telo instanceof FormData;
  const r = await fetch('https://api.openai.com/v1/' + cesta, { method: 'POST', headers: { Authorization: 'Bearer ' + E.OPENAI_API_KEY, ...(f ? {} : { 'Content-Type': 'application/json' }) }, body: f ? telo : JSON.stringify(telo), signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`OpenAI ${cesta}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r;
}
async function prepis(zvuk, typ = '') {
  const pripona = /mp4/.test(typ) ? 'mp4' : /ogg/.test(typ) ? 'ogg' : /wav/.test(typ) ? 'wav' : 'webm', f = new FormData();
  f.append('model', N.prepis); f.append('language', 'cs'); if (E.NAPOVEDA) f.append('prompt', E.NAPOVEDA); f.append('file', new Blob([Buffer.from(zvuk, 'base64')], { type: 'audio/' + pripona }), 'rec.' + pripona);
  return String((await (await openai('audio/transcriptions', f)).json()).text || '').trim().slice(0, 400);
}
const obsah = (text, obraz) => [{ type: 'input_text', text }, ...(obraz ? [{ type: 'input_image', image_url: 'data:image/jpeg;base64,' + obraz, detail: 'low' }] : [])];
async function vyberVyraz(vstup) {
  const o = await (await openai('responses', { model: N.vyraz, reasoning: { effort: 'none' }, store: false, max_output_tokens: 16, input: [{ role: 'user', content: obsah(vstup) }],
    instructions: 'Jsi mimika postavy ve videohovoru. Vyber JEDEN výraz, kterým zareaguje na to, co právě slyší.\n' + Object.entries(VYRAZY).map(([k, v]) => `${k}: ${v}`).join('\n') + '\nVrať jen název výrazu.' })).json();
  const v = o.output.flatMap((x) => x.content || []).map((x) => x.text || '').join('').toLowerCase().replace(/[^a-z]/g, ''); return VYRAZY[v] ? v : 'klid';
}
// Odpověď po větách: první se namluví, než model domyslí druhou. Proto odpovídá tak rychle.
async function* vety(instrukce, vstup, obraz) {
  const r = await openai('responses', { model: N.odpoved, service_tier: 'fast', reasoning: { effort: 'low' }, store: false, stream: true, max_output_tokens: 400, instructions: instrukce, input: [{ role: 'user', content: obsah(vstup, obraz) }] }, 30000);
  const dek = new TextDecoder(); let sse = '', b = '';
  for await (const kus of r.body) {
    sse += dek.decode(kus, { stream: true }); let k;
    while ((k = sse.indexOf('\n')) >= 0) {
      const radek = sse.slice(0, k); sse = sse.slice(k + 1); if (!radek.startsWith('data: {')) continue;
      const e = JSON.parse(radek.slice(6)); if (e.type === 'response.failed' || e.type === 'error') throw new Error('model neodpověděl'); if (e.type !== 'response.output_text.delta') continue;
      b += e.delta; const m = b.match(/^([\s\S]{2,}?[.!?…]+[“"]?)\s+(?=\S)/); if (m) { yield m[1].trim(); b = b.slice(m[0].length); }
    }
  }
  if (b.trim()) yield b.trim();
}
async function namluv(text) {
  if (E.ELEVENLABS_API_KEY && E.ELEVENLABS_HLAS) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(E.ELEVENLABS_HLAS)}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': E.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ text, model_id: 'eleven_flash_v2_5', language_code: 'cs' }), signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (r?.ok) return Buffer.from(await r.arrayBuffer()).toString('base64'); console.error('ElevenLabs nešel, mluví náhradní hlas:', r?.status || 'bez spojení');
  }
  return Buffer.from(await (await openai('audio/speech', { model: N.tts, voice: N.hlas, input: text, instructions: N.jak, response_format: 'mp3' })).arrayBuffer()).toString('base64');
}
// Pojistky patří do kódu, ne do zadání postavy: zákazy v zadání z ní dělají úřednici.
async function nevhodne(text, obraz) {
  const o = await (await openai('moderations', { model: 'omni-moderation-latest', input: [{ type: 'text', text: text || '-' }, ...(obraz ? [{ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + obraz } }] : [])] })).json(), k = o.results[0].categories;
  if (k['self-harm'] || k['self-harm/intent'] || k['self-harm/instructions']) return 'pomoc';
  return ['sexual', 'sexual/minors', 'hate/threatening', 'harassment/threatening', 'violence/graphic', 'illicit/violent'].some((x) => k[x]) ? 'ne' : null;
}
const VETY = { pomoc: 'Teď vážně. Zavolej prosím hned na linku sto šestnáct, sto dvacet tři. Je tam živý člověk, nonstop a zadarmo. Dětem pomůže sto šestnáct, sto jedenáct.', ne: 'Hele. Takhle se mnou mluvit nebudeš.' };

// ---------- jeden tah hovoru ----------
let den = '', pocet = 0;
async function hovor(d, ven) {
  const dnes = new Date().toLocaleDateString('sv-SE'); if (dnes !== den) { den = dnes; pocet = 0; }
  if (++pocet > N.limit) return ven({ chyba: `Dnešní strop ${N.limit} odpovědí je vyčerpaný. Změníte ho v souboru .env.` });
  const obraz = typeof d.obraz === 'string' && d.obraz.startsWith('/9j/') ? d.obraz : null, mlci = d.mlci === true;
  const text = mlci ? '' : String(d.text || '').trim().slice(0, 400) || (d.zvuk ? await prepis(d.zvuk, d.typ) : '');
  if (!mlci) { if (text.length < 2) return ven({ nic: 1 }); ven({ text }); }
  const postava = fs.readFileSync(path.join(DOMA, 'postava.md'), 'utf8');
  const hist = (Array.isArray(d.historie) ? d.historie : []).slice(-40).map((x) => `${x.ja ? 'Ty' : 'Host'}: ${String(x.t || '').slice(0, 300)}`).join('\n');
  const vstup = `Dosavadní rozhovor:\n${hist || '(začátek)'}\n\n${mlci ? 'Host mlčí a kouká, nejspíš neví, o čem s tebou mluvit. Rozjeď to sám za sebe, krátce, ať má na co odpovědět. Improvizuj, pokaždé jinak.' : `Host teď řekl: ${text}\nReaguj na to. Začni něčím hodně krátkým a pak teprve pokračuj.`}\n${obraz ? 'Snímek je z jeho kamery právě teď, opravdu ho vidíš.' : 'Kameru má vypnutou, nevidíš ho.'}`;
  const kontrola = nevhodne(text, obraz), vyraz = vyberVyraz(vstup).then((v) => ven({ vyraz: v })).catch(() => {});
  const it = vety(postava, vstup, obraz), prvni = it.next(); prvni.catch(() => {});
  const zle = await kontrola; if (zle) { await vyraz; return ven({ cast: VETY[zle], zvuk: await namluv(VETY[zle]) }); }
  let rada = Promise.resolve(), n = 0;
  for (let x = await prvni; !x.done && n < 5; x = await it.next(), n++) { const veta = x.value, zvuk = namluv(veta); zvuk.catch(() => {}); rada = rada.then(async () => ven({ cast: veta, zvuk: await zvuk })); rada.catch(() => {}); }
  await rada; await vyraz; ven({ hotovo: 1 });
}

// ---------- webový server ----------
const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mp4': 'video/mp4', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer(async (q, r) => {
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || '')) { r.writeHead(403); return r.end(); } // jen z tohoto počítače
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400); return r.end(); }
  if (u === '/api/klipy') { const K = {}; for (const f of fs.existsSync(path.join(VEREJNE, 'klipy')) ? fs.readdirSync(path.join(VEREJNE, 'klipy')) : []) { const m = f.match(/^([a-z]+)\.(mp4|webm)$/); if (m) K[m[1]] = '/klipy/' + f; } r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ klipy: K, klic: !!E.OPENAI_API_KEY })); }
  if (u === '/api/hovor' && q.method === 'POST') {
    if (q.headers.origin && new URL(q.headers.origin).host !== q.headers.host) { r.writeHead(403); return r.end(); } // jiné stránky ať na váš účet nevolají
    const kusy = []; let velikost = 0; for await (const k of q) { velikost += k.length; if (velikost > 6e6) { r.writeHead(413); return r.end(); } kusy.push(k); }
    r.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' }); const ven = (o) => r.write(JSON.stringify(o) + '\n');
    try { await hovor(JSON.parse(Buffer.concat(kusy)), ven); } catch (e) { console.error(String(e)); ven({ chyba: /401/.test(String(e)) ? 'OpenAI nepřijalo klíč. Zkontrolujte ho v souboru .env.' : /insufficient_quota/.test(String(e)) ? 'Na účtu OpenAI došel kredit.' : 'Něco se nepovedlo, podrobnosti jsou v okně, kde běží program.' }); }
    return r.end();
  }
  const soubor = path.join(VEREJNE, u === '/' ? 'index.html' : u); if (!soubor.startsWith(VEREJNE + path.sep) || !fs.existsSync(soubor) || !fs.statSync(soubor).isFile()) { r.writeHead(404); return r.end(); }
  const st = fs.statSync(soubor), hl = { 'Content-Type': TYPY[path.extname(soubor)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' }, m = (q.headers.range || '').match(/^bytes=(\d+)-(\d*)$/);
  if (m) { const a = +m[1], b = m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; if (a > b) { r.writeHead(416); return r.end(); } r.writeHead(206, { ...hl, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 }); return fs.createReadStream(soubor, { start: a, end: b }).pipe(r); }
  r.writeHead(200, { ...hl, 'Content-Length': st.size }); fs.createReadStream(soubor).pipe(r);
});
server.listen(N.port, '127.0.0.1', () => { console.log(`Postava čeká na http://localhost:${N.port}`); if (!E.OPENAI_API_KEY) console.log('Chybí klíč: zkopírujte .env.example jako .env a doplňte OPENAI_API_KEY.'); });
