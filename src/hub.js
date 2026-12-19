// Drifting neon glow background + card spotlight + soft page-leave transition
const cv = document.getElementById('bg'), cx = cv.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const blobs = [['#ff5d8f', .2, .25], ['#ffe14d', .8, .55], ['#35f2ff', .35, .85], ['#8d78ff', .85, .1]].map(([c, x, y], i) => ({ c, x, y, p: i * 1.7 }));
let W, H, t = 0;
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; }
addEventListener('resize', size); size();
function draw() {
  t += .004; cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#07070d'; cx.fillRect(0, 0, W, H);
  cx.globalCompositeOperation = 'lighter';
  for (const b of blobs) {
    const x = (b.x + Math.sin(t + b.p) * .12) * W, y = (b.y + Math.cos(t * .8 + b.p) * .1) * H, r = Math.max(W, H) * .42;
    const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, b.c + '38'); g.addColorStop(1, b.c + '00');
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  }
  if (!reduce) requestAnimationFrame(draw);
}
draw();
document.querySelectorAll('.card').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
  c.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || reduce) return; e.preventDefault(); document.body.classList.add('leaving'); setTimeout(() => (location.href = c.href), 260); });
});
addEventListener('pageshow', () => document.body.classList.remove('leaving'));
