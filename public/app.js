'use strict';
const $ = (i) => document.getElementById(i), stav = (t) => { $('stav').textContent = t; };
let ac, proud, uzel, zije = false, prace = false, H = [], mlceni = 0, odKdy = 0, relace = 0, zdroj;

// ---------- obličej: klipy ze složky public/klipy, bez nich kreslená tvář ----------
const klipy = {}; let ted = 'klid', navrat;
const TVARE = { // levé obočí, pravé obočí, pusa
  klid: ['M134 78h18', 'M168 78h18', 'M146 122h28'], usmev: ['M134 76q9-4 18 0', 'M168 76q9-4 18 0', 'M142 118q18 16 36 0'], jizlivy: ['M134 78h18', 'M168 72q9-4 18 0', 'M144 122q20 6 32-6'], smich: ['M134 74q9-6 18 0', 'M168 74q9-6 18 0', 'M142 116q18 26 36 0z'],
  prekvapeni: ['M134 68q9-6 18 0', 'M168 68q9-6 18 0', 'M153 122a7 8 0 1 0 14 0a7 8 0 1 0-14 0'], oboci: ['M134 80h18', 'M168 66q9-6 18 0', 'M146 122h28'], oci: ['M134 74h18', 'M168 74h18', 'M146 124q14-6 28 0'], mraci: ['M134 74l18 8', 'M186 74l-18 8', 'M144 126q16-12 32 0'], mluvi: ['M134 77h18', 'M168 77h18', 'M148 118a12 7 0 1 0 24 0a12 7 0 1 0-24 0'] };
function nakresli(n) { const t = TVARE[n] || TVARE.klid; $('obl').setAttribute('d', t[0]); $('obp').setAttribute('d', t[1]); $('usta').setAttribute('d', t[2]); $('oci').setAttribute('transform', n === 'oci' ? 'translate(4 -7)' : ''); }
function ukaz(n) {
  clearTimeout(navrat); nakresli(n); const v = klipy[n] || klipy.klid; ted = n; if (!v) return;
  if (!v.classList.contains('videt')) { v.currentTime = 0; v.play().catch(() => {}); document.querySelectorAll('#okno .videt').forEach((x) => x.classList.remove('videt')); v.classList.add('videt'); }
}
function vyraz(n) { if (ted === 'mluvi') return; ukaz(n); const v = klipy[n]; navrat = setTimeout(() => { if (ted === n) ukaz('klid'); }, v && isFinite(v.duration) ? Math.max(1500, v.duration * 1000 - 400) : 2600); }
let pusa; function mluv(ano) { clearInterval(pusa); if (ano) { ukaz('mluvi'); if (!klipy.mluvi) { let i = 0; pusa = setInterval(() => nakresli(++i % 2 ? 'klid' : 'mluvi'), 130); } } else ukaz('klid'); }
async function pripravKlipy() {
  const o = await (await fetch('/api/klipy')).json(); if (!o.klic) stav('Chybí klíč OpenAI. Doplňte ho do souboru .env a program spusťte znovu.');
  for (const [n, src] of Object.entries(o.klipy)) { const v = document.createElement('video'); Object.assign(v, { src, muted: true, playsInline: true, preload: 'auto', className: 'klip', loop: n === 'klid' || n === 'mluvi' }); $('okno').prepend(v); klipy[n] = v; }
  ukaz('klid'); // jakmile existuje klid.mp4, kreslená tvář se schová
}

// ---------- odpověď: věty se přehrávají, jak chodí ----------
async function prehraj(b64, text, prvni) {
  const z = await ac.decodeAudioData(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer); if (!zije) return; if (prvni) { $('titulek').textContent = ''; mluv(true); stav(''); }
  $('titulek').textContent += (prvni ? '' : ' ') + text; await new Promise((ok) => { zdroj = ac.createBufferSource(); zdroj.buffer = z; zdroj.connect(ac.destination); zdroj.onended = ok; zdroj.start(); });
}
function snimek() { const v = $('ja'); if (v.hidden || !v.videoWidth) return; const c = document.createElement('canvas'), m = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * m; c.height = v.videoHeight * m; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.75).split(',')[1]; }
async function posli(co) {
  if (prace || !zije) return; prace = true; const id = relace; let rekl = co.text || '', odp = '', n = 0, rada = Promise.resolve(); if (!co.mlci) stav('…');
  try {
    const r = await fetch('/api/hovor', { method: 'POST', body: JSON.stringify({ ...co, obraz: snimek(), historie: H.slice(-40) }) }), c = r.body.getReader(), dek = new TextDecoder(); let z = '';
    for (;;) { const { done, value } = await c.read(); z += dek.decode(value || new Uint8Array(), { stream: !done }); let k;
      while ((k = z.indexOf('\n')) >= 0) { const o = JSON.parse(z.slice(0, k)); z = z.slice(k + 1); if (id !== relace) return; if (o.text) { rekl = o.text; $('ty').textContent = 'Ty: ' + rekl; } if (o.vyraz) vyraz(o.vyraz); if (o.chyba) stav(o.chyba); if (o.cast) { odp += (odp ? ' ' : '') + o.cast; const p = !n++; rada = rada.then(() => prehraj(o.zvuk, o.cast, p)); } }
      if (done) break; }
    await rada; if (odp) H.push({ t: co.mlci ? '(mlčí)' : rekl }, { ja: 1, t: odp }); mlceni = co.mlci ? mlceni + 1 : 0;
  } catch (e) { console.error(e); stav('Spojení vypadlo, zkuste to znovu.'); }
  if (id !== relace) return; if (n) { mluv(false); stav(ceka()); } prace = false; odKdy = performance.now();
}
const ceka = () => (uzel ? 'Mluv, poslouchá.' : 'Mikrofon nejde, můžeš psát.');

