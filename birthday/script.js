// ====== UBAH BAGIAN INI ======
const CONFIG = {
  nama: "Acaa",
  subjudul: "Selamat Ulang Tahun Yang ke-20 sayangg",
  foto: [
    "images/foto1.jpg.jpeg",
    "images/foto2.jpg.jpeg",
    "images/foto3.jpg.jpeg",
    "images/foto4.jpg.jpeg"
  ],
  pesan: [
    {
      foto: "images/foto5.jpg.jpeg",
      teks: "Selamat ulang tahun yah my snickka girl There may be some people who try to hurt you...But they don't know how great you really are. Try to remember how important you are to someone else. How important you are to me.."
    },
    {
      foto: "images/foto6.jpg.jpeg",
      teks: "May your days be filled with endless joy, your heart overflow with laughter, and your world shine with love. Wherever life leads you, may the stars always guide your path and gently protect your soul. Wishing you the happiest birthday."
    },
    {
      foto: "images/foto7.jpg.jpeg",
      teks: "Thanks for being the person I can have deep conversations with but also laugh about the mostrandom and dumb stuff."
    }
  ],
  judulPesan: [
    "お誕生日おめでとう",
    "My wish for you",
    "Our fav pic here"
  ],
  musik: "music/lagu.mp3",
  volume: 0.9,        // 0 sampai 1
  mulaiDetik: 0,      // mulai dari detik ke berapa
  autoPlay: true,     // false = slider pesan hanya manual
  jedaPesan: 12000,   // sebelumnya 6500 (jadi 12 detik per pesan)
    jedaPesan: 7000,     // durasi minimal tiap pesan (ms)
  msPerKata: 450,      // tambahan waktu per kata (ms), naikkan kalau masih terlalu cepat
  penutup: "Happy 20th Birthday. you deserve all the good things in life"
};
// =============================

const $ = id => document.getElementById(id);
const scenes = [...document.querySelectorAll('.scene')];
const rand = (a, b) => a + Math.random() * (b - a);
let cur = 0;

// ----- Isi konten -----
$('nama').textContent = CONFIG.nama;
$('sub').textContent = CONFIG.subjudul;
$('penutup').textContent = CONFIG.penutup;
$('grid').innerHTML = CONFIG.foto
  .map((s, i) => `<div class="card3d" style="--i:${i}"><img src="${s}" alt=""></div>`)
  .join('');

// ----- Canvas -----
const bgCanvas = $('bg'), fwCanvas = $('fw');
const bx = bgCanvas.getContext('2d'), fx = fwCanvas.getContext('2d');
let W, H;
function resize() {
  W = bgCanvas.width = fwCanvas.width = innerWidth;
  H = bgCanvas.height = fwCanvas.height = innerHeight;
}
addEventListener('resize', resize);
resize();

// ----- Latar bokeh pink -----
const dots = Array.from({ length: 60 }, () => ({
  x: Math.random() * W, y: Math.random() * H, r: Math.random() * 22 + 4,
  vx: (Math.random() - .5) * .3, vy: -Math.random() * .4 - .1, a: Math.random() * .25 + .05
}));
function drawBg() {
  bx.clearRect(0, 0, W, H);
  for (const d of dots) {
    d.x += d.vx; d.y += d.vy;
    if (d.y < -30) { d.y = H + 30; d.x = Math.random() * W; }
    const g = bx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
    g.addColorStop(0, `rgba(255,150,205,${d.a})`);
    g.addColorStop(1, 'rgba(255,150,205,0)');
    bx.fillStyle = g; bx.beginPath(); bx.arc(d.x, d.y, d.r, 0, 7); bx.fill();
  }
  requestAnimationFrame(drawBg);
}
drawBg();

// ----- Efek miring 3D (mengikuti kursor / sentuhan) -----
function tilt(el, max = 14, persp = 900, scale = 1.04) {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    el.style.transition = 'transform .08s';
    el.style.transform = `perspective(${persp}px) rotateX(${-y * max}deg) rotateY(${x * max}deg) scale(${scale})`;
  });
  el.addEventListener('pointerleave', () => {
    el.style.transition = 'transform .5s';
    el.style.transform = '';
  });
}
document.querySelectorAll('.card3d img').forEach(el => tilt(el, 18));
const slideEl = document.querySelector('.slide');
tilt(slideEl, 10, 1200, 1.02);

// ----- Slider pesan: transisi + judul animasi + idle + autoplay -----
let k = 0, busy = false, autoTimer = null;

