(function () {
  "use strict";
  /* Tortería Las Planchadas — main.js (IIFE clásico, sin módulos).
     Todo el contenido ya está en el HTML; aquí solo se agregan los efectos. */

  var data = window.__BRAND__ || {};
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(sel, scope) { return (scope || document).querySelector(sel); }
  function $$(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ---------- Reveal al hacer scroll (umbral bajo + red de seguridad) ---------- */
  function initReveals() {
    var els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-revealed"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-revealed"); io.unobserve(e.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    // Los títulos se revelan con clip-path (área 0 = el observador no los "ve"),
    // así que se observa a su contenedor y se revela el título con él.
    var proxies = new Map();
    var ioP = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { var t = proxies.get(e.target); if (t) t.classList.add("is-revealed"); ioP.unobserve(e.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (el) {
      if (el.classList.contains("h2") && el.parentElement) {
        proxies.set(el.parentElement, el);
        ioP.observe(el.parentElement);
      } else io.observe(el);
    });

    // escalonado dentro de cada retícula
    $$(".items, .salsa-grid, .pide-grid, .combo-grid, .nums-grid, .gratis, .faq-list").forEach(function (grid) {
      $$("[data-reveal]", grid).forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i % 6, 5) * 70 + "ms";
      });
    });

    // Red de seguridad: a los 6 s se muestra todo lo que ya esté en pantalla o arriba
    setTimeout(function () {
      $$("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-revealed");
      });
    }, 6000);
  }

  /* ---------- Insignia Abierto / Cerrado (hora de Puebla) ---------- */
  function nowInPuebla() {
    var tz = data.timeZone || "America/Mexico_City";
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[map.weekday], min: parseInt(map.hour, 10) % 24 * 60 + parseInt(map.minute, 10) };
  }
  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60;
    var suf = h >= 12 ? "pm" : "am";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + suf;
  }
  var DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  function initStatus() {
    var hours = data.hours;
    if (!hours) return;
    function update() {
      var n = nowInPuebla();
      var today = hours[n.day];
      var open = !!today && n.min >= today.open && n.min < today.close;
      var main, extra;
      if (open) {
        main = "Abierto ahora"; extra = " · cierra " + fmt(today.close);
      } else {
        var label;
        if (today && n.min < today.open) {
          label = "hoy " + fmt(today.open);
        } else {
          for (var i = 1; i <= 7; i++) {
            var d = (n.day + i) % 7;
            if (hours[d]) { label = (i === 1 ? "mañana" : DAY_NAMES[d]) + " " + fmt(hours[d].open); break; }
          }
        }
        main = "Cerrado"; extra = " · abre " + label;
      }
      $$("[data-status]").forEach(function (el) {
        el.innerHTML = '<span class="st-dot" aria-hidden="true"></span><span class="st-txt"><span class="st-main">' + main + '</span><span class="st-extra">' + extra.replace(/^ · /, "") + "</span></span>";
        el.classList.toggle("is-open", open);
        el.classList.toggle("is-closed", !open);
      });
      $$(".horario tr").forEach(function (tr) {
        tr.classList.toggle("is-today", String(n.day) === tr.getAttribute("data-day"));
      });
    }
    update();
    setInterval(update, 60000);
  }

  /* ---------- Videos: en "reducir movimiento" no se reproducen solos ---------- */
  function initVideos() {
    var vids = $$("video[data-autovideo]");
    if (reduced) {
      vids.forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); v.setAttribute("controls", ""); });
      return;
    }
    // Pausar los que no se ven (ahorra batería en el celular)
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.01 });
    vids.forEach(function (v) { v.muted = true; io.observe(v); });
  }

  /* ---------- EFECTO PROPIO: ¡Plánchala! (mantener presionado) ---------- */
  function initPlancha() {
    var btn = $("[data-hold]"), stage = $("[data-stage]");
    if (!btn || !stage) return;
    var label = $(".hold-label", btn);
    var meter = $("[data-meter]"), mLabel = $("[data-meter-label]"), mPct = $("[data-meter-pct]");
    var cta = $("[data-plancha-cta]");
    var p = 0, pressing = false, done = false, last = 0, raf = 0;
    var FILL_MS = 1700, DECAY_MS = 2600;

    function stageLabel(v) {
      if (v >= 1) return "¡Planchada!";
      if (v > 0.66) return "Doradita";
      if (v > 0.3) return "Calentándose";
      if (v > 0) return "Tibia";
      return "Fría";
    }
    var press = $("[data-press]"), torta = $("[data-torta]");
    function measure() {
      if (!press || !torta || !torta.offsetHeight) return;
      // la prensa empieza 70 px arriba de la torta y baja justo hasta tocarla ya aplastada
      var tTop = torta.offsetTop, tH = torta.offsetHeight, pH = press.offsetHeight;
      var top = Math.max(8, tTop - pH - 70);
      press.style.top = top + "px";
      var drop = tTop + tH * 0.2 - (top + pH);
      stage.style.setProperty("--drop", Math.max(0, drop) + "px");
    }
    if (torta) { if (torta.complete) measure(); else torta.addEventListener("load", measure); }
    window.addEventListener("resize", measure);
    function paint() {
      stage.style.setProperty("--p", p.toFixed(3));
      btn.style.setProperty("--p", p.toFixed(3));
      if (meter) meter.style.setProperty("--p", p.toFixed(3));
      if (mLabel) mLabel.textContent = stageLabel(p);
      if (mPct) mPct.textContent = Math.round(p * 100);
    }
    function finish() {
      done = true; pressing = false;
      stage.classList.add("is-done");
      btn.classList.remove("is-pressing");
      btn.classList.add("is-done");
      label.textContent = "¡Lista! Toca para planchar otra";
      if (cta) cta.classList.add("is-on");
      if (navigator.vibrate) { try { navigator.vibrate([30, 40, 60]); } catch (_) {} }
    }
    function loop(t) {
      var dt = last ? t - last : 16; last = t;
      if (pressing) p = Math.min(1, p + dt / FILL_MS);
      else if (!done) p = Math.max(0, p - dt / DECAY_MS);
      paint();
      if (p >= 1 && !done) { finish(); }
      if (pressing || (!done && p > 0)) raf = requestAnimationFrame(loop);
      else { raf = 0; last = 0; }
    }
    function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
    function reset() {
      done = false; p = 0; paint();
      stage.classList.remove("is-done");
      btn.classList.remove("is-done");
      label.textContent = "Mantén presionado para planchar";
    }
    function start(e) {
      if (e && e.cancelable) e.preventDefault();
      if (done) { reset(); return; }
      measure();
      pressing = true; btn.classList.add("is-pressing");
      label.textContent = "¡Sigue apretando!";
      kick();
    }
    function stop() {
      if (!pressing) return;
      pressing = false; btn.classList.remove("is-pressing");
      if (!done) label.textContent = "Mantén presionado para planchar";
      kick();
    }
    btn.addEventListener("pointerdown", function (e) {
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      start(e);
    });
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointercancel", stop);
    btn.addEventListener("lostpointercapture", stop);
    btn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    btn.addEventListener("keydown", function (e) {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); }
    });
    btn.addEventListener("keyup", function (e) {
      if (e.key === " " || e.key === "Enter") stop();
    });
    paint();
  }

  /* ---------- Cinta superior que corre (marquee) ---------- */
  function initMarquee() {
    var track = $("[data-marquee]");
    if (!track || !window.gsap) return;
    // duplicar hasta cubrir 2 veces el ancho de pantalla
    var base = track.innerHTML;
    var guard = 0;
    while (track.scrollWidth < window.innerWidth * 2 && guard++ < 8) track.insertAdjacentHTML("beforeend", base);
    var clone = track.cloneNode(true);
    clone.removeAttribute("data-marquee");
    clone.setAttribute("aria-hidden", "true");
    track.parentNode.appendChild(clone);
    track.parentNode.style.display = "flex";
    var distance = track.scrollWidth;
    var speed = 55; // px por segundo
    gsap.to([track, clone], {
      x: -distance, duration: distance / speed, ease: "none", repeat: -1,
      modifiers: { x: gsap.utils.unitize(function (x) { return parseFloat(x) % distance; }) }
    });
  }

  /* ---------- Contadores ---------- */
  function initCountUp() {
    var els = $$("[data-count-to]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, target = parseFloat(el.getAttribute("data-count-to"));
        var t0 = performance.now(), dur = 1300;
        (function tick(t) {
          var k = Math.min(1, (t - t0) / dur);
          var eased = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(target * eased);
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.05 });
    els.forEach(function (el) { el.textContent = "0"; io.observe(el); });
    // seguridad: si algo falla, a los 6 s quedan los números reales
    setTimeout(function () { els.forEach(function (el) { el.textContent = el.getAttribute("data-count-to"); }); }, 6000);
  }

  /* ---------- Etiqueta del cursor con coordenadas / precio ---------- */
  function initCursorTag() {
    if (!fineHover) return;
    var tag = $("[data-cursor-tag]");
    if (!tag) return;
    var first = false, x = 0, y = 0, queued = false, current = null;
    function render() {
      queued = false;
      tag.style.transform = "translate3d(" + (x + 18) + "px," + (y + 18) + "px,0)";
      if (current) { tag.textContent = current.getAttribute("data-tag"); tag.classList.add("is-item"); }
      else { tag.classList.remove("is-item"); }
      tag.style.opacity = current ? "" : "0";
    }
    window.addEventListener("mousemove", function (e) {
      x = e.clientX; y = e.clientY;
      current = e.target.closest ? e.target.closest("[data-tag]") : null;
      if (!first) { first = true; tag.classList.add("is-ready"); }
      if (!queued) { queued = true; requestAnimationFrame(render); }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { tag.classList.remove("is-ready"); first = false; });
  }

  /* ---------- Menú móvil: cerrar al elegir sección ---------- */
  function initMobileNav() {
    var d = $(".nav-mobile");
    if (!d) return;
    $$("a", d).forEach(function (a) { a.addEventListener("click", function () { d.removeAttribute("open"); }); });
    document.addEventListener("click", function (e) { if (d.open && !d.contains(e.target)) d.removeAttribute("open"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") d.removeAttribute("open"); });
  }

  /* ---------- Títulos que se deslizan con el scroll (GSAP + ScrollTrigger, ≤ 40 px) ---------- */
  function initTitleDrift() {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    if (!matchMedia("(min-width: 960px)").matches) return;
    $$(".block .h2").forEach(function (h, i) {
      var dir = i % 2 ? -1 : 1;
      gsap.fromTo(h, { x: 36 * dir }, {
        x: -36 * dir, ease: "none",
        scrollTrigger: { trigger: h, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });
  }

  function boot() {
    safe(initReveals, "initReveals");
    safe(initStatus, "initStatus");
    safe(initVideos, "initVideos");
    safe(initPlancha, "initPlancha");
    safe(initCountUp, "initCountUp");
    safe(initCursorTag, "initCursorTag");
    safe(initMobileNav, "initMobileNav");
    if (window.gsap) {
      if (window.ScrollTrigger) { try { gsap.registerPlugin(ScrollTrigger); } catch (_) {} }
      safe(initMarquee, "initMarquee");
      safe(initTitleDrift, "initTitleDrift");
    } else {
      document.documentElement.classList.add("no-gsap");
    }
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