// ---------- mikrofon: pozná, kdy mluvíte, podle ticha v místnosti ----------
let mr, kusy, mluviOd = 0, tichoOd = 0, mluvilo = 0, sum = 0.003, nahrOd = 0;
function nahravej(t) { const typ = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((x) => MediaRecorder.isTypeSupported(x)); kusy = []; mluviOd = tichoOd = mluvilo = 0; nahrOd = t; const k = kusy; mr = new MediaRecorder(new MediaStream(proud.getAudioTracks()), typ ? { mimeType: typ } : {}); mr.ondataavailable = (e) => { if (e.data.size) k.push(e.data); };
  mr.onstop = async () => { const b = new Uint8Array(await new Blob(k).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); posli({ zvuk: btoa(s), typ: typ || 'webm' }); }; mr.start(400); }
function zahod() { if (mr) { mr.onstop = null; try { mr.stop(); } catch {} mr = null; } mluviOd = 0; }
setInterval(() => {
  const t = performance.now(); if (!zije) return; if (prace) return zahod();
  if (!mluviOd && mlceni < 3 && !$('x').value && !document.hidden && t - odKdy > (mlceni ? 8000 : 3000)) return posli({ mlci: true }); // host mlčí, postava se ozve sama
  if (!uzel) return; const b = new Float32Array(uzel.fftSize); uzel.getFloatTimeDomainData(b); const h = Math.sqrt(b.reduce((a, x) => a + x * x, 0) / b.length), prah = Math.max(0.0035, sum * 2.4);
  if (!mr) return nahravej(t);
  if (h > (mluviOd ? prah * 0.6 : prah)) { if (!mluviOd) { mluviOd = t; stav('Slyší tě…'); } mluvilo += 50; tichoOd = 0; } else { sum += (h - sum) * (h < sum ? 0.2 : 0.02); if (mluviOd && !tichoOd) tichoOd = t; }
  if (mluviOd && ((tichoOd && t - tichoOd > 650) || t - mluviOd > 14000)) { if (mluvilo > 200) { const m = mr; mr = null; mluviOd = 0; m.stop(); } else { zahod(); stav(ceka()); } } else if (!mluviOd && t - nahrOd > 4000) zahod();
}, 50);

// ---------- hovor ----------
$('volej').onclick = async () => {
  ac ||= new AudioContext(); await ac.resume(); const g = (c) => navigator.mediaDevices?.getUserMedia(c).catch(() => null);
  proud = (await g({ audio: { noiseSuppression: false, autoGainControl: true }, video: { width: { ideal: 1280 }, facingMode: 'user' } })) || (await g({ audio: true })) || null;
  if (proud?.getVideoTracks().length) { $('ja').srcObject = new MediaStream(proud.getVideoTracks()); $('ja').hidden = false; } $('kam').hidden = !proud?.getVideoTracks().length;
  if (proud?.getAudioTracks().length) { uzel = ac.createAnalyser(); uzel.fftSize = 2048; ac.createMediaStreamSource(proud).connect(uzel); }
  relace++; H = []; mlceni = 0; prace = false; zije = true; odKdy = performance.now() - 1500; $('uvod').hidden = true; $('rada').hidden = false; $('titulek').textContent = $('ty').textContent = ''; stav(ceka());
};
$('zaves').onclick = () => { zije = false; relace++; zahod(); try { zdroj?.stop(); } catch {} proud?.getTracks().forEach((t) => t.stop()); proud = uzel = null; $('ja').hidden = true; $('rada').hidden = true; $('uvod').hidden = false; prace = false; mluv(false); stav('Hovor skončil.'); };
$('kam').onclick = () => { const v = $('ja'); v.hidden = !v.hidden; proud?.getVideoTracks().forEach((t) => { t.enabled = !v.hidden; }); $('kam').textContent = v.hidden ? 'Zapnout kameru' : 'Vypnout kameru'; };
$('f').onsubmit = (e) => { e.preventDefault(); const t = $('x').value.trim(); if (!t || prace) return; $('x').value = ''; $('ty').textContent = 'Ty: ' + t; posli({ text: t }); };
pripravKlipy().catch(() => stav('Program neběží. Spusťte ho příkazem node server.js.'));
