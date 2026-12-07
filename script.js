// =========================================================
// script.js — весь JavaScript сайта
// (появление блоков, карточки, шапка, «наверх», технологии, Новый год)
// =========================================================
// Плавное появление
    const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
            setTimeout(() => e.target.classList.remove('reveal', 'in'), 2000);
        }
    }), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));

    // Переворот карточек
    document.querySelectorAll('.s-card').forEach(card => {
        card.querySelectorAll('.s-flip').forEach(b => b.addEventListener('click', e => {
            e.stopPropagation(); card.classList.toggle('flipped');
        }));
    });

    // Шапка, кнопка «наверх», полоса прокрутки
    const hdr = document.getElementById('site-header'), topBtn = document.getElementById('to-top'), bar = document.getElementById('progress');
    addEventListener('scroll', () => {
        const y = scrollY;
        hdr.classList.toggle('scrolled', y > 40);
        topBtn.classList.toggle('show', y > 600);
        bar.style.width = (y / (document.documentElement.scrollHeight - innerHeight) * 100) + '%';
    }, { passive: true });
   // ===== Технологии: бустер-пак и коллекционные карточки =====

const tcCards = [...document.querySelectorAll('.s-tc')];
const pack = document.getElementById('pack');
const packWrap = pack.parentElement;
const packZone = document.getElementById('pack-zone');
const tcCount = document.getElementById('tc-count');
const btnAll = document.getElementById('tc-all');
const btnReset = document.getElementById('tc-reset');
const fineMouse = matchMedia('(hover: hover)').matches;

function sparks(x, y) {
    ['✦', '★', '✧', '✦', '★', '✧', '✦', '★', '✧', '✦', '★', '✧'].forEach((m, i) => {
        const s = document.createElement('span');
        s.className = 's-spark'; s.textContent = m;
        s.style.left = x + 'px'; s.style.top = y + 'px';
        s.style.color = ['#d90025', '#050505', '#ffb800'][i % 3];
        const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 80;
        s.style.setProperty('--dx', Math.cos(a) * d + 'px');
        s.style.setProperty('--dy', Math.sin(a) * d + 'px');
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 900);
    });
}
function updateCount() {
    tcCount.textContent = tcCards.filter(c => c.classList.contains('is-open')).length;
}
function openCard(card) {
    if (card.classList.contains('is-open')) return;
    card.classList.add('is-open');
    updateCount();
    if (card.classList.contains('r-legend')) {
        setTimeout(() => { const r = card.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2); }, 450);
    }
}
function openAll(delay = 260) {
    tcCards.forEach((c, i) => setTimeout(() => openCard(c), i * delay));
    setTimeout(() => { packZone.classList.add('is-done'); btnAll.hidden = true; btnReset.hidden = false; }, tcCards.length * delay + 300);
}

// нажатие на пак
pack.addEventListener('click', () => {
    pack.classList.add('is-shaking');
    setTimeout(() => {
        const r = pack.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2);
        packWrap.classList.add('is-gone');
        setTimeout(() => { packWrap.style.display = 'none'; openAll(); }, 450);
    }, 600);
});
// «показать все» сразу
btnAll.addEventListener('click', () => { packWrap.style.display = 'none'; openAll(80); });
// собрать заново
btnReset.addEventListener('click', () => {
    tcCards.forEach(c => c.classList.remove('is-open'));
    updateCount();
    packZone.classList.remove('is-done');
    pack.classList.remove('is-shaking'); packWrap.classList.remove('is-gone'); packWrap.style.display = '';
    btnAll.hidden = false; btnReset.hidden = true;
});

tcCards.forEach(card => {
    // клик по закрытой карточке открывает её
    card.addEventListener('click', () => openCard(card));
    // наклон и голографический блеск за курсором
    if (fineMouse) {
        card.addEventListener('pointermove', e => {
            if (!card.classList.contains('is-open')) return;
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
            card.style.transform = `perspective(900px) rotateY(${(x - .5) * 22}deg) rotateX(${(.5 - y) * 22}deg) scale(1.05)`;
        });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    }
});
    // ===== НОВОГОДНЕЕ НАСТРОЕНИЕ: снег, гирлянды, шапка, таймер, сугроб =====
