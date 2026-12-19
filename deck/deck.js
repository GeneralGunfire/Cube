// Neon Deck: two decks -> EQ -> filter -> deck gain -> crossfader -> master -> analyser
const $ = s => document.querySelector(s);
let ctx, master, analyser;
const decks = {};
const DEMO = { A: { name: 'Neon Drive', bpm: 124, root: 45, seq: [0, 0, 7, 0, 5, 0, 3, 7] }, B: { name: 'Night Grid', bpm: 128, root: 43, seq: [0, 3, 0, 5, 0, 7, 10, 7] } };

function renderLoop(bpm, root, seq) {
  const sr = 44100, beat = 60 / bpm, beats = 16, len = Math.round(sr * beat * beats);
  const oc = new OfflineAudioContext(1, len, sr), mix = oc.createGain(); mix.gain.value = .8; mix.connect(oc.destination);
  const noise = oc.createBuffer(1, sr, sr), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const env = (t, pk, d) => { const g = oc.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(pk, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(mix); return g; };
  const osc = (type, f, t, d, g, f2) => { const o = oc.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6); o.connect(g); o.start(t); o.stop(t + d + .05); };
  const nz = (t, d, g, f) => { const s = oc.createBufferSource(); s.buffer = noise; const fl = oc.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = f; s.connect(fl); fl.connect(g); s.start(t); s.stop(t + d + .02); };
  const mt = m => 440 * Math.pow(2, (m - 69) / 12);
  for (let b = 0; b < beats; b++) {
    const t = b * beat;
    osc('sine', 150, t, .32, env(t, 1, .3), 42);                       // kick on every beat
    nz(t + beat / 2, .06, env(t + beat / 2, .22, .05), 7500);          // off-beat hat
    if (b % 2 === 1) { nz(t, .16, env(t, .3, .15), 1800); }            // snare/clap on 2 and 4
    for (let h = 0; h < 2; h++) {                                      // bass eighths
      const tt = t + h * beat / 2, n = root + seq[(b * 2 + h) % seq.length];
      const lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, tt); lp.frequency.exponentialRampToValueAtTime(200, tt + beat / 2);
      lp.connect(env(tt, .35, beat / 2 * .9)); osc('sawtooth', mt(n), tt, beat / 2, lp);
    }
    if (b % 4 === 0) [0, 3, 7].forEach(i => osc('triangle', mt(root + 24 + i), t, beat * 4, env(t, .05, beat * 3.5)));   // pad
  }
  return oc.startRendering();
}

function mkDeck(id) {
  const d = { id, buf: null, src: null, playing: false, rate: 1, bpm: DEMO[id].bpm, angle: 0, last: 0 };
  d.low = ctx.createBiquadFilter(); d.low.type = 'lowshelf'; d.low.frequency.value = 200;
  d.mid = ctx.createBiquadFilter(); d.mid.type = 'peaking'; d.mid.frequency.value = 1000; d.mid.Q.value = .8;
  d.high = ctx.createBiquadFilter(); d.high.type = 'highshelf'; d.high.frequency.value = 4000;
  d.filt = ctx.createBiquadFilter(); d.filt.type = 'lowpass'; d.filt.frequency.value = 20000;
  d.hp = ctx.createBiquadFilter(); d.hp.type = 'highpass'; d.hp.frequency.value = 10;
  d.vol = ctx.createGain(); d.xf = ctx.createGain();
  d.in = d.low; d.low.connect(d.mid); d.mid.connect(d.high); d.high.connect(d.hp); d.hp.connect(d.filt); d.filt.connect(d.vol); d.vol.connect(d.xf); d.xf.connect(master);
  d.vol.gain.value = .85; decks[id] = d; return d;
}
async function demo(id) { const D = DEMO[id], d = decks[id]; const was = d.playing; stop(d); d.buf = await renderLoop(D.bpm, D.root, D.seq); d.bpm = D.bpm; $('#name' + id).textContent = D.name; $('#bpm' + id).textContent = D.bpm + ' BPM'; if (was) play(d); }
function play(d) {
  if (!d.buf || d.playing) return; ctx.resume();
  d.src = ctx.createBufferSource(); d.src.buffer = d.buf; d.src.loop = true; d.src.playbackRate.value = d.rate; d.src.connect(d.in); d.src.start(0, d.off || 0); d.t0 = ctx.currentTime - (d.off || 0) / d.rate; d.playing = true; ui(d);
}
function stop(d) { if (d.src) { try { d.src.stop() } catch (e) { } d.src.disconnect(); } d.off = d.playing && d.buf ? ((ctx.currentTime - d.t0) * d.rate) % d.buf.duration : 0; d.playing = false; d.src = null; ui(d); }
function ui(d) { const b = $(`.play[data-d=${d.id}]`); b.classList.toggle('on', d.playing); b.textContent = d.playing ? 'Pause' : 'Play'; $('#deck' + d.id).classList.toggle('live', d.playing); }
function xfade() { const v = $('#xfade').value / 100; decks.A.xf.gain.setTargetAtTime(Math.cos(v * Math.PI / 2), ctx.currentTime, .015); decks.B.xf.gain.setTargetAtTime(Math.cos((1 - v) * Math.PI / 2), ctx.currentTime, .015); }

