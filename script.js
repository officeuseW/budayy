/* ==========================================================================
   BIRTHDAY WEBSITE — SCRIPT
   Vanilla JS only. Organised by section. Uses requestAnimationFrame for
   anything continuous, and avoids leaking intervals/listeners.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 0. PAGE NAVIGATION
   * ------------------------------------------------------------------ */
  const PAGE_ORDER = ['page-1','page-2','page-3','page-4','page-5','page-6','page-7','page-8','page-9','page-10','page-11','page-12','page-13'];
  let currentIndex = 0;

  function goToPage(id){
    const next = document.getElementById(id);
    if (!next) return;
    const cur = document.querySelector('.page.active');
    if (cur === next) return;
    if (cur) cur.classList.remove('active');
    // slight delay so the blur/fade-out reads before the next page blurs in
    requestAnimationFrame(() => {
      next.classList.add('active');
    });
    currentIndex = PAGE_ORDER.indexOf(id);
    onPageEnter(id);
  }

  function goNext(){
    const next = PAGE_ORDER[currentIndex + 1];
    if (next) goToPage(next);
  }

  // wire up "tap anywhere" pages
  document.querySelectorAll('.page[data-tap="true"]').forEach(p => {
    p.addEventListener('click', (e) => {
      goNext();
    });
  });

  function onPageEnter(id){
    if (id === 'page-6') initCardsOnce();
    if (id === 'page-7') buildCalendarOnce();
    if (id === 'page-10') initNightSkyOnce();
    if (id === 'page-11') initCouponsOnce();
    if (id === 'page-12') startCounter();
    if (id === 'page-13') playFinalSequence();
  }

  /* ------------------------------------------------------------------ *
   * 1. FLOATING DECORATIONS (stars, hearts, sparkles, flowers, etc.)
   * ------------------------------------------------------------------ */
  const DECOR_EMOJI = ['⭐','❤️','✨','🌷','☁️','🍓','🧸','🎀','💌','🐻'];
  const floatLayer = document.getElementById('floaters');

  function spawnFloater(){
    const el = document.createElement('span');
    el.className = 'floater';
    el.textContent = DECOR_EMOJI[Math.floor(Math.random() * DECOR_EMOJI.length)];
    const left = Math.random() * 100;
    const duration = 14 + Math.random() * 10;
    const size = 0.9 + Math.random() * 1.1;
    el.style.left = left + 'vw';
    el.style.bottom = '-10vh';
    el.style.fontSize = size + 'rem';
    el.style.animationDuration = duration + 's';
    floatLayer.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000 + 200);
  }
  // gentle cadence, never more than a handful on screen (kept light for 60fps)
  setInterval(spawnFloater, 1400);
  for (let i = 0; i < 4; i++) setTimeout(spawnFloater, i * 350);

  /* ------------------------------------------------------------------ *
   * 2. MOUSE / TOUCH SPARKLE TRAIL (throttled)
   * ------------------------------------------------------------------ */
  let lastSparkle = 0;
  function spawnSparkleAt(x, y){
    const now = performance.now();
    if (now - lastSparkle < 60) return; // throttle for perf
    lastSparkle = now;
    const s = document.createElement('div');
    s.className = 'mouse-sparkle';
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 950);
  }
  window.addEventListener('pointermove', (e) => spawnSparkleAt(e.clientX, e.clientY));

  /* ------------------------------------------------------------------ *
   * 3. CONFETTI / FIREWORKS CANVAS (lightweight particle system)
   * ------------------------------------------------------------------ */
  const canvas = document.getElementById('fxCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let fxRunning = false;

  function resizeCanvas(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function fxLoop(){
    if (!fxRunning) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.life -= 1;
      ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle'){
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size * 0.6);
        ctx.restore();
        p.rot += 0.1;
      }
    });
    particles = particles.filter(p => p.life > 0 && p.y < canvas.height + 40);
    ctx.globalAlpha = 1;
    if (particles.length > 0){
      requestAnimationFrame(fxLoop);
    } else {
      fxRunning = false;
    }
  }

  function startFx(){
    if (!fxRunning){ fxRunning = true; requestAnimationFrame(fxLoop); }
  }

  const CONFETTI_COLORS = ['#F6C9D3','#DCD3EF','#EADFC9','#C9A468','#E893A6','#FFFDFA'];

  function burstConfetti(x, y, count = 60){
    for (let i = 0; i < count; i++){
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        gravity: 0.12,
        life: 70 + Math.random() * 40,
        maxLife: 110,
        size: 4 + Math.random() * 5,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        shape: 'rect',
        rot: Math.random() * Math.PI
      });
    }
    startFx();
  }

  function launchFirework(x, y){
    burstConfetti(x, y, 50);
    for (let i = 0; i < 26; i++){
      const angle = (Math.PI * 2 / 26) * i;
      const speed = 3 + Math.random() * 2;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.05,
        life: 55,
        maxLife: 55,
        size: 3,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        shape: 'circle',
        rot: 0
      });
    }
    startFx();
  }

  function fireworksShow(times = 4){
    let n = 0;
    const iv = setInterval(() => {
      launchFirework(
        canvas.width * (0.25 + Math.random() * 0.5),
        canvas.height * (0.2 + Math.random() * 0.35)
      );
      n++;
      if (n >= times) clearInterval(iv);
    }, 450);
  }

  /* ------------------------------------------------------------------ *
   * 4. PAGE 1 — PASSCODE LOCK
   * ------------------------------------------------------------------ */
  const CORRECT_PIN = '2910';
  let enteredPin = '';
  const pinDotsWrap = document.getElementById('pinDots');
  const pinError = document.getElementById('pinError');
  const keypad = document.getElementById('keypad');

  const KEY_LAYOUT = ['1','2','3','4','5','6','7','8','9','','0','⌫'];
  KEY_LAYOUT.forEach(k => {
    const btn = document.createElement('button');
    btn.className = 'key' + (k === '' ? ' ghost' : '');
    btn.textContent = k;
    btn.type = 'button';
    if (k !== ''){
      btn.addEventListener('click', () => handleKey(k));
    }
    keypad.appendChild(btn);
  });

  function handleKey(k){
    if (k === '⌫'){
      enteredPin = enteredPin.slice(0, -1);
      renderPinDots();
      return;
    }
    if (enteredPin.length >= 4) return;
    enteredPin += k;
    renderPinDots();
    if (enteredPin.length === 4){
      setTimeout(checkPin, 180);
    }
  }

  function renderPinDots(){
    const dots = pinDotsWrap.querySelectorAll('.pin-dot');
    dots.forEach((d, i) => d.classList.toggle('filled', i < enteredPin.length));
  }

  function checkPin(){
    if (enteredPin === CORRECT_PIN){
      unlockSuccess();
    } else {
      pinError.textContent = "Wrong password, you don't love the developer 😞";
      pinDotsWrap.classList.add('shake');
      setTimeout(() => {
        pinDotsWrap.classList.remove('shake');
        enteredPin = '';
        renderPinDots();
      }, 480);
    }
  }

  function unlockSuccess(){
    pinError.textContent = '';
    const rect = pinDotsWrap.getBoundingClientRect();
    burstConfetti(rect.left + rect.width / 2, rect.top, 80);
    document.getElementById('page-1').style.transition = 'filter 0.8s ease, opacity 0.8s ease';
    setTimeout(() => goToPage('page-2'), 500);
  }

  /* ------------------------------------------------------------------ *
   * 5. PAGE 4 — ENVELOPE + TYPEWRITER LETTER
   * ------------------------------------------------------------------ */
  const LETTER_TEXT = "Happy 18th birthday to my favorite human, sadaa hua aaloo 💗 From being bench partners since 6th grade to becoming such an important part of my life, we've really come a long way. Even though we didn't talk all the time back then, the little moments, random conversations, and stupid jokes somehow became memories I still smile about. Watching you grow up into this amazing person makes me genuinely so happy and proud. You annoy me a lot sometimes, but honestly life would feel a little incomplete without you now. I hope your 18th year brings you endless happiness, success, and bhagwan tumhe shakti de mujhe sambhalne ki 🫶 Stay the same cute, annoying person you are because that's exactly what makes you special. Love you boifren 🫶";

  const envelope = document.getElementById('envelope');
  const letterPaper = document.getElementById('letterPaper');
  const letterTextEl = document.getElementById('letterText');
  const typeCursor = document.getElementById('typeCursor');
  const envelopeHint = document.getElementById('envelopeHint');
  const letterNextBtn = document.getElementById('letterNextBtn');
  let envelopeOpened = false;

  envelope.addEventListener('click', () => {
    if (envelopeOpened) return;
    envelopeOpened = true;
    envelope.classList.add('open');
    envelopeHint.style.display = 'none';
    setTimeout(() => {
      letterPaper.classList.add('show');
      typeLetter();
    }, 500);
  });

  function typeLetter(){
    const chars = Array.from(LETTER_TEXT); // handles emoji as single units
    let i = 0;
    function step(){
      if (i < chars.length){
        letterTextEl.textContent += chars[i];
        i++;
        setTimeout(step, 26);
      } else {
        typeCursor.style.display = 'none';
        letterNextBtn.style.display = 'inline-block';
      }
    }
    step();
  }

  letterNextBtn.addEventListener('click', () => goToPage('page-5'));
  document.getElementById('page5NextBtn').addEventListener('click', () => goToPage('page-6'));

  /* ------------------------------------------------------------------ *
   * 6. PAGE 6 — SWIPE CARDS ("Reasons I Love You")
   * ------------------------------------------------------------------ */
  const REASONS = [
    "Because you're the person I want beside me for all the little moments.",
    "Because I still get happy when I see your name pop up.",
    "Because you're my favorite human.",
    "Because you're my boifren.",
    "Because you're my sadaa hua aaloo. 🥔❤️",
    "Because you're annoying... but you're MY annoying.",
    "Because you're my biggest headache and my biggest comfort at the same time.",
    "wese koi reason nhi h bs slides badhane the isiliye likh diya 😝😝",
    "i love you so much my love, my cutuu potatoo, my foreverrrrr ❤️"
  ];
  const cardStack = document.getElementById('cardStack');
  const cardDots = document.getElementById('cardDots');
  let cardIndex = 0;
  let cardsInited = false;

  function initCardsOnce(){
    if (cardsInited) return;
    cardsInited = true;
    REASONS.forEach((text, i) => {
      const c = document.createElement('div');
      c.className = 'love-card';
      c.style.zIndex = REASONS.length - i;
      c.style.transform = `translateY(${i * 4}px) scale(${1 - i * 0.015})`;
      c.textContent = text;
      cardStack.appendChild(c);
    });
    REASONS.forEach((_, i) => {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('on');
      cardDots.appendChild(dot);
    });
  }

  function swipeCard(direction){
    const cards = cardStack.querySelectorAll('.love-card');
    if (cardIndex >= cards.length) return;
    const top = cards[cardIndex];
    top.classList.add(direction === 'right' ? 'leaving-right' : 'leaving-left');
    const dots = cardDots.querySelectorAll('span');
    if (dots[cardIndex]) dots[cardIndex].classList.remove('on');
    cardIndex++;
    if (dots[cardIndex]) dots[cardIndex].classList.add('on');
    if (cardIndex >= cards.length){
      setTimeout(() => goToPage('page-7'), 550);
    }
  }
  document.getElementById('swipeRightBtn').addEventListener('click', () => swipeCard('right'));
  document.getElementById('swipeLeftBtn').addEventListener('click', () => swipeCard('left'));

  /* ------------------------------------------------------------------ *
   * 7. PAGE 7 — CALENDAR (July 2008, 9th circled)
   * ------------------------------------------------------------------ */
  let calendarBuilt = false;
  function buildCalendarOnce(){
    if (calendarBuilt) return;
    calendarBuilt = true;
    const grid = document.getElementById('calendarGrid');
    ['S','M','T','W','T','F','S'].forEach(d => {
      const el = document.createElement('div');
      el.className = 'dow';
      el.textContent = d;
      grid.appendChild(el);
    });
    // July 1 2008 was a Tuesday -> offset 2 (Sun=0,Mon=1,Tue=2)
    const firstDayOffset = 2;
    const daysInMonth = 31;
    for (let i = 0; i < firstDayOffset; i++){
      grid.appendChild(document.createElement('div'));
    }
    for (let d = 1; d <= daysInMonth; d++){
      const el = document.createElement('div');
      el.className = 'day' + (d === 9 ? ' circled' : '');
      el.textContent = d;
      grid.appendChild(el);
    }
    // a few pastel balloons drifting near the calendar card
    const balloonEmojis = ['🎈','🎈','🌷'];
    const calendarCard = document.querySelector('.calendar-card');
    balloonEmojis.forEach((e, i) => {
      const b = document.createElement('span');
      b.className = 'balloon';
      b.textContent = e;
      b.style.top = (-24 - i * 6) + 'px';
      b.style.left = (10 + i * 40) + '%';
      calendarCard.appendChild(b);
    });
  }

  /* ------------------------------------------------------------------ *
   * 8. PAGE 8 — CAKE + CANDLES
   * ------------------------------------------------------------------ */
  const candles = document.querySelectorAll('#candles .candle');
  const wishText = document.getElementById('wishText');
  const cakeHint = document.getElementById('cakeHint');
  const page8NextBtn = document.getElementById('page8NextBtn');
  let litCount = candles.length;

  candles.forEach(c => {
    c.addEventListener('click', () => {
      if (c.dataset.lit === 'false') return;
      c.dataset.lit = 'false';
      const flame = c.querySelector('.flame');
      flame.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      flame.style.opacity = '0';
      flame.style.transform = 'scale(0.3) translateY(-6px)';
      spawnSmoke(c);
      litCount--;
      if (litCount === 0) onAllCandlesBlown();
    });
  });

  function spawnSmoke(candleGroup){
    // small CSS smoke puff using the fx canvas points
    const svg = document.getElementById('cakeSvg');
    const rect = svg.getBoundingClientRect();
    const box = candleGroup.getBoundingClientRect();
    for (let i = 0; i < 8; i++){
      particles.push({
        x: box.left + box.width / 2,
        y: box.top,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.6 - Math.random() * 0.6,
        gravity: -0.01,
        life: 40 + Math.random() * 20,
        maxLife: 60,
        size: 5 + Math.random() * 4,
        color: 'rgba(200,200,200,0.5)',
        shape: 'circle',
        rot: 0
      });
    }
    startFx();
  }

  function onAllCandlesBlown(){
    cakeHint.style.display = 'none';
    wishText.style.transition = 'opacity 0.6s ease';
    wishText.style.opacity = '1';
    const cardRect = document.querySelector('.cake-wrap').getBoundingClientRect();
    burstConfetti(cardRect.left + cardRect.width / 2, cardRect.top, 70);
    fireworksShow(3);
    page8NextBtn.style.display = 'inline-block';
  }
  page8NextBtn.addEventListener('click', () => goToPage('page-9'));

  /* ------------------------------------------------------------------ *
   * 9. PAGE 9 — GIFT BOXES (polaroid reveal)
   * ------------------------------------------------------------------ */
  const GIFTS = {
    1: { src: 'assets/photos/gift1.jpg', caption: 'gift one', message: 'You won a girlfriend ❤️' },
    2: { src: 'assets/photos/gift2.jpg', caption: 'gift two', message: 'hehe again me :)' },
    3: { src: 'assets/photos/gift3.jpg', caption: 'gift three', message: 'BEHEHEHE ME IS THE ONLY GIFT 😝' }
  };
  const polaroidOverlay = document.getElementById('polaroidOverlay');
  const polaroidImg = document.getElementById('polaroidImg');
  const polaroidCaption = document.getElementById('polaroidCaption');
  const polaroidMessage = document.getElementById('polaroidMessage');
  const openedGifts = new Set();

  document.querySelectorAll('.gift-box').forEach(box => {
    box.addEventListener('click', () => {
      const id = box.dataset.gift;
      if (box.classList.contains('opened')) return;
      box.classList.add('opened');
      setTimeout(() => openGift(id), 350);
    });
  });

  function openGift(id){
    const data = GIFTS[id];
    polaroidImg.src = data.src;
    polaroidCaption.textContent = data.caption;
    polaroidMessage.textContent = '';
    polaroidMessage.classList.remove('show');
    polaroidOverlay.classList.add('show');
    openedGifts.add(id);

    setTimeout(() => {
      polaroidMessage.textContent = data.message;
      polaroidMessage.classList.add('show');
    }, 2000);

    setTimeout(() => {
      polaroidOverlay.classList.remove('show');
    }, 5000);
  }

  document.getElementById('page9NextBtn').addEventListener('click', () => goToPage('page-10'));

  /* ------------------------------------------------------------------ *
   * 10. PAGE 10 — NIGHT SKY (stars, moon, shooting stars, heart constellation)
   * ------------------------------------------------------------------ */
  let nightInited = false;
  function initNightSkyOnce(){
    if (nightInited) return;
    nightInited = true;
    const sky = document.getElementById('sky');

    // scattered twinkling stars
    for (let i = 0; i < 70; i++){
      const s = document.createElement('div');
      s.className = 'star';
      const size = Math.random() * 2 + 1;
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.animationDuration = (2 + Math.random() * 3) + 's';
      sky.appendChild(s);
    }

    // heart-shaped constellation via SVG (parametric heart curve)
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 300 260');
    svg.style.position = 'absolute';
    svg.style.left = '50%';
    svg.style.top = '55%';
    svg.style.transform = 'translate(-50%,-50%)';
    svg.style.width = 'min(70vw, 300px)';
    const pts = [];
    const n = 14;
    for (let i = 0; i < n; i++){
      const t = (Math.PI * 2 * i) / n;
      const x = 150 + 16 * Math.pow(Math.sin(t), 3) * 6.2;
      const y = 130 - (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * 6.2 / 10;
      pts.push([x, y]);
    }
    let d = '';
    pts.forEach((p, i) => { d += (i === 0 ? 'M' : 'L') + p[0] + ',' + p[1] + ' '; });
    d += 'Z';
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'constellation-line');
    path.setAttribute('fill', 'none');
    svg.appendChild(path);
    pts.forEach(p => {
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); dot.setAttribute('r', 2.6);
      dot.setAttribute('class', 'constellation-dot');
      svg.appendChild(dot);
    });
    sky.appendChild(svg);

    // periodic shooting stars
    function shootingStar(){
      const s = document.createElement('div');
      s.className = 'shooting-star';
      const startX = Math.random() * 70;
      const startY = Math.random() * 40;
      s.style.left = startX + '%';
      s.style.top = startY + '%';
      sky.appendChild(s);
      const travel = 140 + Math.random() * 80;
      let start = null;
      function anim(ts){
        if (!start) start = ts;
        const p = (ts - start) / 700;
        if (p >= 1){ s.remove(); return; }
        s.style.transform = `translate(${p * travel}px, ${p * travel * 0.5}px)`;
        s.style.opacity = String(1 - p);
        requestAnimationFrame(anim);
      }
      requestAnimationFrame(anim);
      if (document.getElementById('page-10').classList.contains('active')){
        setTimeout(shootingStar, 2600 + Math.random() * 2600);
      }
    }
    shootingStar();
  }

  /* ------------------------------------------------------------------ *
   * 11. PAGE 11 — LOVE COUPONS
   * ------------------------------------------------------------------ */
  const COUPON_OPTIONS = ['One hug', 'One forehead kiss', 'One free ice cream', 'One movie date', 'Unlimited pitaii'];
  const couponsGrid = document.getElementById('couponsGrid');
  const couponFinalWrap = document.getElementById('couponFinalWrap');
  let couponRedeemed = false;
  let couponsInited = false;

  function initCouponsOnce(){
    if (couponsInited) return;
    couponsInited = true;
    COUPON_OPTIONS.forEach((label, i) => {
      const el = document.createElement('button');
      el.className = 'coupon-choice';
      el.textContent = '❤️ ' + label;
      el.addEventListener('click', () => redeemCoupon(label, el));
      couponsGrid.appendChild(el);
    });
  }

  function redeemCoupon(label, chosenEl){
    if (couponRedeemed) return;
    couponRedeemed = true;
    couponsGrid.querySelectorAll('.coupon-choice').forEach(el => {
      if (el !== chosenEl) el.classList.add('disabled');
      else el.classList.add('disabled'); // chosen one is also locked in, permanently
    });
    const id = 'TARUSH-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Date.now().toString().slice(-4);

    const card = document.createElement('div');
    card.className = 'coupon-final';
    card.innerHTML = `
      <div class="cid">LOVE COUPON</div>
      <h3>Tarush</h3>
      <p style="margin:0;color:var(--ink-soft);font-size:0.85rem;">Prize won</p>
      <div class="prize">${label}</div>
      <div class="cid">ID: ${id}</div>
      <p style="margin-top:10px;">Will get it shortly ❤️</p>
      <p style="font-size:0.85rem;color:var(--ink-soft);">Save this coupon.</p>
      <div class="coupon-btn-row">
        <button class="pill-btn" id="downloadCouponBtn">Download</button>
      </div>
      <div class="coupon-btn-row" id="removeRow" style="display:none;">
        <button class="pill-btn ghost" id="removeCouponBtn">Click here to remove this coupon.</button>
      </div>
    `;
    couponFinalWrap.appendChild(card);

    document.getElementById('downloadCouponBtn').addEventListener('click', () => {
      downloadCouponImage(label, id);
      document.getElementById('removeRow').style.display = 'flex';
    });
    document.getElementById('removeCouponBtn').addEventListener('click', () => {
      card.classList.add('leaving');
      setTimeout(() => card.remove(), 550);
    });

    const rect = card.getBoundingClientRect();
    setTimeout(() => {
      const r2 = card.getBoundingClientRect();
      burstConfetti(r2.left + r2.width / 2, r2.top + r2.height / 2, 50);
    }, 80);
  }

  function downloadCouponImage(label, id){
    const w = 640, h = 360;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cx = c.getContext('2d');
    const grad = cx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#fffaf0');
    grad.addColorStop(1, '#f7e6c9');
    cx.fillStyle = grad;
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#C9A468';
    cx.lineWidth = 6;
    cx.strokeRect(10, 10, w - 20, h - 20);
    cx.fillStyle = '#4A3D3A';
    cx.textAlign = 'center';
    cx.font = '600 20px sans-serif';
    cx.fillText('LOVE COUPON', w / 2, 60);
    cx.font = '700 34px sans-serif';
    cx.fillText('Tarush', w / 2, 120);
    cx.font = '400 18px sans-serif';
    cx.fillText('Prize won', w / 2, 155);
    cx.fillStyle = '#E893A6';
    cx.font = '600 28px sans-serif';
    cx.fillText(label, w / 2, 195);
    cx.fillStyle = '#8A7B76';
    cx.font = '400 14px sans-serif';
    cx.fillText('ID: ' + id, w / 2, 230);
    cx.fillStyle = '#4A3D3A';
    cx.font = '500 18px sans-serif';
    cx.fillText('Will get it shortly ❤️', w / 2, 270);
    cx.font = '400 14px sans-serif';
    cx.fillStyle = '#8A7B76';
    cx.fillText('Save this coupon.', w / 2, 296);

    const link = document.createElement('a');
    link.download = 'love-coupon-' + id + '.png';
    link.href = c.toDataURL('image/png');
    link.click();
  }

  document.getElementById('page11NextBtn').addEventListener('click', () => goToPage('page-12'));

  /* ------------------------------------------------------------------ *
   * 12. PAGE 12 — LIVE COUNTER (since 16 August, nearest past occurrence)
   * ------------------------------------------------------------------ */
  let counterInterval = null;
  function getStartDate(){
    const now = new Date();
    let year = now.getFullYear();
    let start = new Date(year, 7, 16); // August is month index 7
    if (start > now) start = new Date(year - 1, 7, 16);
    return start;
  }
  function startCounter(){
    if (counterInterval) return;
    const start = getStartDate();
    function tick(){
      const now = new Date();
      let diff = now - start;
      if (diff < 0) diff = 0;
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      document.getElementById('cDays').textContent = days;
      document.getElementById('cHours').textContent = hours;
      document.getElementById('cMins').textContent = mins;
      document.getElementById('cSecs').textContent = secs;
    }
    tick();
    counterInterval = setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------ *
   * 13. FINAL PAGE SEQUENCE
   * ------------------------------------------------------------------ */
  let finalPlayed = false;
  function playFinalSequence(){
    if (finalPlayed) return;
    finalPlayed = true;
    if (counterInterval){ clearInterval(counterInterval); counterInterval = null; }
    const inner = document.getElementById('finalInner');

    setTimeout(() => {
      inner.innerHTML = `
        <span class="beating-heart">❤️</span>
        <span class="beating-heart" style="animation-delay:0.15s;">❤️</span>
        <span class="beating-heart" style="animation-delay:0.3s;">❤️</span>
      `;
    }, 1800);

    setTimeout(() => {
      inner.innerHTML = `<p class="final-fade-text">One last thing...</p>`;
    }, 3600);

    setTimeout(() => {
      inner.innerHTML = `<span class="glow-heart">❤️</span>`;
      launchFirework(window.innerWidth / 2, window.innerHeight / 2.4);
      fireworksShow(4);
    }, 5400);

    setTimeout(() => {
      inner.innerHTML = `
        <div class="envelope-wrap" style="width:min(88vw,360px);">
          <div class="envelope open" style="pointer-events:none;">
            <div class="envelope-seal">💌</div>
          </div>
        </div>
        <div class="letter-paper show" style="margin-top:20px;">
          Happy 18th birthday, my favorite human. Every silly memory we made along the way somehow turned into the story I never get tired of telling. I hope this little corner of the internet made you smile even half as much as you make me smile every single day.
          <br><br>
          Happy 18th Birthday, my favorite human.<br>
          Love you my sada hua aaluu ❤️<br>
          I hope you like my little efforts.<br>
          That's all I could do right now :)
        </div>
        <button class="replay-btn" id="replayBtn">Replay ↺</button>
      `;
      document.getElementById('replayBtn').addEventListener('click', () => location.reload());
    }, 7600);
  }

  /* ------------------------------------------------------------------ *
   * 14. PANDA ASSISTANT — occasional gentle hints
   * ------------------------------------------------------------------ */
  const panda = document.getElementById('panda');
  const pandaBubble = document.getElementById('pandaBubble');
  const HINTS = [
    'psst... open the gifts 🎁',
    'don\u2019t forget to redeem your coupon ❤️',
    'blow out all the candles 🕯️',
    'tap around, there might be surprises ✨',
    'click everything, i dare you 🐼',
    'the night sky page has a secret heart 💫'
  ];
  let pandaTimer = null;

  function showPandaHint(){
    pandaBubble.textContent = HINTS[Math.floor(Math.random() * HINTS.length)];
    pandaBubble.classList.add('show');
    setTimeout(() => pandaBubble.classList.remove('show'), 3200);
  }
  panda.addEventListener('click', showPandaHint);
  pandaTimer = setInterval(() => {
    // only show if no bubble currently visible, keeps it subtle
    if (!pandaBubble.classList.contains('show')) showPandaHint();
  }, 9000);

  /* ------------------------------------------------------------------ *
   * INIT
   * ------------------------------------------------------------------ */
  renderPinDots();

})();