function setTitle(text, base = .15) {
  $('msgTitle').innerHTML = [...text].map((c, i) =>
    `<span class="ch${c === ' ' ? ' sp' : ''}" style="--d:${(base + i * .035).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</span>`
  ).join('');
}

function fillSlide(base = .15) {
  $('sImg').src = CONFIG.pesan[k].foto;
  const words = CONFIG.pesan[k].teks.split(' ')
    .map((w, i) => `<span class="w" style="--d:${Math.min(.25 + i * .06, 2.4).toFixed(2)}s">${w}</span>`)
    .join(' ');
  $('sText').innerHTML = `<span>${words}</span>`;
  $('pips').innerHTML = CONFIG.pesan.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('');
  setTitle(CONFIG.judulPesan[k] || CONFIG.judulPesan[0], base);
  $('msgBar').style.width = ((k + 1) / CONFIG.pesan.length * 100) + '%';
}

function showSlide(n, dir = 1) {
  if (busy) return;
  busy = true;
  k = (n + CONFIG.pesan.length) % CONFIG.pesan.length;
  const P = 'perspective(1200px) ';

  // judul keluar: memudar, blur, huruf merenggang
  const tOut = $('msgTitle').animate(
    [{ opacity: 1, filter: 'blur(0px)', letterSpacing: '.4em' },
     { opacity: 0, filter: 'blur(6px)', letterSpacing: '.9em' }],
    { duration: 380, easing: 'ease-in', fill: 'forwards' }
  );

  // panel keluar
  const out = slideEl.animate(
    [{ transform: P + 'rotateY(0deg) scale(1)', opacity: 1 },
     { transform: P + `rotateY(${-80 * dir}deg) scale(.9)`, opacity: 0 }],
    { duration: 380, easing: 'ease-in', fill: 'forwards' }
  );
  out.onfinish = () => {
    fillSlide();
    tOut.cancel();
    const inn = slideEl.animate(
      [{ transform: P + `rotateY(${80 * dir}deg) scale(.9)`, opacity: 0 },
       { transform: P + 'rotateY(0deg) scale(1)', opacity: 1 }],
      { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }
    );
    out.cancel();
    inn.onfinish = () => { busy = false; };
  };
  floatHearts(4);
}

function waktuBaca(i) {
  const kata = CONFIG.pesan[i].teks.split(' ').length;
  return Math.max(CONFIG.jedaPesan, kata * CONFIG.msPerKata + 2500);
}
function stopAuto() { clearTimeout(autoTimer); autoTimer = null; }
function startAuto() {
  stopAuto();
  if (!CONFIG.autoPlay) return;
  const jadwal = () => {
    autoTimer = setTimeout(() => {
      if (k >= CONFIG.pesan.length - 1) { stopAuto(); return; } // berhenti di pesan terakhir
      showSlide(k + 1, 1);
      jadwal();
    }, waktuBaca(k));
  };
  jadwal();
}

$('prev').onclick = () => { stopAuto(); showSlide(k - 1, -1); };
$('next').onclick = () => { stopAuto(); showSlide(k + 1, 1); };
fillSlide();

// ----- Kembang api pink -----
let sparks = [], rockets = [], looping = false, flash = 0, taps = 0;
const HUES = [300, 320, 330, 340, 350];
const pinkColor = (l = 65) => `hsl(${HUES[Math.floor(Math.random() * HUES.length)]},100%,${l}%)`;