async function boot() {
  if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = .8; analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = .8;
  const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);
  mkDeck('A'); mkDeck('B'); xfade();
  $('#power').textContent = 'Audio on'; $('#power').classList.add('on');
  await Promise.all([demo('A'), demo('B')]);
}
$('#power').onclick = boot;
const ready = fn => async (...a) => { await boot(); return fn(...a); };

document.querySelectorAll('.play').forEach(b => b.onclick = ready(() => { const d = decks[b.dataset.d]; d.playing ? stop(d) : play(d); }));
document.querySelectorAll('.loop').forEach(b => b.onclick = ready(() => demo(b.dataset.d)));
document.querySelectorAll('.file input').forEach(inp => inp.onchange = ready(async () => {
  const f = inp.files[0]; if (!f) return; const d = decks[inp.dataset.d], was = d.playing; stop(d); d.off = 0;
  try { d.buf = await ctx.decodeAudioData(await f.arrayBuffer()); } catch { alert('Could not decode that file.'); return; }
  $('#name' + d.id).textContent = f.name.replace(/\.[^.]+$/, '').slice(0, 28); $('#bpm' + d.id).textContent = 'your track'; d.bpm = 0; if (was) play(d);
}));
document.querySelectorAll('input[data-k]').forEach(r => r.oninput = ready(() => {
  const d = decks[r.dataset.d], v = +r.value, t = ctx.currentTime;
  switch (r.dataset.k) {
    case 'low': d.low.gain.setTargetAtTime(v, t, .02); break;
    case 'mid': d.mid.gain.setTargetAtTime(v, t, .02); break;
    case 'high': d.high.gain.setTargetAtTime(v, t, .02); break;
    case 'vol': d.vol.gain.setTargetAtTime(v / 100, t, .02); break;
    case 'pitch': d.rate = 1 + v / 100; if (d.src) d.src.playbackRate.setTargetAtTime(d.rate, t, .02); if (d.bpm) $('#bpm' + d.id).textContent = (d.bpm * d.rate).toFixed(1) + ' BPM'; break;
    case 'filter': { // centre = off, left = low-pass sweep, right = high-pass sweep
      const x = v - 50; d.filt.frequency.setTargetAtTime(x < 0 ? 200 * Math.pow(100, (50 + x) / 50) : 20000, t, .03); d.hp.frequency.setTargetAtTime(x > 0 ? 10 * Math.pow(400, x / 50) : 10, t, .03); }
  }
}));
$('#master').oninput = ready(() => master.gain.setTargetAtTime($('#master').value / 100, ctx.currentTime, .02));
$('#xfade').oninput = ready(xfade);
$('#sync').onclick = ready(() => { const a = decks.A, b = decks.B; if (!a.bpm || !b.bpm) return; const r = a.bpm * a.rate / b.bpm; b.rate = r; const p = $('input[data-d=B][data-k=pitch]'); p.value = Math.max(-8, Math.min(8, (r - 1) * 100)); b.rate = 1 + p.value / 100; if (b.src) b.src.playbackRate.setTargetAtTime(b.rate, ctx.currentTime, .02); $('#bpmB').textContent = (b.bpm * b.rate).toFixed(1) + ' BPM'; });

// platters + visualiser
const cv = $('#viz'), g = cv.getContext('2d'); let bins;
function fit() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; } addEventListener('resize', fit); fit();
function frame(now) {
  for (const id of ['A', 'B']) { const d = decks[id]; const el = $('#plat' + id); if (!d) continue; const dt = Math.min(.05, (now - (d.last || now)) / 1000); d.last = now; if (d.playing) d.angle += dt * 200 * d.rate; el.style.transform = `rotate(${d.angle}deg)`; }
  const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
  if (analyser) { bins = bins || new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(bins); }
  const n = 48, bw = W / n; const grad = g.createLinearGradient(0, 0, W, 0); grad.addColorStop(0, '#ff3df2'); grad.addColorStop(1, '#35f2ff'); g.fillStyle = grad; g.shadowColor = '#ff3df2'; g.shadowBlur = 12;
  for (let i = 0; i < n; i++) { const v = bins ? bins[Math.floor(i * 0.9 * bins.length / n)] / 255 : (Math.sin(now / 600 + i / 4) * .5 + .5) * .08; const h = Math.max(3, v * H * .95); g.fillRect(i * bw + 2, H - h, bw - 4, h); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
