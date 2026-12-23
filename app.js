/* Slate & Signal interactions (dependency-free). */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;

  // Current year in footer
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Copy USDT address with a manual fallback for non-secure contexts
  var USDT_ADDRESS = '0x527ebFEa51B140c9E45573E1FeBaF42470e53f7b';
  var copyBtn = doc.getElementById('copy-usdt');
  var addressEl = doc.getElementById('usdt-address');
  var statusEl = doc.getElementById('copy-status');
  var statusTimer = null;
  var labelTimer = null;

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
          if (labelTimer) clearTimeout(labelTimer);
          labelTimer = setTimeout(function () { copyBtn.textContent = 'Copy'; }, 2400);
        } else {
          setStatus('Could not copy automatically. Select the address and copy it manually.');
        }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  // Single-open FAQ: opening one item closes the others
  var faqs = Array.prototype.slice.call(doc.querySelectorAll('.faq-list details'));
  faqs.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqs.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  // Masthead: reading progress line plus a bar that tucks away on scroll down
  var masthead = doc.querySelector('.masthead');
  var progressEl = doc.getElementById('scroll-progress');
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (masthead || progressEl) {
    var ticking = false;
    var lastY = window.scrollY || window.pageYOffset || 0;
    var onScrollFrame = function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (progressEl) {
        var max = root.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progressEl.style.setProperty('--scroll-progress', p.toFixed(4));
      }
      if (masthead && !reduceMotion) {
        var down = y > lastY + 6;
        var up = y < lastY - 6;
        if (y < 120) {
          masthead.classList.remove('is-tucked');
        } else if (down) {
          masthead.classList.add('is-tucked');
        } else if (up) {
          masthead.classList.remove('is-tucked');
        }
      }
      lastY = y;
    };
    var requestTick = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    };
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick);
    if (masthead) {
      masthead.addEventListener('focusin', function () { masthead.classList.remove('is-tucked'); });
    }
    onScrollFrame();
  }
})();
