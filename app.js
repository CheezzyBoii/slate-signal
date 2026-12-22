/* Slate & Signal — Launch Offer Site interactions (dependency-free). */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;

  // Current year in footer
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Copy USDT address with graceful fallback for non-secure contexts / older browsers
  var USDT_ADDRESS = '0x527ebFEa51B140c9E45573E1FeBaF42470e53f7b';
  var copyBtn = doc.getElementById('copy-usdt');
  var addressEl = doc.getElementById('usdt-address');
  var statusEl = doc.getElementById('copy-status');
  var statusTimer = null;

  function setStatus(message) {
    if (!statusEl) return;
    statusEl.textContent = message;
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { statusEl.textContent = ''; }, 4000);
  }

  function fallbackCopy(text) {
    var ta = doc.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    doc.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }

  if (copyBtn && addressEl) {
    copyBtn.addEventListener('click', function () {
      var text = (addressEl.textContent || '').trim() || USDT_ADDRESS;
      var done = function (ok) {
        if (ok) {
          copyBtn.textContent = 'Copied';
          setStatus('Address copied. Send only USDT on Ethereum (ERC-20).');
          setTimeout(function () { copyBtn.textContent = 'Copy'; }, 2400);
        } else {
          setStatus('Could not copy automatically — select the address and copy it manually.');
        }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  // Close other FAQ items when one opens (single-open accordion, still accessible)
  var faqs = Array.prototype.slice.call(doc.querySelectorAll('.faq-list details'));
  faqs.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqs.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  // ---------- Motion ----------
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;

  // Scroll reveals: rise 32px + fade once when a section enters the viewport
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  if (reduceMotion || !hasIO) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  // Decorative chart bars grow (scaleY) when their host enters the viewport
  var barHosts = Array.prototype.slice.call(doc.querySelectorAll('.hero-visual, .work-visual'));
  if (reduceMotion || !hasIO) {
    barHosts.forEach(function (el) { el.classList.add('bars-in'); });
  } else {
    var barObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('bars-in');
        barObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    barHosts.forEach(function (el) { barObserver.observe(el); });
  }

  // Tagline word reveal: words light up one at a time in reading order as they cross the trigger line
  var twWords = Array.prototype.slice.call(doc.querySelectorAll('.tw'));
  if (twWords.length) {
    if (reduceMotion || !hasIO) {
      twWords.forEach(function (w) { w.classList.add('on'); });
    } else {
      var twQueue = [];
      var twNextAt = 0;
      var twPumping = false;
      var nowMs = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
      var twPump = function () {
        if (!twQueue.length) { twPumping = false; return; }
        var now = nowMs();
        if (twNextAt <= now) {
          twQueue.shift().classList.add('on');
          twNextAt = now + 75;
        }
        setTimeout(twPump, Math.max(0, twNextAt - now));
      };
      var twObserver = new IntersectionObserver(function (entries) {
        var hits = entries.filter(function (e) { return e.isIntersecting; });
        if (!hits.length) return;
        hits.sort(function (a, b) { return Number(a.target.getAttribute('data-w')) - Number(b.target.getAttribute('data-w')); });
        hits.forEach(function (e) {
          twObserver.unobserve(e.target);
          twQueue.push(e.target);
        });
        if (!twPumping) { twPumping = true; twPump(); }
      }, { rootMargin: '0px 0px -30% 0px', threshold: 0 });
      twWords.forEach(function (w, i) { w.setAttribute('data-w', String(i)); twObserver.observe(w); });
    }
  }

  // Sticky nav state + scroll progress line (rAF-throttled, passive listener)
  var navEl = doc.querySelector('.nav');
  var progressEl = doc.getElementById('scroll-progress');
  if ((navEl || progressEl) && !reduceMotion) {
    var scrollTicking = false;
    var onScrollFrame = function () {
      scrollTicking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (navEl) navEl.classList.toggle('is-scrolled', y > 8);
      if (progressEl) {
        var max = root.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progressEl.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      }
    };
    var requestTick = function () {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(onScrollFrame);
    };
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick);
    onScrollFrame();
  }
})();
