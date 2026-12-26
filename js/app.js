/* Tanglish Caption Studio — UI logic. Everything runs locally in the browser. */
(function () {
  'use strict';

  var SAMPLE = [
    'Vanakkam nanba!',
    'Innaikku oru pudhu video kondu vandhu irukken',
    'Indha video romba useful-a irukkum',
    'Caption eppadi poduradhu-nu ippo paakkalam',
    'Tanglish-la script ezhudhunga',
    'Tamil caption ready aagidum',
    'Marakaama subscribe pannunga, nandri!'
  ].join('\n');

  var state = {
    captions: [],          // [{tanglish, tamil, start, end, duration}]
    timingMode: 'fixed',   // 'fixed' | 'wps'
    previewIndex: 0,
    highlight: '#ff7a1a',
    playing: false,
    playTimer: null
  };

  function $(id) { return document.getElementById(id); }
  var els = {
    script: $('scriptInput'), splitMode: $('splitMode'), maxWords: $('maxWords'),
    maxWordsField: $('maxWordsField'), sampleBtn: $('sampleBtn'), convertBtn: $('convertBtn'),
    modeFixed: $('modeFixed'), modeWps: $('modeWps'),
    startAt: $('startAt'), secondsPerCaption: $('secondsPerCaption'),
    wordsPerSecond: $('wordsPerSecond'), gapSeconds: $('gapSeconds'),
    secondsField: $('secondsField'), wpsField: $('wpsField'),
    stats: $('statsLine'), list: $('captionList'), addBtn: $('addCaptionBtn'),
    previewText: $('previewCaptionText'), previewBox: $('previewCaption'),
    previewIndex: $('previewIndex'), prevBtn: $('prevCaptionBtn'),
    nextBtn: $('nextCaptionBtn'), playBtn: $('playPreviewBtn'),
    captionSize: $('captionSize'), captionPosition: $('captionPosition'),
    captionBg: $('captionBg'), previewTanglish: $('previewTanglish'),
    toast: $('toast')
  };

  var toastTimer = null;
  function toast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.hidden = true; }, 3200);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function timingOptions() {
    var start = Captions.parseTimeToSeconds(els.startAt.value);
    return {
      startAt: isNaN(start) ? 0 : start,
      mode: state.timingMode,
      secondsPerCaption: parseFloat(els.secondsPerCaption.value) || 2.5,
      wordsPerSecond: parseFloat(els.wordsPerSecond.value) || 2.2,
      gap: parseFloat(els.gapSeconds.value)
    };
  }

  function retime() {
    state.captions = Captions.assignTimings(state.captions, timingOptions());
  }

  function convert() {
    var lines = Captions.splitScript(els.script.value, els.splitMode.value, els.maxWords.value);
    if (!lines.length) {
      toast('Mudhalla script paste pannunga, illana Sample script press pannunga.');
      els.script.focus();
      return;
    }
    state.captions = lines.map(function (line) {
      return { tanglish: line, tamil: Tanglish.transliterate(line) };
    });
    state.previewIndex = 0;
    stopPlay();
    retime();
    render();
    toast(lines.length + ' captions ready! Tamil check panni edit pannunga.');
    els.list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function render() {
    renderList();
    renderStats();
    renderPreview();
  }

  function renderStats() {
    if (!state.captions.length) {
      els.stats.textContent = 'Innum captions illa.';
      return;
    }
    var last = state.captions[state.captions.length - 1];
    var words = state.captions.reduce(function (sum, c) {
      return sum + Captions.wordCount(c.tanglish);
    }, 0);
    els.stats.textContent =
      state.captions.length + ' captions · ' + words + ' words · total ' +
      Captions.formatClock(last.end) + ' varaikkum (mudivu ' +
      Captions.formatTimestamp(last.end, ',') + ')';
  }

  function renderList() {
    if (!state.captions.length) {
      els.list.innerHTML = '<p class="empty">Mela script paste panni “Tamil captions ready pannu” press pannunga. Illa Sample script try pannunga.</p>';
      return;
    }
    els.list.innerHTML = '';
    state.captions.forEach(function (cap, i) {
      var item = document.createElement('div');
      item.className = 'caption-item' + (i === state.previewIndex ? ' selected' : '');

      var meta = document.createElement('div');
      meta.className = 'caption-meta';
      meta.innerHTML =
        '<span>#' + (i + 1) + ' · <span class="time">' +
        Captions.formatClock(cap.start) + ' → ' + Captions.formatClock(cap.end) +
        '</span></span>';

      var actions = document.createElement('span');
      actions.className = 'caption-actions';
      actions.innerHTML =
        '<button type="button" class="icon-btn" data-act="preview" aria-label="Preview caption ' + (i + 1) + '">👁 Preview</button>' +
        '<button type="button" class="icon-btn" data-act="reconvert" aria-label="Re-convert caption ' + (i + 1) + ' from Tanglish">↻ Tamil</button>' +
        '<button type="button" class="icon-btn danger" data-act="delete" aria-label="Delete caption ' + (i + 1) + '">✕</button>';
      meta.appendChild(actions);

      var ta = document.createElement('textarea');
      ta.value = cap.tamil;
      ta.rows = 2;
      ta.setAttribute('aria-label', 'Tamil caption ' + (i + 1) + ' (editable)');
      ta.addEventListener('input', function () {
        state.captions[i].tamil = ta.value;
        if (i === state.previewIndex) renderPreview();
      });
      ta.addEventListener('focus', function () {
        state.previewIndex = i;
        renderListSelection();
        renderPreview();
      });

      var tg = document.createElement('p');
      tg.className = 'caption-tanglish';
      tg.textContent = 'Tanglish: ' + cap.tanglish;

      actions.addEventListener('click', function (ev) {
        var btn = ev.target.closest('button[data-act]');
        if (!btn) return;
        var act = btn.getAttribute('data-act');
        if (act === 'preview') {
          state.previewIndex = i;
          renderListSelection();
          renderPreview();
          document.querySelector('.preview-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (act === 'reconvert') {
          state.captions[i].tamil = Tanglish.transliterate(state.captions[i].tanglish);
          render();
          toast('Caption ' + (i + 1) + ' Tamil marubadiyum convert panniyachu.');
        } else if (act === 'delete') {
          state.captions.splice(i, 1);
          if (state.previewIndex >= state.captions.length) {
            state.previewIndex = Math.max(0, state.captions.length - 1);
          }
          retime();
          render();
          toast('Caption delete panniyachu.');
        }
      });

      item.appendChild(meta);
      item.appendChild(ta);
      item.appendChild(tg);
      els.list.appendChild(item);
    });
  }

  function renderListSelection() {
    var items = els.list.querySelectorAll('.caption-item');
    items.forEach(function (el, i) {
      el.classList.toggle('selected', i === state.previewIndex);
    });
  }

  function highlightLastWord(text) {
    var parts = String(text).trim().split(/\s+/);
    if (parts.length < 2) return escapeHtml(text);
    var last = parts.pop();
    return escapeHtml(parts.join(' ')) +
      ' <span class="hl" style="--hl:' + state.highlight + '">' + escapeHtml(last) + '</span>';
  }

  function renderPreview() {
    var cap = state.captions[state.previewIndex];
    var text = cap
      ? (els.previewTanglish.checked ? cap.tanglish : (cap.tamil || cap.tanglish))
      : 'வணக்கம் நண்பா!';
    els.previewText.innerHTML = highlightLastWord(text || '…');
    els.previewText.style.fontSize = els.captionSize.value + 'px';
    els.previewBox.className = 'preview-caption ' + els.captionPosition.value +
      (els.captionBg.checked ? ' with-bg' : '');
    els.previewIndex.textContent = state.captions.length
      ? 'Caption ' + (state.previewIndex + 1) + ' / ' + state.captions.length +
        ' · ' + Captions.formatClock(cap.start) + ' → ' + Captions.formatClock(cap.end)
      : 'Caption 0 / 0';
  }

  function stepPreview(delta) {
    if (!state.captions.length) { toast('Mudhalla captions ready pannunga.'); return; }
    stopPlay();
    state.previewIndex =
      (state.previewIndex + delta + state.captions.length) % state.captions.length;
    renderListSelection();
    renderPreview();
  }

  function stopPlay() {
    state.playing = false;
    clearTimeout(state.playTimer);
    els.playBtn.textContent = '▶ Play preview';
  }

  function playPreview() {
    if (state.playing) { stopPlay(); return; }
    if (!state.captions.length) { toast('Mudhalla captions ready pannunga.'); return; }
    state.playing = true;
    els.playBtn.textContent = '⏸ Stop';
    if (state.previewIndex >= state.captions.length - 1) state.previewIndex = 0;
    var tick = function () {
      if (!state.playing) return;
      renderListSelection();
      renderPreview();
      var cap = state.captions[state.previewIndex];
      var wait = Math.max(500, (cap.duration || 2) * 1000);
      state.playTimer = setTimeout(function () {
        if (state.previewIndex >= state.captions.length - 1) { stopPlay(); return; }
        state.previewIndex += 1;
        tick();
      }, wait);
    };
    tick();
  }

  function download(filename, content, mime) {
    var blob = new Blob([content], { type: (mime || 'text/plain') + ';charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function copyText(text, label) {
    function done() { toast(label + ' copy panniyachu 📋'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { toast('Copy panna mudiyala — download use pannunga.'); }
      ta.remove();
    }
  }

  function shareExport(filename, content, mime) {
    var file = null;
    try { file = new File([content], filename, { type: mime || 'text/plain' }); }
    catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: filename })
        .catch(function () { /* user cancelled share sheet */ });
    } else if (navigator.share) {
      navigator.share({ title: filename, text: content })
        .catch(function () { copyText(content, 'SRT'); });
    } else {
      // No Web Share (older browser): download, copy as last resort.
      download(filename, content, mime);
      toast('Share support illa — file download aagudhu ⬇');
    }
  }

  function handleExport(kind) {
    if (!state.captions.length) {
      toast('Mudhalla captions ready pannunga, apram export pannunga.');
      return;
    }
    retime();
    renderStats();
    switch (kind) {
      case 'srt-tamil':
        download('tanglish-captions-tamil.srt', Captions.toSRT(state.captions, 'tamil'));
        toast('Tamil SRT download aagudhu ⬇');
        break;
      case 'srt-tanglish':
        download('tanglish-captions-tanglish.srt', Captions.toSRT(state.captions, 'tanglish'));
        toast('Tanglish SRT download aagudhu ⬇');
        break;
      case 'vtt-tamil':
        download('tanglish-captions-tamil.vtt', Captions.toVTT(state.captions, 'tamil'), 'text/vtt');
        toast('Tamil VTT download aagudhu ⬇');
        break;
      case 'txt-tamil':
        download('tanglish-captions.txt', Captions.toPlainText(state.captions, 'tamil'));
        toast('Caption text download aagudhu ⬇');
        break;
      case 'copy-tamil':
        copyText(Captions.toPlainText(state.captions, 'tamil'), 'Tamil captions');
        break;
      case 'copy-srt':
        copyText(Captions.toSRT(state.captions, 'tamil'), 'SRT');
        break;
      case 'share-srt':
        shareExport('tanglish-captions-tamil.srt',
          Captions.toSRT(state.captions, 'tamil'), 'text/plain');
        break;
    }
  }

  /* ---- events ---- */
  els.sampleBtn.addEventListener('click', function () {
    els.script.value = SAMPLE;
    convert();
  });
  els.convertBtn.addEventListener('click', convert);
  els.splitMode.addEventListener('change', function () {
    els.maxWordsField.hidden = els.splitMode.value !== 'words';
  });

  function setTimingMode(mode) {
    state.timingMode = mode;
    els.modeFixed.classList.toggle('active', mode === 'fixed');
    els.modeWps.classList.toggle('active', mode === 'wps');
    els.modeFixed.setAttribute('aria-pressed', mode === 'fixed');
    els.modeWps.setAttribute('aria-pressed', mode === 'wps');
    els.secondsField.hidden = mode !== 'fixed';
    els.wpsField.hidden = mode !== 'wps';
    retime();
    render();
  }
  els.modeFixed.addEventListener('click', function () { setTimingMode('fixed'); });
  els.modeWps.addEventListener('click', function () { setTimingMode('wps'); });

  [els.startAt, els.secondsPerCaption, els.wordsPerSecond, els.gapSeconds]
    .forEach(function (input) {
      input.addEventListener('input', function () { retime(); render(); });
    });

  els.addBtn.addEventListener('click', function () {
    state.captions.push({ tanglish: 'Pudhu caption', tamil: 'புது கேப்ஷன்' });
    state.previewIndex = state.captions.length - 1;
    retime();
    render();
    var areas = els.list.querySelectorAll('textarea');
    if (areas.length) areas[areas.length - 1].focus();
  });

  document.querySelectorAll('[data-export]').forEach(function (btn) {
    btn.addEventListener('click', function () { handleExport(btn.getAttribute('data-export')); });
  });

  els.prevBtn.addEventListener('click', function () { stepPreview(-1); });
  els.nextBtn.addEventListener('click', function () { stepPreview(1); });
  els.playBtn.addEventListener('click', playPreview);
  els.captionSize.addEventListener('input', renderPreview);
  els.captionPosition.addEventListener('change', renderPreview);
  els.captionBg.addEventListener('change', renderPreview);
  els.previewTanglish.addEventListener('change', renderPreview);

  document.querySelectorAll('.swatch').forEach(function (sw) {
    sw.addEventListener('click', function () {
      document.querySelectorAll('.swatch').forEach(function (s) { s.classList.remove('active'); });
      sw.classList.add('active');
      state.highlight = sw.getAttribute('data-color');
      renderPreview();
    });
  });

  /* ---- PWA: install prompt (Android/Chrome) + offline (Android + iOS) ---- */
  var deferredInstall = null;
  var installBtn = $('installBtn');
  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault();
    deferredInstall = ev;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      deferredInstall.userChoice.then(function () {
        deferredInstall = null;
        installBtn.hidden = true;
      });
    });
  }
  window.addEventListener('appinstalled', function () {
    deferredInstall = null;
    if (installBtn) installBtn.hidden = true;
    toast('App install aayiduchu 📱 Home screen-la irundhu open pannunga.');
  });

  if ('serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {
        /* offline cache unavailable — app still works online */
      });
    });
  }

  render();
})();