function spark(x, y, vx, vy, c, o = {}) {
  sparks.push({
    x, y, vx, vy, c, life: 1,
    decay: o.decay || rand(.008, .016), size: o.size || rand(1.5, 3.2),
    g: o.g ?? .04, drag: o.drag || .98,
    trail: o.trail || false, twinkle: o.twinkle || false
  });
}
function explodeRing(x, y, c) {
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    spark(x, y, Math.cos(a) * 6, Math.sin(a) * 6, c);
  }
}
function explodeSphere(x, y, c) {
  for (let i = 0; i < 160; i++) {
    const a = rand(0, 6.283), s = Math.sqrt(Math.random()) * 9;
    spark(x, y, Math.cos(a) * s, Math.sin(a) * s, c);
  }
}
function explodeStar(x, y, c) {
  for (let q = 0; q < 5; q++) {
    const a = (q * Math.PI * 2) / 5 - Math.PI / 2;
    for (let j = 1; j <= 14; j++) {
      spark(x, y, Math.cos(a) * j * .55, Math.sin(a) * j * .55, c, { drag: .985 });
    }
  }
}
function explodeHeart(x, y, c, scale = .28) {
  for (let i = 0; i < 110; i++) {
    const t = (i / 110) * Math.PI * 2;
    const vx = 16 * Math.pow(Math.sin(t), 3) * scale;
    const vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
    spark(x, y, vx, vy, c, { drag: .985, decay: .009 });
  }
}
function explodeWillow(x, y) {
  for (let i = 0; i < 90; i++) {
    const a = rand(0, 6.283), s = rand(2, 6);
    spark(x, y, Math.cos(a) * s, Math.sin(a) * s, 'hsl(335,100%,85%)', { decay: .006, g: .06, trail: true });
  }
}
function explodeCrackle(x, y, c) {
  for (let i = 0; i < 120; i++) {
    const a = rand(0, 6.283), s = rand(1, 7);
    spark(x, y, Math.cos(a) * s, Math.sin(a) * s, c, { twinkle: true, decay: rand(.006, .012) });
  }
}
function explode(x, y) {
  const c = pinkColor();
  [explodeRing, explodeSphere, explodeStar, explodeHeart, explodeWillow, explodeCrackle]
    [Math.floor(Math.random() * 6)](x, y, c);
  for (let i = 0; i < 25; i++) {
    spark(x, y, rand(-3, 3), rand(-3, 3), 'hsl(330,100%,92%)', { decay: .04, size: 2.5 });
  }
  flash = Math.min(flash + .05, .12);
}
function launch(delay = 0) {
  setTimeout(() => {
    rockets.push({
      x: rand(W * .1, W * .9), y: H + 10,
      vx: rand(-.6, .6), vy: -rand(10, 14), ty: rand(H * .12, H * .45)
    });
    startLoop();
  }, delay);
}
function loopFw() {
  fx.globalCompositeOperation = 'destination-out';
  fx.fillStyle = 'rgba(0,0,0,.14)'; fx.fillRect(0, 0, W, H);
  fx.globalCompositeOperation = 'lighter';

  if (flash > .005) {
    fx.globalAlpha = 1;
    fx.fillStyle = `rgba(255,90,170,${flash})`; fx.fillRect(0, 0, W, H);
    flash *= .9;
  }

  rockets = rockets.filter(r => {
    r.x += r.vx; r.y += r.vy;
    spark(r.x, r.y, rand(-.3, .3), rand(.5, 1.5), 'hsl(40,100%,80%)', { decay: .05, size: 1.5, g: .02 });
    fx.globalAlpha = 1; fx.fillStyle = '#fff';
    fx.beginPath(); fx.arc(r.x, r.y, 2.5, 0, 6.283); fx.fill();
    if (r.y <= r.ty) { explode(r.x, r.y); return false; }
    return true;
  });

  sparks = sparks.filter(p => p.life > 0);
  if (sparks.length > 3000) sparks.splice(0, sparks.length - 3000);
  for (const p of sparks) {
    p.x += p.vx; p.y += p.vy;
    p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
    p.life -= p.decay;
    if (p.trail && Math.random() < .3) spark(p.x, p.y, 0, rand(0, .5), p.c, { decay: .04, size: 1.2, g: .02 });
    let a = Math.max(Math.min(p.life, 1), 0);
    if (p.twinkle && Math.random() > .5) a *= .3;
    const r = p.size * (.5 + a * .5);
    fx.fillStyle = p.c;
    fx.globalAlpha = a;
    fx.beginPath(); fx.arc(p.x, p.y, r, 0, 6.283); fx.fill();
    fx.globalAlpha = a * .18;
    fx.beginPath(); fx.arc(p.x, p.y, r * 3.5, 0, 6.283); fx.fill();
  }
  fx.globalAlpha = 1;
  fx.globalCompositeOperation = 'source-over';

  if (sparks.length || rockets.length || flash > .005) requestAnimationFrame(loopFw);
  else { looping = false; fx.clearRect(0, 0, W, H); }
}
function startLoop() { if (!looping) { looping = true; loopFw(); } }

// ----- Emote hati melayang -----
function floatHearts(n) {
  const em = ['💖', '💗', '💕', '❤️', '💓'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'float-heart';
    s.textContent = em[Math.floor(Math.random() * em.length)];
    s.style.left = rand(0, 100) + 'vw';
    s.style.fontSize = rand(18, 42) + 'px';
    s.style.animationDuration = rand(3, 6) + 's';
    s.style.animationDelay = rand(0, 1) + 's';
    s.style.setProperty('--r', rand(-40, 40) + 'deg');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 8000);
  }
}

