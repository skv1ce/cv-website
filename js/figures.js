/* © 2026 Bohdan Krasokha – CV website: ideas from the Helix lab, chosen by Bohdan (A5 B3 C5 D3 E1 F2 G5 H4 I1 K5).
   - One accent colour: gold
   - Hero: a golden spiral with Fibonacci squares is drawn by pen around the photo (Codex)
   - "Key points only": the text steps back, key phrases stand in thin white frames
   - About: a time line drawn by pen, the station you are reading lights up
   - Laptop: exploded view of the layers that were opened and cleaned
   - Plan: steps as a DNA strand; start page: pages seen as a constellation
   - Sounds stay off (K5)
   Plain JavaScript, no libraries. Everything stops with the pause switch and with "reduce motion". */
(function () {
    'use strict';
    var root = document.documentElement, body = document.body;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var TAU = Math.PI * 2;
    function still() { return !!window.__still || reduce; }
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function de() { return root.lang !== 'en'; }
    function $(s, r) { return (r || document).querySelector(s); }
    function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
    function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function accent() { return getComputedStyle(root).getPropertyValue('--accent').trim() || '#d4a843'; }

    /* ---------------------------------------------------------- Accent colour */
    var ACC = ['gold', 'mono', 'red'];
    function setAccent(k, save) {
        if (ACC.indexOf(k) < 0) k = 'gold';
        root.setAttribute('data-accent', k);
        $$('[data-set-accent]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.setAccent === k ? 'true' : 'false'); });
        if (save) put('site-accent', k);
        document.dispatchEvent(new CustomEvent('accentchange'));
    }
    setAccent('gold');
    $$('[data-set-accent]').forEach(function (b) {
        b.addEventListener('click', function () { setAccent(b.dataset.setAccent, true); Snd.pick(); });
    });

    /* ---------------------------------------------------------- Sound (off by default) */
    var Snd = (function () {
        var on = false, ac = null, out = null, wet = null, last = {};
        // B flat major pentatonic: every sound on the site comes from the same five notes, so nothing clashes
        var P = [466.16, 523.25, 587.33, 698.46, 783.99, 932.33, 1046.5, 1174.66, 1396.91, 1567.98];
        function ctx() {
            if (!ac) {
                var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
                ac = new C(); out = ac.createGain(); out.gain.value = .55;
                var comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
                out.connect(comp); comp.connect(ac.destination);
                // a small room: two short feedback delays, filtered, so the notes have air but no mush
                wet = ac.createGain(); wet.gain.value = .22;
                [.043, .067].forEach(function (d) {
                    var dl = ac.createDelay(.2), fb = ac.createGain(), lp = ac.createBiquadFilter();
                    dl.delayTime.value = d; fb.gain.value = .42; lp.type = 'lowpass'; lp.frequency.value = 3200;
                    wet.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(out);
                });
            }
            if (ac.state === 'suspended') ac.resume();
            return ac;
        }
        function throttle(k, ms) { var n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; }
        function tone(o) {
            if (!on) return; var a = ctx(); if (!a) return;
            var t = a.currentTime + (o.delay || 0), d = o.dur || .2;
            var osc = a.createOscillator(), g = a.createGain();
            osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t);
            if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + d);
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain || .03, t + (o.att || .005));
            g.gain.exponentialRampToValueAtTime(.0001, t + d);
            osc.connect(g); g.connect(out); if (o.wet !== 0) g.connect(wet);
            osc.start(t); osc.stop(t + d + .05);
        }
        function bell(f, d, gain, delay) {   // FM bell: a little metal, never harsh
            if (!on) return; var a = ctx(); if (!a) return;
            var t = a.currentTime + (delay || 0);
            var c = a.createOscillator(), m = a.createOscillator(), mg = a.createGain(), g = a.createGain();
            c.frequency.value = f; m.frequency.value = f * 2.76;
            mg.gain.setValueAtTime(f * .9, t); mg.gain.exponentialRampToValueAtTime(1, t + d);
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d);
            m.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(out); g.connect(wet);
            c.start(t); m.start(t); c.stop(t + d + .05); m.stop(t + d + .05);
        }
        var api = {
            P: P, tone: tone, bell: bell, throttle: throttle,
            get on() { return on; },
            set: function (v) {
                on = v; put('site-sound', v ? '1' : '0');
                $$('[data-snd]').forEach(function (b) { b.setAttribute('aria-pressed', v ? 'true' : 'false'); });
                if (v) { ctx(); [0, 2, 4].forEach(function (n, i) { tone({ f: P[n], dur: .5, type: 'triangle', gain: .028, delay: i * .07 }); }); }
            },
            tick: function () { if (on && throttle('tick', 70)) tone({ f: 2400, f1: 2200, dur: .028, type: 'triangle', gain: .009, wet: 0 }); },
            pick: function () { if (on && throttle('pick', 60)) { tone({ f: P[3], dur: .14, type: 'triangle', gain: .03 }); tone({ f: P[8], dur: .09, gain: .01, delay: .012 }); } },
            key: function () { if (on && throttle('key', 25)) tone({ f: 2600 + Math.random() * 500, dur: .016, type: 'square', gain: .0035, wet: 0 }); }
        };
        $$('[data-snd]').forEach(function (b) {
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            b.addEventListener('click', function () {
                if (on) { tone({ f: P[4], dur: .12, type: 'triangle', gain: .025 }); tone({ f: P[1], dur: .2, type: 'triangle', gain: .025, delay: .08 }); }
                api.set(!on);
            });
        });
        // where sounds live: a soft tick when the pointer reaches something you can open, a pluck when you open it
        if (fine) document.addEventListener('pointerover', function (e) {
            var a = e.target.closest && e.target.closest('a, button');
            if (a && !a.contains(e.relatedTarget)) api.tick();
        });
        document.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a, button');
            if (a && !a.hasAttribute('data-snd') && !a.hasAttribute('data-set-accent') && !a.classList.contains('skim-btn')) api.pick();
        });
        var ti = $('#term-in'); if (ti) ti.addEventListener('keydown', api.key);
        return api;
    })();
    window.__snd = Snd;


    /* ---------------------------------------------------------- Hero: the golden spiral drawn by pen (Codex) */
    (function () {
        var host = $('#compile'), cv = $('#compile-fx'), wrap = $('#portrait-wrap');
        if (!host || !cv || !wrap) return;
        var ctx = cv.getContext('2d'), W = 0, H = 0, D = 1, CX = 0, CY = 0, R = 100, t0 = 0, running = false, visible = true;
        var ACC = accent();
        // squares 8, 5, 3, 2, 1, 1 of a 13 × 8 golden rectangle and their quarter arcs; the eye of the spiral sits near (9.2, 5.6)
        var Q = [[0, 0, 8], [8, 0, 5], [10, 5, 3], [8, 6, 2], [8, 5, 1], [9, 5, 1]];
        var A = [[8, 8, 8, Math.PI, 1.5 * Math.PI], [8, 5, 5, 1.5 * Math.PI, 2 * Math.PI], [10, 5, 3, 0, .5 * Math.PI], [10, 6, 2, .5 * Math.PI, Math.PI], [9, 6, 1, Math.PI, 1.5 * Math.PI], [9, 6, 1, 1.5 * Math.PI, 2 * Math.PI]];
        function size() {
            var r = cv.getBoundingClientRect(), p = wrap.getBoundingClientRect(); D = Math.min(2, window.devicePixelRatio || 1);
            W = r.width; H = r.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
            R = p.width / 2; CX = p.left - r.left + R; CY = p.top - r.top + R;
        }
        function draw(prog) {
            ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
            var s = R * (window.innerWidth < 640 ? .26 : .3), ox = CX + R * .25 - 9.2 * s, oy = CY - 5.6 * s;   // a little tighter on phones so it stays on screen
            ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(17,17,19,.3)';
            Q.forEach(function (q, i) {
                var pp = clamp(prog * 6 - i, 0, 1); if (pp <= 0) return;
                // each square is drawn as one pen stroke around its edge
                var x = ox + q[0] * s, y = oy + q[1] * s, w = q[2] * s, L = 4 * w, d = L * pp;
                ctx.beginPath(); ctx.moveTo(x, y);
                var seg = [[x + w, y], [x + w, y + w], [x, y + w], [x, y]], px = x, py = y;
                for (var k = 0; k < 4 && d > 0; k++) { var nx = seg[k][0], ny = seg[k][1], l = Math.min(w, d), f = l / w; ctx.lineTo(px + (nx - px) * f, py + (ny - py) * f); d -= w; px = nx; py = ny; }
                ctx.stroke();
            });
            ctx.strokeStyle = ACC; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath();
            A.forEach(function (a, i) { var pp = clamp(prog * 6 - i, 0, 1); if (pp > 0) ctx.arc(ox + a[0] * s, oy + a[1] * s, a[2] * s, a[3], a[3] + (a[4] - a[3]) * pp); });
            ctx.stroke();
            // the eye of the spiral
            if (prog >= 1) { ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(ox + 9.2 * s, oy + 5.6 * s, 2, 0, TAU); ctx.fill(); }
            if (glint > 0 && glint < 1) {   // a short spark travels the spiral from the outside to the eye
                var Lp = Math.PI / 2 * s * 20, seg = Lp * .07;
                ctx.save(); ctx.setLineDash([seg, Lp]); ctx.lineDashOffset = -glint * (Lp + seg) + seg;
                ctx.strokeStyle = 'rgba(255,246,214,.95)'; ctx.lineWidth = 2.4; ctx.shadowColor = ACC; ctx.shadowBlur = 8;
                ctx.beginPath(); A.forEach(function (a) { ctx.arc(ox + a[0] * s, oy + a[1] * s, a[2] * s, a[3], a[4]); }); ctx.stroke(); ctx.restore();
            }
        }
        var glint = 0;
        function frame(now) {
            if (!visible || window.__still) { running = false; draw(1); return; }
            var p = (now - t0) / 4200, e = p >= 1 ? 1 : 1 - Math.pow(1 - p, 2.2);
            // after drawing: every 7 s one spark runs along the line (1.6 s), otherwise nothing moves
            draw(e);
            if (p < 1) requestAnimationFrame(frame); else running = false;   // drawn once, then it stays still
        }
        function play() { size(); if (still()) { draw(1); return; } t0 = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); } }
        wrap.classList.add('compiled');
        play();
        wrap.addEventListener('click', play);   // click the photo: the pen draws it again
        window.addEventListener('resize', function () { size(); if (!running) draw(1); });
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !running && !still()) { running = true; requestAnimationFrame(frame); } }).observe(host);
        document.addEventListener('stillchange', function () { if (!window.__still && visible && !running) { running = true; requestAnimationFrame(frame); } });
    })();

    /* ---------------------------------------------------------- "Key points only": thin white frames */
    // the switch itself lives in main.js (button + key K); here the marked phrases light up one after another
    (function () {
        if (!$('.skim-btn')) return;
        new MutationObserver(function () {
            var on = body.classList.contains('skim');
            $$('mark.k').forEach(function (m, i) { m.style.transitionDelay = on && !still() ? (i * .05) + 's' : '0s'; });
        }).observe(body, { attributes: true, attributeFilter: ['class'] });
    })();

    /* ---------------------------------------------------------- About: time line drawn by pen */
    (function () {
        var cv = $('#timeline'); if (!cv) return;
        var ctx = cv.getContext('2d'), W = 0, H = 0, D = 1, prog = 0, active = 0, t0 = 0, drawn = false;
        var L = [['Videos', 'Videos', 'After Effects', 'After Effects'], ['Hardware', 'Hardware', 'PCs · Heimnetz', 'PCs · home network'],
                 ['Polen · Bau', 'Poland · building', 'Gerüste · Beton', 'Scaffolds · concrete'], ['Hamburg · IT', 'Hamburg · IT', 'Kurse · KI', 'Courses · AI']];
        var paras = $$('#story .section-body > p').slice(0, 4);
        var ACC = accent();
        function size() { var r = cv.getBoundingClientRect(); D = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
        function pt(s) { return [W * .1 + Math.sin(s * TAU * 1.5) * W * .055, H * .06 + s * H * .88]; }
        function draw() {
            ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
            ctx.strokeStyle = 'rgba(17,17,19,.7)'; ctx.lineWidth = 1.2; ctx.beginPath();
            var N = 160, upto = Math.floor(N * prog);
            for (var i = 0; i <= upto; i++) { var p = pt(i / N); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
            ctx.stroke();
            ctx.textBaseline = 'middle';
            L.forEach(function (l, k) {
                var s = (k + .5) / 4; if (prog < s) return;
                var p = pt(s), on = k === active, a = clamp((prog - s) * 6, 0, 1);
                ctx.globalAlpha = a;
                ctx.lineWidth = on ? 1.6 : 1.1; ctx.strokeStyle = on ? ACC : 'rgba(17,17,19,.55)';
                ctx.fillStyle = on ? ACC : '#f5f5f3';
                ctx.beginPath(); ctx.arc(p[0], p[1], on ? 6.5 : 5, 0, TAU); ctx.fill(); ctx.stroke();
                ctx.fillStyle = on ? '#111113' : '#5c5c63'; ctx.font = (on ? '600 ' : '500 ') + '15px Geist, system-ui, sans-serif';
                ctx.fillText(de() ? l[0] : l[1], p[0] + 20, p[1] - 8);
                ctx.fillStyle = on ? (ACC) : '#6e6e73'; ctx.font = '11px "Geist Mono", ui-monospace, monospace';
                ctx.fillText('0' + (k + 1) + ' · ' + (de() ? l[2] : l[3]), p[0] + 20, p[1] + 10);
            });
            ctx.globalAlpha = 1;
        }
        function frame(now) {
            if (window.__still) { prog = 1; draw(); return; }
            prog = clamp((now - t0) / 2600, 0, 1); prog = 1 - Math.pow(1 - prog, 2); draw();
            if (prog < 1) requestAnimationFrame(frame);
        }
        size(); draw();
        new IntersectionObserver(function (es) {
            if (es[0].isIntersecting && !drawn) { drawn = true; if (still()) { prog = 1; draw(); } else { t0 = performance.now(); requestAnimationFrame(frame); } }
        }, { threshold: .3 }).observe(cv);
        // the station of the paragraph nearest to the reading line lights up
        var tick = false;
        function pick() {
            tick = false; var line = window.innerHeight * .4, best = 0, bd = 1e9;
            paras.forEach(function (p, i) { var r = p.getBoundingClientRect(), d = r.top > line ? r.top - line : r.bottom < line ? line - r.bottom : 0; if (d < bd) { bd = d; best = i; } });
            if (best !== active) { active = best; draw(); }
        }
        window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(pick); } }, { passive: true });
        window.addEventListener('resize', function () { size(); draw(); });
        document.addEventListener('langchange', function () { setTimeout(draw, 30); });
        cv.addEventListener('click', function (e) {
            var r = cv.getBoundingClientRect(), y = (e.clientY - r.top) / r.height, k = clamp(Math.floor((y - .06) / .88 * 4), 0, 3);
            if (paras[k]) paras[k].scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'center' });
        });
        pick();
    })();

    /* ---------------------------------------------------------- Laptop: exploded view of the layers */
    (function () {
        var cv = $('#exploded'); if (!cv) return;
        var ctx = cv.getContext('2d'), W = 0, H = 0, D = 1, running = false, visible = false, t0 = performance.now(), open = 0;
        var L = [['Deckel', 'Lid'], ['Tastatur', 'Keyboard'], ['Mainboard', 'Mainboard'], ['Kühler', 'Cooler'], ['Boden', 'Bottom']];
        var ACC = accent();
        function size() { var r = cv.getBoundingClientRect(); D = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
        function draw(t) {
            ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
            var cx = W * .37, base = H * .84, gap = 10 + open * H * .085;
            function iso(x, y, z) { return [cx + (x - y) * W * .28, base - (x + y) * W * .095 - z]; }
            function quad(P) { ctx.beginPath(); P.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
            ctx.font = '11px "Geist Mono", ui-monospace, monospace'; ctx.textBaseline = 'middle';
            for (var k = 4; k >= 0; k--) {
                var z = (4 - k) * gap;
                quad([iso(-.5, -.5, z), iso(.5, -.5, z), iso(.5, .5, z), iso(-.5, .5, z)]);
                ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fill();
                ctx.strokeStyle = k === 2 || k === 3 ? 'rgba(17,17,19,.9)' : 'rgba(17,17,19,.5)'; ctx.lineWidth = 1; ctx.stroke();
                if (k === 2) {   // mainboard: CPU and GPU, where the new paste went (gold), small chips around them (putty)
                    [[-.16, -.1, .085], [.17, .06, .095]].forEach(function (c) { quad([iso(c[0] - c[2], c[1] - c[2], z), iso(c[0] + c[2], c[1] - c[2], z), iso(c[0] + c[2], c[1] + c[2], z), iso(c[0] - c[2], c[1] + c[2], z)]); ctx.fillStyle = ACC; ctx.globalAlpha = .9; ctx.fill(); });
                    ctx.globalAlpha = .6; ctx.fillStyle = '#111113';
                    [[.17, -.2], [.32, .06], [.17, .28], [.02, .06], [-.34, -.1], [-.16, .14]].forEach(function (c) { var p = iso(c[0], c[1], z); ctx.fillRect(p[0] - 3, p[1] - 1.5, 6, 3); });
                }
                if (k === 3) {   // cooler: two fans and the heat pipe
                    ctx.globalAlpha = .85; ctx.strokeStyle = '#111113';
                    [-.24, .24].forEach(function (a, j) { var p = iso(a, .14, z); ctx.beginPath(); ctx.ellipse(p[0], p[1], W * .075, W * .032, 0, 0, TAU); ctx.stroke(); var ang = t * (still() ? 0 : 5) + j; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.cos(ang) * W * .065, p[1] + Math.sin(ang) * W * .027); ctx.stroke(); });
                    var h1 = iso(-.3, -.22, z), h2 = iso(.3, -.22, z); ctx.globalAlpha = .7; ctx.strokeStyle = ACC; ctx.beginPath(); ctx.moveTo(h1[0], h1[1]); ctx.lineTo(h2[0], h2[1]); ctx.stroke();
                }
                if (k === 1) { ctx.globalAlpha = .45; ctx.fillStyle = '#111113'; for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) { var p = iso(-.4 + i * .15, -.28 + j * .2, z); ctx.fillRect(p[0] - 3, p[1] - 1, 6, 2); } }
                var lp = iso(.5, -.5, z); ctx.globalAlpha = .25 + open * .75; ctx.fillStyle = k === 2 ? ACC : '#5c5c63';
                ctx.fillText(de() ? L[k][0] : L[k][1], lp[0] + 10, lp[1]);
            }
            ctx.globalAlpha = 1;
        }
        function frame(now) {
            var t = (now - t0) / 1000;
            if (!visible || window.__still) { running = false; open = 1; draw(t); return; }
            // opens once, then breathes very slightly so the layers read as separate parts
            var o = clamp(t / 1.6, 0, 1); open = (1 - Math.pow(1 - o, 3)) * (.92 + .08 * Math.sin(t * .9));
            draw(t); requestAnimationFrame(frame);
        }
        size(); draw(0);
        new IntersectionObserver(function (es) {
            visible = es[0].isIntersecting;
            if (visible && !running) { if (still()) { open = 1; draw(0); } else { running = true; requestAnimationFrame(frame); } }
        }, { threshold: .3 }).observe(cv);
        window.addEventListener('resize', function () { size(); draw((performance.now() - t0) / 1000); });
        document.addEventListener('langchange', function () { setTimeout(function () { draw((performance.now() - t0) / 1000); }, 30); });
        document.addEventListener('stillchange', function () { if (!window.__still && visible && !running) { running = true; requestAnimationFrame(frame); } });
    })();

    /* ---------------------------------------------------------- Plan: steps as a DNA strand */
    (function () {
        var out = $('[data-sync]'); if (!out) return;
        var nodes = $$('.tree .node').filter(function (nd) { return !nd.classList.contains('goal'); });
        var done = nodes.filter(function (nd) { return nd.classList.contains('done'); }).length;
        var now = nodes.filter(function (nd) { return nd.classList.contains('now'); }).length;
        function label() { out.querySelector('b').textContent = done + ' / ' + nodes.length + (de() ? ' · ' + now + ' laufen' : ' · ' + now + ' running'); }
        label(); document.addEventListener('langchange', function () { setTimeout(label, 20); });
        var n = nodes.length, Wd = 30 + (n - 1) * 22, k = TAU * 1.6 / Wd, y0 = 17, amp = 9, svg = '';
        [1, -1].forEach(function (sg) { var pts = []; for (var x = 0; x <= Wd; x += 3) pts.push(x + ',' + (y0 + sg * amp * Math.sin(x * k)).toFixed(1)); svg += '<polyline points="' + pts.join(' ') + '"/>'; });
        nodes.forEach(function (nd, i) {
            var x = 15 + i * 22, a = Math.sin(x * k), st = nd.classList.contains('done') ? 'd' : nd.classList.contains('now') ? 'n' : '';
            svg += '<g class="' + st + '"><line x1="' + x + '" x2="' + x + '" y1="' + (y0 + amp * a).toFixed(1) + '" y2="' + (y0 - amp * a).toFixed(1) + '"/><circle cx="' + x + '" cy="' + (y0 + amp * a).toFixed(1) + '" r="3"/><circle cx="' + x + '" cy="' + (y0 - amp * a).toFixed(1) + '" r="3"/></g>';
        });
        out.querySelector('i').innerHTML = '<svg class="dna" viewBox="0 0 ' + Wd + ' 34">' + svg + '</svg>';
    })();

    /* ---------------------------------------------------------- Start page: pages seen as a constellation */
    (function () {
        var box = $('.stars'); if (!box) return;
        var seen = {}; try { seen = JSON.parse(get('site-seen') || '{}') || {}; } catch (e) {}
        var keys = ['about', 'plan', 'skills', 'projects', 'terminal', 'contact'];
        var P = [[12, 22], [42, 9], [70, 25], [98, 11], [126, 27], [154, 13]], lines = '', dots = '', prev = null;
        keys.forEach(function (k, i) {
            var on = !!seen[k];
            if (on && prev) lines += '<line x1="' + prev[0] + '" y1="' + prev[1] + '" x2="' + P[i][0] + '" y2="' + P[i][1] + '"/>';
            if (on) prev = P[i];
            dots += '<circle class="' + (on ? 'on' : '') + '" cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="' + (on ? 3.6 : 2.2) + '" style="--d:' + (i * .4) + 's"/>';
        });
        box.innerHTML = '<svg viewBox="0 0 166 36">' + lines + dots + '</svg>';
    })();
})();
