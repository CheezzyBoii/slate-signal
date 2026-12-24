/* Slate & Signal interactions (dependency-free). */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;

  // Current year in footer
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Clipboard helpers with a manual fallback for non-secure contexts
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

  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  // Copy USDT address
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

  if (copyBtn && addressEl) {
    copyBtn.addEventListener('click', function () {
      var text = (addressEl.textContent || '').trim() || USDT_ADDRESS;
      copyText(text, function (ok) {
        if (ok) {
          copyBtn.textContent = 'Copied';
          setStatus('Address copied. Send only USDT on Ethereum (ERC-20).');
          if (labelTimer) clearTimeout(labelTimer);
          labelTimer = setTimeout(function () { copyBtn.textContent = 'Copy'; }, 2400);
        } else {
          setStatus('Could not copy automatically. Select the address and copy it manually.');
        }
      });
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

  // Five-second page check: live count and advice from the visitor's own ticks
  var checkInputs = Array.prototype.slice.call(doc.querySelectorAll('input[data-check]'));
  var checkCountEl = doc.getElementById('check-count');
  var checkVerdictEl = doc.getElementById('check-verdict');
  var checkAdviceEl = doc.getElementById('check-advice');
  var checkResetBtn = doc.getElementById('check-reset');
  var checkCopy = [
    {
      verdict: 'Start with the promise.',
      advice: 'If a visitor cannot say what you sell in five seconds, nothing lower on the page gets a fair read. The headline and the one action come first.'
    },
    {
      verdict: 'The pieces are there. The order is not.',
      advice: 'One clear promise, one action, and proof beside the claim. A Launch Sprint rebuilds that path in five days.'
    },
    {
      verdict: 'A good page is hiding in there.',
      advice: 'Tighten the promise and remove the competing next steps. A free teardown can name the first three fixes.'
    },
    {
      verdict: 'Close. One gap is still costing attention.',
      advice: 'Fix the missing line before you send more traffic. A free teardown can pressure-test it with you.'
    },
    {
      verdict: 'Your page passes the five-second read.',
      advice: 'If the design still feels behind the product, a Launch Sprint can sharpen the finish and the handoff.'
    }
  ];

  function renderCheck(touched) {
    if (!checkInputs.length) return;
    var count = 0;
    checkInputs.forEach(function (input) { if (input.checked) count += 1; });
    if (checkCountEl) checkCountEl.textContent = String(count);
    if (!touched) {
      if (checkVerdictEl) checkVerdictEl.textContent = 'Tick what is true on your page.';
      if (checkAdviceEl) checkAdviceEl.textContent = 'Four quick checks. No email, no account, nothing sent.';
      return;
    }
    var copy = checkCopy[count] || checkCopy[0];
    if (checkVerdictEl) checkVerdictEl.textContent = copy.verdict;
    if (checkAdviceEl) checkAdviceEl.textContent = copy.advice;
  }

  if (checkInputs.length) {
    checkInputs.forEach(function (input) {
      input.addEventListener('change', function () { renderCheck(true); });
    });
    if (checkResetBtn) {
      checkResetBtn.addEventListener('click', function () {
        checkInputs.forEach(function (input) { input.checked = false; });
        renderCheck(false);
      });
    }
    renderCheck(false);
  }

  // Process week stepper: jump to any day or step through the week
  var dayRows = Array.prototype.slice.call(doc.querySelectorAll('.day-row'));
  var weekButtons = Array.prototype.slice.call(doc.querySelectorAll('.week-day'));
  var weekPrev = doc.getElementById('week-prev');
  var weekNext = doc.getElementById('week-next');
  var weekStatus = doc.getElementById('week-status');
  var weekIndex = 0;

  function showDay(index) {
    if (!dayRows.length) return;
    weekIndex = Math.max(0, Math.min(dayRows.length - 1, index));
    dayRows.forEach(function (row, i) {
      row.classList.toggle('is-active', i === weekIndex);
    });
    weekButtons.forEach(function (btn, i) {
      var on = i === weekIndex;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (weekPrev) weekPrev.disabled = weekIndex === 0;
    if (weekNext) weekNext.disabled = weekIndex === dayRows.length - 1;
    if (weekStatus) {
      var row = dayRows[weekIndex];
      var titleEl = row.querySelector('h3');
      var youEl = row.querySelector('.you');
      var title = titleEl ? titleEl.textContent.trim() : '';
      var you = youEl ? youEl.textContent.trim() : '';
      weekStatus.textContent = 'Day ' + (weekIndex + 1) + ' of ' + dayRows.length + ': ' + title + '. ' + you + '.';
    }
  }

  if (dayRows.length) {
    weekButtons.forEach(function (btn, i) {
      btn.addEventListener('click', function () { showDay(i); });
    });
    if (weekPrev) weekPrev.addEventListener('click', function () { showDay(weekIndex - 1); });
    if (weekNext) weekNext.addEventListener('click', function () { showDay(weekIndex + 1); });
    showDay(0);
  }

  // Scope builder and note composer: one live estimate feeding a draft email
  var PRICES = { intro: 295, standard: 495 };
  var rateInputs = Array.prototype.slice.call(doc.querySelectorAll('input[name="builder-rate"]'));
  var addonInputs = Array.prototype.slice.call(doc.querySelectorAll('input[name="builder-addon"]'));
  var builderForm = doc.getElementById('builder-form');
  var builderCta = doc.getElementById('builder-cta');
  var builderReset = doc.getElementById('builder-reset');
  var quoteSlip = doc.getElementById('quote-slip');
  var quoteStamp = doc.getElementById('quote-stamp');
  var quoteTotal = doc.getElementById('quote-total');
  var quoteSprint = doc.getElementById('quote-sprint');
  var quoteAddons = doc.getElementById('quote-addons');
  var quoteDue = doc.getElementById('quote-due');
  var quoteBalance = doc.getElementById('quote-balance');
  var quoteLive = doc.getElementById('quote-live');
  var composerForm = doc.getElementById('composer-form');
  var noteName = doc.getElementById('note-name');
  var noteLaunch = doc.getElementById('note-launch');
  var noteUrl = doc.getElementById('note-url');
  var noteStart = doc.getElementById('note-start');
  var noteExtra = doc.getElementById('note-extra');
  var previewSubject = doc.getElementById('preview-subject');
  var previewBody = doc.getElementById('preview-body');
  var composerScope = doc.getElementById('composer-scope');
  var composerOpen = doc.getElementById('composer-open');
  var composerCopy = doc.getElementById('composer-copy');
  var composerStatus = doc.getElementById('composer-status');
  var composerTimer = null;

  function money(value) {
    var fixed = (Math.round(value * 100) / 100).toFixed(2);
    var parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return '$' + (parts[1] === '00' ? parts[0] : parts[0] + '.' + parts[1]);
  }

  function getAddonName(input) {
    var row = input.closest ? input.closest('.addon--option') : null;
    var label = row ? row.querySelector('h4 label') : null;
    return label ? label.textContent.trim() : (input.value || '');
  }

  function buildState() {
    var rate = 'intro';
    rateInputs.forEach(function (input) { if (input.checked) rate = input.value; });
    var addons = [];
    addonInputs.forEach(function (input) {
      if (input.checked) {
        addons.push({
          id: input.value,
          name: getAddonName(input),
          price: Number(input.getAttribute('data-price')) || 0
        });
      }
    });
    return { rate: rate, addons: addons };
  }

  function computeQuote(state) {
    var sprint = PRICES[state.rate] || PRICES.intro;
    var addonTotal = 0;
    state.addons.forEach(function (addon) { addonTotal += addon.price; });
    return {
      sprint: sprint,
      addonTotal: addonTotal,
      total: sprint + addonTotal,
      deposit: (sprint * 0.5) + addonTotal,
      balance: sprint * 0.5
    };
  }

  function fieldValue(el) {
    return el && typeof el.value === 'string' ? el.value.trim() : '';
  }

  function buildDraft(state, q) {
    var rateLabel = state.rate === 'standard' ? 'Standard rate' : 'Intro rate';
    var addonNames = state.addons.map(function (addon) { return addon.name; });
    var addonDetail = state.addons.map(function (addon) {
      return addon.name + ' (' + money(addon.price) + ')';
    });
    var scopeLine = rateLabel + ' Launch Sprint (' + money(q.sprint) + ')';
    var subject = 'Launch Sprint inquiry: ' + rateLabel.toLowerCase() +
      (addonNames.length ? ' with ' + addonNames.join(' and ') : '');
    var name = fieldValue(noteName);
    var launch = fieldValue(noteLaunch);
    var url = fieldValue(noteUrl);
    var start = fieldValue(noteStart) || 'Not sure yet';
    var extra = fieldValue(noteExtra).replace(/\s+/g, ' ');
    var lines = [];
    lines.push('Hi Slate & Signal,');
    lines.push('');
    lines.push('I would like to book the following:');
    lines.push('Scope: ' + scopeLine + '.');
    if (addonDetail.length) {
      lines.push('Add-ons: ' + addonDetail.join(', ') + ', billed 100% upfront.');
    }
    lines.push('Estimated total: ' + money(q.total) + '. Due to book: ' + money(q.deposit) +
      '. Balance at handoff: ' + money(q.balance) + '.');
    lines.push('');
    if (name) lines.push('Name: ' + name);
    if (launch) lines.push('What I am launching: ' + launch);
    if (url) lines.push('Current page: ' + url);
    lines.push('Target start: ' + start);
    if (extra) lines.push('Anything else: ' + extra);
    lines.push('');
    lines.push('Thanks' + (name ? ',' : ''));
    if (name) lines.push(name);
    var scopeSummary = rateLabel + ' Launch Sprint' +
      (addonNames.length ? ' plus ' + addonNames.join(' and ') : '') +
      ' (' + money(q.total) + ' total)';
    return { subject: subject, body: lines.join('\n'), scopeSummary: scopeSummary };
  }

  function mailtoFor(draft) {
    return 'mailto:cheezzyboii@proton.me?subject=' + encodeURIComponent(draft.subject) +
      '&body=' + encodeURIComponent(draft.body);
  }

  function updateComposer(state, q) {
    var draft = buildDraft(state, q);
    if (composerScope) composerScope.textContent = draft.scopeSummary;
    if (previewSubject) previewSubject.textContent = draft.subject;
    if (previewBody) previewBody.textContent = draft.body;
    var href = mailtoFor(draft);
    if (composerOpen) composerOpen.setAttribute('href', href);
    if (builderCta) builderCta.setAttribute('href', href);
    return draft;
  }

  function updateBuilder(announce) {
    var state = buildState();
    var q = computeQuote(state);
    rateInputs.forEach(function (input) {
      var option = input.closest ? input.closest('.rate-option') : null;
      if (option) option.classList.toggle('is-selected', input.checked);
    });
    addonInputs.forEach(function (input) {
      var option = input.closest ? input.closest('.addon--option') : null;
      if (option) option.classList.toggle('is-selected', input.checked);
    });
    if (quoteStamp) quoteStamp.textContent = state.rate === 'standard' ? 'Standard rate' : 'Intro rate';
    if (quoteSprint) quoteSprint.textContent = money(q.sprint);
    if (quoteAddons) quoteAddons.textContent = money(q.addonTotal);
    if (quoteDue) quoteDue.textContent = money(q.deposit);
    if (quoteBalance) quoteBalance.textContent = money(q.balance);
    if (quoteTotal) quoteTotal.textContent = money(q.total);
    updateComposer(state, q);
    if (announce) {
      if (quoteSlip) {
        quoteSlip.classList.remove('is-fresh');
        void quoteSlip.offsetWidth;
        quoteSlip.classList.add('is-fresh');
      }
      if (quoteLive) {
        quoteLive.textContent = 'Total ' + money(q.total) + '. Due to book ' + money(q.deposit) +
          '. Balance at handoff ' + money(q.balance) + '.';
      }
    }
  }

  function syncComposer() {
    var state = buildState();
    updateComposer(state, computeQuote(state));
  }

  rateInputs.forEach(function (input) {
    input.addEventListener('change', function () { updateBuilder(true); });
  });
  addonInputs.forEach(function (input) {
    input.addEventListener('change', function () { updateBuilder(true); });
  });
  if (builderReset) {
    builderReset.addEventListener('click', function () {
      rateInputs.forEach(function (input) { input.checked = input.value === 'intro'; });
      addonInputs.forEach(function (input) { input.checked = false; });
      updateBuilder(true);
      if (quoteLive) quoteLive.textContent = 'Scope reset to the intro rate with no add-ons.';
    });
  }
  if (builderForm) {
    builderForm.addEventListener('submit', function (event) { event.preventDefault(); });
  }
  [noteName, noteLaunch, noteUrl, noteStart, noteExtra].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', syncComposer);
  });
  if (composerForm) {
    composerForm.addEventListener('submit', function (event) { event.preventDefault(); });
  }
  if (composerCopy) {
    composerCopy.addEventListener('click', function () {
      var state = buildState();
      var q = computeQuote(state);
      var draft = buildDraft(state, q);
      var text = 'To: cheezzyboii@proton.me\nSubject: ' + draft.subject + '\n\n' + draft.body;
      copyText(text, function (ok) {
        if (!composerStatus) return;
        composerStatus.textContent = ok
          ? 'Draft copied. Paste it into your email app.'
          : 'Could not copy automatically. Select the preview and copy it manually.';
        if (composerTimer) clearTimeout(composerTimer);
        composerTimer = setTimeout(function () { composerStatus.textContent = ''; }, 4000);
      });
    });
  }
  updateBuilder(false);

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