// ----- Tombol hati (finale) -----
$('heart').onclick = () => {
  taps++;
  $('hint').style.opacity = 0;
  const r = $('heart').getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  explodeHeart(cx, cy, 'hsl(335,100%,70%)', .42);
  explodeHeart(cx, cy, 'hsl(330,100%,88%)', .22);
  flash = .12;
  const n = Math.min(8 + taps * 2, 20);
  for (let i = 0; i < n; i++) launch(i * 180);
  floatHearts(14);
  if (navigator.vibrate) navigator.vibrate([40, 30, 80]);
  startLoop();
};

// ----- Musik latar -----
const audio = $('musik');
audio.src = CONFIG.musik;
audio.volume = 0;
let musicOn = false, userMuted = false, fadeT;

function fadeTo(target, ms = 1500) {
  clearInterval(fadeT);
  const from = audio.volume, steps = 30;
  let n = 0;
  fadeT = setInterval(() => {
    n++;
    audio.volume = Math.min(1, Math.max(0, from + (target - from) * n / steps));
    if (n >= steps) clearInterval(fadeT);
  }, ms / steps);
}

function startMusic() {
  if (musicOn) return;
  audio.currentTime = CONFIG.mulaiDetik || 0;
  audio.play().then(() => {
    musicOn = true;
    fadeTo(CONFIG.volume, 2500);
    $('musicBtn').classList.remove('hidden');
  }).catch(() => {});
}

$('musicBtn').onclick = () => {
  userMuted = !userMuted;
  if (userMuted) { audio.pause(); }
  else { audio.play().catch(() => {}); fadeTo(CONFIG.volume, 800); }
  $('musicBtn').classList.toggle('off', userMuted);
};

// Jeda musik saat meniup lilin supaya suaranya tidak ikut terbaca mikrofon
function pauseForBlow() { audio.pause(); }
function resumeAfterBlow() { if (musicOn && !userMuted) audio.play().catch(() => {}); }

// ----- Adegan tiup lilin -----
const CANDLE_SECONDS = 5;      // lama hitung mundur (detik)
const BLOW_SENSITIVITY = .18;  // makin kecil makin sensitif terhadap tiupan
let candleTimer = null, stopMic = null, candleDone = false;

async function listenMic(onBlow) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 512;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const buf = new Uint8Array(analyser.fftSize);
  let loud = 0, stopped = false;
  (function tick() {
    if (stopped) return;
    analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (const v of buf) { const d = (v - 128) / 128; sum += d * d; }
    const rms = Math.sqrt(sum / buf.length);
    loud = rms > BLOW_SENSITIVITY ? loud + 1 : Math.max(0, loud - 1);
    if (loud > 20) { onBlow(); return; }
    requestAnimationFrame(tick);
  })();
  return () => { stopped = true; stream.getTracks().forEach(t => t.stop()); ctx.close(); };
}

function showTime(n) {
  const el = $('timer');
  el.textContent = n;
  el.classList.add('show');
  el.classList.remove('tick');
  void el.offsetWidth;
  el.classList.add('tick');
}

function resetCandle() {
  clearInterval(candleTimer);
  resumeAfterBlow();
  if (stopMic) { stopMic(); stopMic = null; }
  candleDone = false;
  $('cake').classList.remove('blowing', 'out');
  $('timer').classList.remove('show', 'tick');
  $('timer').textContent = CANDLE_SECONDS;
  $('cKicker').textContent = 'Make a wish';
  $('cText').textContent = 'Pejamkan mata, buat satu permohonan, lalu tiup lilinnya';
  $('blowBtn').classList.remove('hidden');
  $('cContinue').classList.add('hidden');
}