(() => {
    const html = document.documentElement;
    const NS = 'http://www.w3.org/2000/svg';
    const COLORS = ['#d90025', '#f4f1ea', '#ffb800'];
    const MODES = ['steady', 'blink', 'wave'], MODE_NAMES = ['ровный свет', 'мигание', 'бегущая волна'];
    const store = {
        get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let on = store.get('ny') ? store.get('ny') === 'on' : !reduce;   // весь праздник
    let lit = store.get('nyg') ? store.get('nyg') === 'on' : true;   // гирлянда
    let mode = 0;

    const el = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; (parent || document.body).appendChild(e); return e; };
    const svg = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

    /* ---------- элементы ---------- */
    const snow = el('canvas', 'ny-snow ny-layer');
    const gTop = el('div', 'ny-garland ny-top ny-layer');
    const gL = el('div', 'ny-garland ny-side ny-side-l ny-layer');
    const gR = el('div', 'ny-garland ny-side ny-side-r ny-layer');
    const garlands = [gTop, gL, gR];
    const sw = el('button', 'ny-switch ny-layer'); sw.title = 'Включить / выключить гирлянду'; sw.setAttribute('aria-label', 'Гирлянда');
    const toast = el('div', 'ny-toast ny-layer');
    const master = el('button', 'ny-master'); master.textContent = '❄'; master.setAttribute('aria-label', 'Новогоднее настроение: вкл/выкл');

    /* ---------- гирлянды ---------- */
    function bulb(parent, x, y, rot, i) {
        const g = svg('g', { class: 'bulb', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})` }, parent);
        g.style.setProperty('--c', COLORS[i % 3]); g.style.setProperty('--i', i); g.style.setProperty('--par', i % 2);
        svg('rect', { class: 'bulb-cap', x: -5, y: -2, width: 10, height: 10, rx: 2 }, g);
        svg('path', { class: 'bulb-glass', d: 'M-6 8C-16 18-12 36 0 38C12 36 16 18 6 8Z' }, g);
        svg('ellipse', { class: 'bulb-shine', cx: -4, cy: 20, rx: 2.5, ry: 5 }, g);
        g.addEventListener('click', cycleMode);
    }
    function buildTop() {
        gTop.innerHTML = '';
        const W = innerWidth, small = W < 700, x0 = small ? 56 : 84, sag = small ? 26 : 44;
        const n = Math.max(1, Math.round((W - x0) / 280)), w = (W - x0) / n, k = Math.max(3, Math.round(w / (small ? 60 : 78)));
        const s = svg('svg', { width: W, height: sag + 70 }, gTop);
        let d = `M0 4H${x0}`, idx = 0; const bulbs = [];
        for (let a = 0; a < n; a++) {
            const px0 = x0 + a * w, cx = px0 + w / 2, cy = 4 + 2 * sag, px2 = px0 + w;
            d += `Q${cx} ${cy} ${px2} 4`;
            for (let j = 0; j < k; j++) {
                const t = (j + .5) / k, u = 1 - t;
                const x = u * u * px0 + 2 * u * t * cx + t * t * px2, y = u * u * 4 + 2 * u * t * cy + t * t * 4;
                const dx = 2 * u * (cx - px0) + 2 * t * (px2 - cx), dy = 2 * u * (cy - 4) + 2 * t * (4 - cy);
                bulbs.push([x, y, Math.atan2(dy, dx) * 57.3 * .4]);
            }
        }
        svg('path', { class: 'ny-wire', d }, s);
        bulbs.forEach((b, i) => bulb(s, b[0], b[1], b[2], i));
    }
    function buildSide(host) {
        host.innerHTML = '';
        const H = Math.max(200, innerHeight - 104), s = svg('svg', { width: 56, height: H }, host);
        const X = y => 28 + 12 * Math.sin(y / 55);
        let d = `M${X(0)} 0`; for (let y = 6; y <= H; y += 6) d += `L${X(y).toFixed(1)} ${y}`;
        svg('path', { class: 'ny-wire', d }, s);
        for (let y = 40, i = 0; y < H - 30; y += 78, i++) bulb(s, X(y), y, 0, i);
    }
    function build() { buildTop(); buildSide(gL); buildSide(gR); showGarland(); }
    function showGarland() {
        garlands.forEach(g => {
            g.classList.toggle('on', on && lit);
            MODES.forEach((m, i) => g.classList.toggle('mode-' + m, i === mode));
        });
        sw.setAttribute('aria-pressed', String(lit));
    }
    let toastTimer;
    function say(text) { toast.textContent = text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 1500); }
    function cycleMode() {
        if (!lit) { lit = true; store.set('nyg', 'on'); showGarland(); return; }
        mode = (mode + 1) % MODES.length; showGarland(); say('режим: ' + MODE_NAMES[mode]);
    }
    sw.addEventListener('click', () => { lit = !lit; store.set('nyg', lit ? 'on' : 'off'); showGarland(); say(lit ? 'гирлянда включена' : 'гирлянда выключена'); });

    /* ---------- снег: ❄ кружатся и отталкиваются от курсора ---------- */
    const ctx = snow.getContext('2d');
    let W = 0, H = 0, flakes = [], mx = -999, my = -999, raf = 0;
    const flake = fresh => ({ x: Math.random() * W, y: fresh ? Math.random() * H : -30, s: 12 + Math.random() * 18, vy: .5 + Math.random() * 1.1,
        ph: Math.random() * 6.28, sp: .01 + Math.random() * .02, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .03, vx: 0 });
    function sizeSnow() { W = snow.width = innerWidth; H = snow.height = innerHeight; flakes = Array.from({ length: innerWidth < 700 ? 32 : 70 }, () => flake(true)); }
    function snowFrame() {
        ctx.clearRect(0, 0, W, H); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        for (const f of flakes) {
            f.ph += f.sp; f.y += f.vy * (f.s / 20 + .4); f.x += Math.sin(f.ph) * .7 + f.vx; f.rot += f.vr; f.vx *= .94;
            const dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy) || 1;
            if (d < 130) { const p = (130 - d) / 130; f.vx += dx / d * p * 1.4; f.y += dy / d * p * 1.2; }   // «ветер» от курсора
            if (f.y > H + 30 || f.x < -40 || f.x > W + 40) Object.assign(f, flake(false));
            ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
            ctx.font = f.s + 'px "Segoe UI Symbol","Arial Unicode MS",sans-serif';
            ctx.lineWidth = 2.5; ctx.strokeStyle = '#050505'; ctx.strokeText('❄\uFE0E', 0, 0);
            ctx.fillStyle = '#fff'; ctx.fillText('❄\uFE0E', 0, 0); ctx.restore();
        }
        raf = requestAnimationFrame(snowFrame);
    }
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } });
    document.addEventListener('pointerleave', () => { mx = my = -999; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (on && !raf) raf = requestAnimationFrame(snowFrame); });

    /* ---------- шапка Санты: можно перетаскивать ---------- */
    const hero = document.querySelector('.hero');
    if (hero) {
        const hat = el('div', 'ny-hat ny-layer', hero); hat.title = 'Перетащи меня';
        hat.innerHTML = `<svg viewBox="0 0 160 130" aria-hidden="true"><path d="M24 104C28 44 70 14 120 34C134 58 140 84 142 104Z" fill="#d90025" stroke="#050505" stroke-width="5" stroke-linejoin="round"/><rect x="10" y="96" width="140" height="28" rx="14" fill="#fff" stroke="#050505" stroke-width="5"/><circle cx="124" cy="30" r="17" fill="#fff" stroke="#050505" stroke-width="5"/></svg>`;
        const tip = el('span', 'ny-hat-tip', hat); tip.textContent = 'тащи меня ✦';
        let sx, sy, bl, bt, drag = false;
        hat.addEventListener('pointerdown', e => {
            drag = true; hat.setPointerCapture(e.pointerId); hat.classList.add('is-drag'); tip.remove();
            sx = e.clientX; sy = e.clientY; bl = hat.offsetLeft; bt = hat.offsetTop;
        });
        hat.addEventListener('pointermove', e => {
            if (!drag) return;
            hat.style.left = Math.max(0, Math.min(hero.clientWidth - hat.offsetWidth, bl + e.clientX - sx)) + 'px';
            hat.style.top = Math.max(0, Math.min(hero.clientHeight - hat.offsetHeight, bt + e.clientY - sy)) + 'px';
        });
        const end = () => { drag = false; hat.classList.remove('is-drag'); };
        hat.addEventListener('pointerup', end); hat.addEventListener('pointercancel', end);
    }

    /* ---------- таймер до Нового года в бегущей строке ---------- */
    function countdown() {
        const spans = document.querySelectorAll('.s-marquee-track span');
        const now = new Date();
        const days = Math.ceil((new Date(now.getFullYear() + 1, 0, 1) - now) / 864e5);
        const word = (days % 10 === 1 && days % 100 !== 11) ? 'ДЕНЬ' : ([2, 3, 4].includes(days % 10) && ![12, 13, 14].includes(days % 100)) ? 'ДНЯ' : 'ДНЕЙ';
        const text = (now.getMonth() === 0 && now.getDate() <= 14) ? 'С НОВЫМ ГОДОМ ❄ ' : `ДО НОВОГО ГОДА ${days} ${word} ❄ `;
        spans.forEach(s => {
            if (s.dataset.orig === undefined) s.dataset.orig = s.textContent;
            s.textContent = on ? s.dataset.orig + '★ ' + text : s.dataset.orig;
        });
    }

    /* ---------- сугроб в конце страницы: растёт и «разгребается» курсором ---------- */
    const contact = document.getElementById('contact');
    let drift, dctx, cw = 0, hs = [], parts = [], draftRaf = 0, seen = false;
    const DH = 170, STEP = 6, MAXH = 80;
    if (contact) {
        drift = el('canvas', 'ny-drift ny-layer', contact); dctx = drift.getContext('2d');
        const initDrift = () => { cw = drift.width = contact.clientWidth; drift.height = DH; hs = Array.from({ length: Math.ceil(cw / STEP) + 1 }, (_, i) => 18 + 8 * Math.sin(i / 9)); };
        initDrift(); addEventListener('resize', initDrift);
        contact.addEventListener('pointermove', e => {
            if (e.pointerType !== 'mouse' || !on) return;
            const r = drift.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, c = Math.round(x / STEP);
            if (!hs[c] || y < DH - hs[c] - 30) return;
            for (let j = Math.max(0, c - 10); j < Math.min(hs.length, c + 10); j++) hs[j] = Math.max(0, hs[j] - 5 * (1 - Math.abs(j - c) / 10));
            for (let q = 0; q < 2; q++) parts.push({ x, y: DH - hs[c], vx: (Math.random() - .5) * 4, vy: -2 - Math.random() * 3, life: 40 });
        });
        const driftFrame = () => {
            if (!on || !seen) { draftRaf = 0; return; }
            dctx.clearRect(0, 0, cw, DH);
            for (let i = 0; i < hs.length; i++) hs[i] = Math.min(MAXH, hs[i] + .012 + Math.random() * .01);
            for (let i = 1; i < hs.length - 1; i++) hs[i] += ((hs[i - 1] + hs[i + 1]) / 2 - hs[i]) * .05;
            dctx.beginPath(); dctx.moveTo(0, DH); hs.forEach((h, i) => dctx.lineTo(i * STEP, DH - h)); dctx.lineTo(cw, DH); dctx.closePath();
            dctx.fillStyle = '#fff'; dctx.fill();
            dctx.beginPath(); hs.forEach((h, i) => (i ? dctx.lineTo(i * STEP, DH - h) : dctx.moveTo(0, DH - h)));
            dctx.lineWidth = 3; dctx.strokeStyle = '#050505'; dctx.stroke();
            parts = parts.filter(p => p.life-- > 0);
            parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .18; dctx.beginPath(); dctx.arc(p.x, p.y, 3, 0, 6.3); dctx.fillStyle = '#fff'; dctx.fill(); dctx.lineWidth = 1.5; dctx.stroke(); });
            draftRaf = requestAnimationFrame(driftFrame);
        };
        new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && on && !draftRaf) draftRaf = requestAnimationFrame(driftFrame); }).observe(contact);
        window.__nyDrift = () => { if (seen && on && !draftRaf) draftRaf = requestAnimationFrame(driftFrame); };
    }

    /* ---------- общий выключатель ---------- */
    function apply() {
        html.classList.toggle('ny-off', !on);
        master.classList.toggle('is-off', !on); master.setAttribute('aria-pressed', String(on));
        store.set('ny', on ? 'on' : 'off');
        if (on) {
            sizeSnow(); if (!raf) raf = requestAnimationFrame(snowFrame);
            if (window.__nyDrift) window.__nyDrift();
            setTimeout(showGarland, 400);   // лампочки загораются по очереди
        } else { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
        showGarland(); countdown();
    }
    master.addEventListener('click', () => { on = !on; apply(); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (on) sizeSnow(); build(); }, 200); });

    build(); apply();
})();
// ===== Таймлайн «Мой путь»: извилистая нитка, продетая через бусины =====
(() => {
    const tl = document.querySelector('.s-timeline');
    if (!tl) return;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    const path = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 's-thread'); svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('class', 's-thread-line');
    svg.appendChild(path); tl.prepend(svg);

    function build() {
        const W = tl.clientWidth, H = tl.scrollHeight;
        const small = innerWidth <= 768;
        const A1 = small ? 12 : 26, A2 = small ? 9 : 18;        // «извилистость»
        const pts = [...tl.querySelectorAll('.s-tl-item')].map(item => {
            const n = item.querySelector('.s-tl-node');
            return { x: item.offsetLeft + n.offsetLeft + n.offsetWidth / 2, y: item.offsetTop + n.offsetTop + n.offsetHeight / 2 };
        });
        if (!pts.length) return;
        const xc = pts[0].x;
        const all = [{ x: xc, y: 0 }, ...pts, { x: xc, y: H }];
        svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        let d = `M${xc} 0`;
        for (let i = 0; i < all.length - 1; i++) {
            const a = all[i], b = all[i + 1], len = b.y - a.y, s = i % 2 ? -1 : 1;
            for (let y = 4; y <= len; y += 4) {
                const t = y / len, env = Math.sin(Math.PI * t) ** 2;   // у бусин нитка идёт вертикально
                const x = a.x + (b.x - a.x) * t + env * (A1 * Math.sin(2 * Math.PI * t) + A2 * s);
                d += `L${x.toFixed(1)} ${(a.y + y).toFixed(1)}`;
            }
        }
        path.setAttribute('d', d);
    }
    build();
    new ResizeObserver(build).observe(tl);
    addEventListener('load', build);
    if (document.fonts) document.fonts.ready.then(build);
})();
