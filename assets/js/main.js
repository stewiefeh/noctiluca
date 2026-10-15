/* OSCILLA main.js v1.0.0
   Progressive enhancement only: the site reads fully with JS disabled.
   Modules: nav, mobile menu, reveal fallback, catalog filter, rack explorer,
   faq accordion, form validation, rail progress, footer clock, count-up,
   component inspector, variant selector, keyboard shortcuts. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------
     1. Header: scroll state (adds a hairline shadow once scrolled)
     ------------------------------------------------------------------ */
  var header = doc.querySelector(".site-header");
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });
  }

  /* ------------------------------------------------------------------
     2. Mobile navigation
     ------------------------------------------------------------------ */
  var navToggle = doc.querySelector(".nav-toggle");
  var mobileNav = doc.querySelector(".mobile-nav");
  if (navToggle && mobileNav) {
    var setNav = function (open) {
      navToggle.setAttribute("aria-expanded", String(open));
      mobileNav.dataset.open = String(open);
      doc.body.style.overflow = open ? "hidden" : "";
    };
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        navToggle.focus();
      }
    });
    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
  }

  /* ------------------------------------------------------------------
     3. Reveal fallback for browsers without scroll-driven animations
        (support check mirrors the CSS @supports block)
     ------------------------------------------------------------------ */
  var sdaSupported = false;
  try {
    sdaSupported = CSS.supports("animation-timeline: view()");
  } catch (e) { sdaSupported = false; }

  if (!sdaSupported && "IntersectionObserver" in window && !reduceMotion.matches) {
    var revealables = doc.querySelectorAll(".reveal, .reveal-left, .reveal-line");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    revealables.forEach(function (el) { io.observe(el); });
  } else if (!sdaSupported) {
    doc.querySelectorAll(".reveal, .reveal-left, .reveal-line").forEach(function (el) {
      el.classList.add("revealed");
    });
  }

  /* ------------------------------------------------------------------
     4. Rail scroll progress + live clock
     ------------------------------------------------------------------ */
  var railFill = doc.querySelector(".rail-progress .fill");
  if (railFill) {
    var onProgress = function () {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      railFill.style.height = (pct * 100).toFixed(2) + "%";
    };
    onProgress();
    window.addEventListener("scroll", onProgress, { passive: true });
    window.addEventListener("resize", onProgress);
  }

  var railClock = doc.querySelector(".rail-clock");
  var footClock = doc.querySelector(".mono-clock");
  if (railClock || footClock) {
    var tick = function () {
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, "0");
      var mm = String(now.getMinutes()).padStart(2, "0");
      var ss = String(now.getSeconds()).padStart(2, "0");
      var stamp = hh + ":" + mm + ":" + ss;
      if (railClock) railClock.textContent = "T " + stamp;
      if (footClock) footClock.textContent = "LOCAL TIME " + stamp;
    };
    tick();
    window.setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------
     5. Catalog filter (modules index)
        Buttons carry data-filter; cards carry data-tags.
     ------------------------------------------------------------------ */
  var filterBar = doc.querySelector(".catalog-controls");
  if (filterBar) {
    var fbtns = filterBar.querySelectorAll(".fbtn");
    var cards = doc.querySelectorAll(".mod-card");
    var counter = doc.querySelector(".catalog-count");
    var applyFilter = function (tag) {
      var shown = 0;
      cards.forEach(function (card) {
        var tags = (card.dataset.tags || "").split(/\s+/);
        var show = tag === "all" || tags.indexOf(tag) !== -1;
        card.hidden = !show;
        if (show) shown++;
      });
      if (counter) counter.textContent = String(shown).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0") + " MODULES";
      fbtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.filter === tag)); });
    };
    fbtns.forEach(function (b) {
      b.addEventListener("click", function () { applyFilter(b.dataset.filter || "all"); });
    });
    if (fbtns.length) applyFilter("all");
  }

  /* ------------------------------------------------------------------
     6. Rack explorer (homepage). Arrow-key navigable listbox.
     ------------------------------------------------------------------ */
  var rack = doc.querySelector(".rack");
  if (rack) {
    var rows = Array.prototype.slice.call(rack.querySelectorAll(".rack-row"));
    var detail = doc.querySelector(".rack-detail");
    var selectRow = function (row, focus) {
      rows.forEach(function (r) { r.setAttribute("aria-selected", String(r === row)); });
      if (detail && row.dataset.detail) {
        detail.innerHTML = row.dataset.detail;
        detail.classList.remove("swap");
        // restart the swap animation
        void detail.offsetWidth;
        detail.classList.add("swap");
      }
      if (focus) row.focus();
    };
    rows.forEach(function (row, i) {
      row.addEventListener("click", function () { selectRow(row, false); });
      row.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowDown") next = rows[(i + 1) % rows.length];
        if (e.key === "ArrowUp") next = rows[(i - 1 + rows.length) % rows.length];
        if (e.key === "Home") next = rows[0];
        if (e.key === "End") next = rows[rows.length - 1];
        if (next) { e.preventDefault(); selectRow(next, true); }
      });
    });
    if (rows.length) selectRow(rows[0], false);
  }

  /* ------------------------------------------------------------------
     7. FAQ accordion (support)
     ------------------------------------------------------------------ */
  doc.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var open = q.getAttribute("aria-expanded") === "true";
      // close siblings for a tidy single-open accordion
      doc.querySelectorAll('.faq-q[aria-expanded="true"]').forEach(function (other) {
        if (other !== q) {
          other.setAttribute("aria-expanded", "false");
          other.parentElement.querySelector(".faq-a").style.maxHeight = "0px";
        }
      });
      q.setAttribute("aria-expanded", String(!open));
      a.style.maxHeight = open ? "0px" : a.scrollHeight + "px";
    });
  });

  /* ------------------------------------------------------------------
     8. Count-up stats. Runs once, when the block enters the viewport.
     ------------------------------------------------------------------ */
  var statBlocks = doc.querySelectorAll(".stat-num[data-count]");
  if (statBlocks.length && "IntersectionObserver" in window && !reduceMotion.matches) {
    var statIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        statIO.unobserve(entry.target);
        var el = entry.target;
        var target = parseFloat(el.dataset.count);
        var decimals = (el.dataset.count.split(".")[1] || "").length;
        var dur = 1100;
        var t0 = performance.now();
        var frame = function (t) {
          var p = Math.min(1, (t - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(decimals);
          if (p < 1) requestAnimationFrame(frame);
          else el.textContent = target.toFixed(decimals);
        };
        requestAnimationFrame(frame);
      });
    }, { threshold: 0.5 });
    statBlocks.forEach(function (el) { statIO.observe(el); });
  }

  /* ------------------------------------------------------------------
     9. Component inspector (technology page)
     ------------------------------------------------------------------ */
  var inspector = doc.querySelector(".inspector");
  if (inspector) {
    var parts = Array.prototype.slice.call(inspector.querySelectorAll(".inspector-part"));
    var view = inspector.querySelector(".inspector-view");
    var pickPart = function (btn) {
      parts.forEach(function (p) { p.setAttribute("aria-selected", String(p === btn)); });
      if (view && btn.dataset.view) {
        view.innerHTML = btn.dataset.view;
        view.classList.remove("swap");
        void view.offsetWidth;
        view.classList.add("swap");
      }
    };
    parts.forEach(function (btn) {
      btn.addEventListener("click", function () { pickPart(btn); });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          var dir = e.key === "ArrowDown" ? 1 : -1;
          var idx = (parts.indexOf(btn) + dir + parts.length) % parts.length;
          pickPart(parts[idx]);
          parts[idx].focus();
        }
      });
    });
    if (parts.length) pickPart(parts[0]);
  }

  /* ------------------------------------------------------------------
     10. Variant selector (product pages)
     ------------------------------------------------------------------ */
  doc.querySelectorAll(".variant-row").forEach(function (rowEl) {
    var btns = rowEl.querySelectorAll(".variant-btn");
    var out = doc.querySelector(rowEl.dataset.output || null);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        if (out) {
          out.textContent = b.dataset.label || b.textContent.trim();
        }
      });
    });
  });

  /* ------------------------------------------------------------------
     11. Contact form: client validation, no network in this build.
     ------------------------------------------------------------------ */
  var form = doc.querySelector("form[data-validate]");
  if (form) {
    var status = form.querySelector(".form-status");
    var setStatus = function (text, cls) {
      if (!status) return;
      status.textContent = text;
      status.className = "form-status" + (cls ? " " + cls : "");
    };
    var validate = function () {
      var ok = true;
      form.querySelectorAll(".field").forEach(function (f) {
        var input = f.querySelector("input, textarea, select");
        if (!input || !input.required) return;
        var bad = !input.value.trim() || (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value));
        if (bad) { f.setAttribute("data-error", ""); ok = false; }
        else { f.removeAttribute("data-error"); }
      });
      return ok;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) { setStatus("ERROR: CHECK THE MARKED FIELDS", "err"); return; }
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      setStatus("TRANSMITTING...", "");
      // Simulated send. A live deployment would POST to an endpoint here.
      window.setTimeout(function () {
        btn.disabled = false;
        form.reset();
        setStatus("RECEIVED. WE REPLY WITHIN TWO BUSINESS DAYS.", "ok");
      }, 900);
    });
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".field");
      if (f) f.removeAttribute("data-error");
    });
  }

  /* ------------------------------------------------------------------
     12. Ticker: duplicate the track so the -50% loop is seamless.
     ------------------------------------------------------------------ */
  doc.querySelectorAll(".ticker").forEach(function (t) {
    var track = t.querySelector(".ticker-track");
    if (track && !track.dataset.cloned) {
      track.innerHTML += track.innerHTML;
      track.dataset.cloned = "1";
    }
  });

  /* ------------------------------------------------------------------
     13. Keyboard shortcut: press "/" to jump to search on catalog,
         "g" then "m" style nav is overkill; we ship the useful ones only.
     ------------------------------------------------------------------ */
  doc.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(doc.activeElement.tagName)) {
      var search = doc.querySelector("#mod-search");
      if (search) { e.preventDefault(); search.focus(); }
    }
  });

  /* ------------------------------------------------------------------
     14. Footer year
     ------------------------------------------------------------------ */
  var yr = doc.querySelector("[data-year]");
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------
     15. Smooth in-page anchors with header offset (fallback only;
         scroll-margin-top handles most browsers natively).
     ------------------------------------------------------------------ */
  if (!("scrollMarginTop" in doc.body.style)) {
    doc.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var target = doc.querySelector(a.getAttribute("href"));
        if (target) {
          e.preventDefault();
          window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 72, behavior: reduceMotion.matches ? "auto" : "smooth" });
        }
      });
    });
  }
})();

  /* ================================================================
     SECTION 10: FILTER STATE IN THE URL
     Deep-linkable catalog and lab filters: /modules.html?f=voice
     ================================================================ */

  var catalogFilter = document.querySelector('.catalog-filter');
  if (catalogFilter) {
    var chips = catalogFilter.querySelectorAll('button[data-filter]');
    var syncFromURL = function () {
      var params = new URLSearchParams(window.location.search);
      var want = params.get('f');
      if (!want) return;
      chips.forEach(function (c) {
        if (c.dataset.filter === want) c.click();
      });
      var input = document.getElementById('mod-search');
      if (want === 'search' && input) {
        var q = params.get('q');
        if (q) { input.value = q; input.dispatchEvent(new Event('input')); }
      }
    };
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.dataset.filter;
        if (f === 'all') {
          history.replaceState(null, '', window.location.pathname);
        } else {
          history.replaceState(null, '', window.location.pathname + '?f=' + encodeURIComponent(f));
        }
      });
    });
    var searchInput = document.getElementById('mod-search');
    if (searchInput) {
      var t = null;
      searchInput.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          var q = searchInput.value.trim();
          var url = window.location.pathname;
          if (q) url += '?f=search&q=' + encodeURIComponent(q);
          history.replaceState(null, '', url);
        }, 400);
      });
    }
    syncFromURL();
  }

  /* ================================================================
     SECTION 11: FAQ DEEP LINKS
     /support.html#faq opens the FAQ section; clicking a question
     updates the hash so answers are shareable.
     ================================================================ */

  document.querySelectorAll('.faq-item summary').forEach(function (sum) {
    sum.addEventListener('click', function () {
      var item = sum.closest('.faq-item');
      if (!item || !item.id) return;
      history.replaceState(null, '', '#' + item.id);
    });
  });
  if (window.location.hash) {
    var faqTarget = document.querySelector(window.location.hash);
    if (faqTarget && faqTarget.matches('.faq-item')) {
      faqTarget.open = true;
    }
  }

  /* ================================================================
     SECTION 12: ARTICLE TABLE OF CONTENTS
     Builds a small TOC from h2 elements inside .article when the
     page has more than two of them.
     ================================================================ */

  var articleBody = document.querySelector('.article');
  if (articleBody) {
    var heads = articleBody.querySelectorAll('h2');
    if (heads.length > 2) {
      var toc = document.createElement('nav');
      toc.className = 'article-toc';
      toc.setAttribute('aria-label', 'Sections');
      var list = document.createElement('ul');
      heads.forEach(function (h, i) {
        if (!h.id) h.id = 's' + (i + 1);
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        list.appendChild(li);
      });
      toc.appendChild(list);
      articleBody.insertBefore(toc, articleBody.querySelector('h2'));
    }
  }

  /* ================================================================
     SECTION 13: SCOPE ENHANCEMENTS
     Pointer drag bends frequency and amplitude together; double
     click resets; keyboard control for accessibility.
     ================================================================ */

  document.querySelectorAll('canvas[data-scope]').forEach(function (cv) {
    cv.tabIndex = 0;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Interactive oscilloscope. Arrow keys change frequency and amplitude.');
    var w = cv.dataset.wave || 'sum';
    var base = { f: 1, a: 0.62 };
    var cur = Object.assign({}, base);
    var paint = null;
    try { paint = cv.__oscillaScope && cv.__oscillaScope.set; } catch (e) { paint = null; }
    var apply = function () {
      if (paint) paint(cur.f, cur.a);
    };
    cv.addEventListener('dblclick', function () {
      cur = Object.assign({}, base);
      apply();
    });
    cv.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 0.2 : 0.05;
      var handled = true;
      if (e.key === 'ArrowRight') cur.f = Math.min(6, cur.f + step);
      else if (e.key === 'ArrowLeft') cur.f = Math.max(0.2, cur.f - step);
      else if (e.key === 'ArrowUp') cur.a = Math.min(1, cur.a + step);
      else if (e.key === 'ArrowDown') cur.a = Math.max(0.1, cur.a - step);
      else handled = false;
      if (handled) { e.preventDefault(); apply(); }
    });
    var dragging = false;
    cv.addEventListener('pointerdown', function (e) { dragging = true; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointerup', function () { dragging = false; });
    cv.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var r = cv.getBoundingClientRect();
      cur.f = 0.2 + (e.clientX - r.left) / r.width * 5.8;
      cur.a = 0.1 + (1 - (e.clientY - r.top) / r.height) * 0.9;
      apply();
    });
  });

  /* ================================================================
     SECTION 14: TICKER VISIBILITY PAUSE
     The marquee stops when the tab is hidden. requestAnimationFrame
     already stops, but the CSS animation needs a class toggle.
     ================================================================ */

  var tickerTrack = document.querySelector('.ticker-track');
  if (tickerTrack) {
    document.addEventListener('visibilitychange', function () {
      tickerTrack.style.animationPlayState = document.hidden ? 'paused' : 'running';
    });
  }

  /* ================================================================
     SECTION 15: RELEASE LEDGER HIGHLIGHT
     On the changelog, "new" releases (first .release row) get an
     amber left marker without extra markup.
     ================================================================ */

  var firstRelease = document.querySelector('.release');
  if (firstRelease) firstRelease.classList.add('release-latest');

  /* ================================================================
     SECTION 16: CONSOLE MESSAGE
     A quiet hello for the people who open the console, in the
     house voice.
     ================================================================ */

  if (window.console && console.log) {
    console.log('%cOSCILLA %c/ measurements over adjectives. Firmware history and hardware files: see the technology page.',
      'font-family:monospace;color:#e8b24a;font-weight:700', 'font-family:monospace;color:#8a9099');
  }

  /* ================================================================
     SECTION 17: ANCHOR SCROLL OFFSET
     Fixed header means plain hash jumps land under it. Smooth
     scroll with an offset, and skip entirely under reduced motion.
     ================================================================ */

  var HEADER_OFFSET = 84;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function scrollToHash() {
    if (!window.location.hash) return;
    var el = document.querySelector(window.location.hash);
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
  }
  window.addEventListener('hashchange', scrollToHash);
  document.querySelectorAll('a[href*="#"]').forEach(function (a) {
    var url = new URL(a.href, window.location.href);
    if (url.pathname !== window.location.pathname || !url.hash) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      history.pushState(null, '', url.hash);
      scrollToHash();
    });
  });
  scrollToHash();

  /* ================================================================
     SECTION 18: CATALOG RESULT COUNT
     The filter bar reports how many modules match, in the house
     voice, because a filter without a count is half a filter.
     ================================================================ */

  var countEl = document.querySelector('.catalog-count');
  if (countEl && catalogFilter) {
    var cards = document.querySelectorAll('.mod-card');
    var updateCount = function () {
      var visible = 0;
      cards.forEach(function (c) {
        if (!c.hidden) visible++;
      });
      countEl.textContent = visible + ' OF ' + cards.length + ' MODULES';
      countEl.style.visibility = 'visible';
    };
    var mo = new MutationObserver(updateCount);
    cards.forEach(function (c) { mo.observe(c, { attributes: true, attributeFilter: ['hidden'] }); });
    updateCount();
  }

  /* ================================================================
     SECTION 19: VARIANT PERSISTENCE
     The product variant pick survives a reload via the URL hash,
     so a bookmarked STANDARD stays STANDARD.
     ================================================================ */

  var variantRow = document.querySelector('.variant-row');
  if (variantRow) {
    var buttons = variantRow.querySelectorAll('button[data-label]');
    var applyVariant = function (btn) {
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      var label = document.getElementById('variant-label');
      if (label) label.textContent = btn.dataset.label;
    };
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        applyVariant(b);
        history.replaceState(null, '', '#' + b.textContent.trim().toLowerCase());
      });
    });
    var fromHash = window.location.hash.slice(1).toUpperCase();
    buttons.forEach(function (b) {
      if (b.textContent.trim().toUpperCase() === fromHash) applyVariant(b);
    });
  }

  /* ================================================================
     SECTION 20: REDUCED-MOTION TICKER GUARD
     Under reduced motion the ticker would still scroll via CSS.
     This stops the track and shows a static list instead.
     ================================================================ */

  if (reduced && tickerTrack) {
    tickerTrack.style.animation = 'none';
    var tickList = document.querySelector('.ticker');
    if (tickList) tickList.classList.add('ticker-static');
  }

  /* ================================================================
     SECTION 21: ANNO HIGHLIGHT ON ANCHOR ARRIVAL
     Landing on a section anchor briefly marks its index number, so
     a deep link reads as "you are here" instead of silently scrolling.
     ================================================================ */

  if (window.location.hash) {
    var target = document.querySelector(window.location.hash);
    if (target) {
      var anno = target.querySelector('.sec-index, .anno');
      if (anno) {
        anno.classList.add('anno-flash');
        setTimeout(function () { anno.classList.remove('anno-flash'); }, 1800);
      }
    }
  }