function blowOut() {
  if (candleDone) return;
  candleDone = true;
  clearInterval(candleTimer);
  if (stopMic) { stopMic(); stopMic = null; }
  $('cake').classList.remove('blowing');
  $('cake').classList.add('out');
  resumeAfterBlow();
  $('timer').classList.remove('show');
  $('cKicker').textContent = 'Your wish is on its way';
  $('cText').textContent = 'Semoga semua doamu terkabul ✨';
  floatHearts(12);
  for (let i = 0; i < 4; i++) launch(i * 250);
  setTimeout(() => $('cContinue').classList.remove('hidden'), 1200);
}
function blowOut() {
  if (candleDone) return;
  candleDone = true;
  clearInterval(candleTimer);
  if (stopMic) { stopMic(); stopMic = null; }
  $('cake').classList.remove('blowing');
  $('cake').classList.add('out');
  resumeAfterBlow();
  startMusic();                       // <-- lagu mulai di sini
  $('timer').classList.remove('show');
  $('cKicker').textContent = 'Your wish is on its way';
  $('cText').textContent = 'Semoga semua doamu terkabul ✨';
  floatHearts(12);
  for (let i = 0; i < 4; i++) launch(i * 250);
  setTimeout(() => $('cContinue').classList.remove('hidden'), 1200);
}
// buka kunci audio dari klik tombol (diam-diam, tanpa suara) supaya lagu bisa mulai nanti
function unlockAudio() {
  audio.muted = true;
  audio.play().then(() => { audio.pause(); audio.currentTime = 0; audio.muted = false; })
              .catch(() => { audio.muted = false; });
}
$('blowBtn').onclick = async () => {
  unlockAudio();                      // <-- tambahkan baris ini
  $('blowBtn').classList.add('hidden');
  pauseForBlow();
  $('cText').textContent = 'Tiup sekarang! (boleh tiup ke mikrofon)';
  try { stopMic = await listenMic(blowOut); } catch (e) { /* mikrofon ditolak: timer tetap jalan */ }
  if (candleDone) return;
  $('cake').classList.add('blowing');
  let t = CANDLE_SECONDS;
  showTime(t);
  candleTimer = setInterval(() => {
    t--;
    if (t <= 0) { blowOut(); return; }
    showTime(t);
  }, 1000);
};

// ----- Pindah adegan -----
function go(i) {
  scenes[cur].classList.remove('active');
  cur = i;
  scenes[cur].classList.add('active');
  const id = scenes[cur].id;
  if (id === 'sCandle') resetCandle();
  if (id === 's4') { k = 0; fillSlide(.7); startAuto(); } else { stopAuto(); }
  if (id === 's5') { $('hint').style.opacity = 1; }
  else if (id !== 'sCandle') { sparks = []; rockets = []; fx.clearRect(0, 0, W, H); }
}
document.querySelectorAll('[data-next]').forEach(b => b.onclick = () => go(cur + 1));
let ending = false;
$('replay').onclick = () => {
  if (ending) return;
  ending = true;
  const f = $('fade');
  f.style.transitionDuration = '1.8s';
  f.classList.add('dark');                    // fade out layar
  if (musicOn) fadeTo(0, 1800);               // fade out musik
  setTimeout(() => { location.href = 'game.html'; }, 2000);   // lanjut ke mini game
};
// kalau pengguna menekan tombol "kembali" dari game, muat ulang supaya tidak tersangkut layar gelap
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

// ----- Placeholder jika foto gagal dimuat -----
const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#4a0d2e"/>' +
  '<text x="50%" y="50%" fill="#ff8fc7" font-size="26" text-anchor="middle" font-family="serif">Foto belum ada</text></svg>'
);
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG' && !e.target.src.startsWith('data:')) e.target.src = FALLBACK;
}, true);
// ----- Preloader + vignette -----
(function () {
  const pre = $('preloader'), bar = $('plBar'), pct = $('plPct');
  const MIN_MS = 2800;                       // durasi minimal layar muat
  const t0 = performance.now();
  const urls = [...new Set([...CONFIG.foto, ...CONFIG.pesan.map(p => p.foto)])];
  const total = urls.length + 1;             // semua foto + event load halaman
  let loaded = 0, shown = 0;
  const step = () => { loaded++; };

  urls.forEach(u => { const im = new Image(); im.onload = im.onerror = step; im.src = u; });
  if (document.readyState === 'complete') step(); else addEventListener('load', step);

  (function tick() {
    const real = loaded / total * 100;
    const byTime = Math.min((performance.now() - t0) / MIN_MS, 1) * 100;
    shown += (Math.min(real, byTime) - shown) * .08;
    bar.style.width = shown + '%';
    pct.textContent = Math.round(shown) + '%';
    if (shown >= 99.5) {
      bar.style.width = '100%'; pct.textContent = '100%';
      setTimeout(() => {
        pre.classList.add('open');
        $('fade').classList.remove('dark');   // fade in halaman
        setTimeout(() => pre.classList.add('done'), 1900);
        setTimeout(() => pre.remove(), 3000);
      }, 250);
    } else {
      requestAnimationFrame(tick);
    }
  })();
})();