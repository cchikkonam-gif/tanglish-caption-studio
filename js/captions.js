/*
 * Tanglish Caption Studio — caption splitting, timing and export formats.
 * Pure functions, no DOM. Browser: window.Captions. Node: module.exports.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Captions = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function cleanLines(text) {
    return String(text == null ? '' : text)
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
  }

  /* Split a script into caption strings.
     mode: 'lines' (one caption per line)
           'sentences' (split lines further on . ! ? …)
           'words' (chunk into maxWords per caption) */
  function splitScript(text, mode, maxWords) {
    var lines = cleanLines(text);
    if (mode === 'sentences') {
      var out = [];
      lines.forEach(function (line) {
        var parts = line.match(/[^.!?…]+[.!?…]*/g) || [line];
        parts.forEach(function (p) {
          var t = p.trim();
          if (t) out.push(t);
        });
      });
      return out;
    }
    if (mode === 'words') {
      var limit = Math.max(1, Math.min(20, parseInt(maxWords, 10) || 6));
      var chunks = [];
      lines.forEach(function (line) {
        var words = line.split(/\s+/).filter(Boolean);
        for (var i = 0; i < words.length; i += limit) {
          chunks.push(words.slice(i, i + limit).join(' '));
        }
      });
      return chunks;
    }
    return lines;
  }

  function wordCount(text) {
    var m = String(text || '').trim().match(/\S+/g);
    return m ? m.length : 0;
  }

  /* Parse "90", "1:30", "01:30.5" or "1:02:03" into seconds. NaN if invalid. */
  function parseTimeToSeconds(value) {
    if (typeof value === 'number') return value;
    var s = String(value == null ? '' : value).trim();
    if (!s) return 0;
    if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s);
    var parts = s.split(':');
    if (parts.length < 2 || parts.length > 3) return NaN;
    var nums = parts.map(function (p) { return parseFloat(p); });
    if (nums.some(function (n) { return isNaN(n) || n < 0; })) return NaN;
    if (parts.length === 2) return nums[0] * 60 + nums[1];
    return nums[0] * 3600 + nums[1] * 60 + nums[2];
  }

  function pad(n, len) {
    var s = String(n);
    while (s.length < (len || 2)) s = '0' + s;
    return s;
  }

  /* seconds -> "HH:MM:SS,mmm" (srt) or "HH:MM:SS.mmm" (vtt) */
  function formatTimestamp(seconds, separator) {
    var totalMs = Math.max(0, Math.round((Number(seconds) || 0) * 1000));
    var ms = totalMs % 1000;
    var totalSec = Math.floor(totalMs / 1000);
    var sec = totalSec % 60;
    var min = Math.floor(totalSec / 60) % 60;
    var hr = Math.floor(totalSec / 3600);
    return pad(hr) + ':' + pad(min) + ':' + pad(sec) + (separator || ',') + pad(ms, 3);
  }

  /* Short clock label for UI: "0:04.5" */
  function formatClock(seconds) {
    var s = Math.max(0, Number(seconds) || 0);
    var min = Math.floor(s / 60);
    var sec = s - min * 60;
    var secStr = sec < 10 ? '0' + sec.toFixed(1) : sec.toFixed(1);
    return min + ':' + secStr;
  }

  /* Assign start/end to caption objects [{tanglish, tamil}].
     options: { startAt (sec), mode: 'fixed'|'wps',
                secondsPerCaption, wordsPerSecond, gap (sec),
                minDuration, maxDuration }
     Returns new array with start, end, duration added. Input untouched. */
  function assignTimings(captions, options) {
    var opts = options || {};
    var startAt = Math.max(0, Number(opts.startAt) || 0);
    var gap = Math.max(0, Number(opts.gap == null ? 0.08 : opts.gap) || 0);
    var minD = Math.max(0.4, Number(opts.minDuration) || 1.2);
    var maxD = Math.max(minD, Number(opts.maxDuration) || 7);
    var cursor = startAt;

    return (captions || []).map(function (cap) {
      var duration;
      if (opts.mode === 'wps') {
        var wps = Math.max(0.5, Number(opts.wordsPerSecond) || 2.2);
        var words = Math.max(1, wordCount(cap.tanglish || cap.tamil || ''));
        duration = words / wps;
      } else {
        duration = Number(opts.secondsPerCaption) || 2.5;
      }
      duration = Math.min(maxD, Math.max(minD, duration));
      var start = cursor;
      var end = start + duration;
      cursor = end + gap;
      var copy = {};
      for (var k in cap) copy[k] = cap[k];
      copy.start = start;
      copy.end = end;
      copy.duration = duration;
      return copy;
    });
  }

  function captionText(cap, lang) {
    if (lang === 'tanglish') return String(cap.tanglish || '').trim();
    return String(cap.tamil || cap.tanglish || '').trim();
  }

  function toSRT(captions, lang) {
    return (captions || [])
      .filter(function (c) { return captionText(c, lang); })
      .map(function (c, i) {
        return (i + 1) + '\n' +
          formatTimestamp(c.start, ',') + ' --> ' + formatTimestamp(c.end, ',') + '\n' +
          captionText(c, lang);
      })
      .join('\n\n') + '\n';
  }

  function toVTT(captions, lang) {
    var body = (captions || [])
      .filter(function (c) { return captionText(c, lang); })
      .map(function (c) {
        return formatTimestamp(c.start, '.') + ' --> ' + formatTimestamp(c.end, '.') + '\n' +
          captionText(c, lang);
      })
      .join('\n\n');
    return 'WEBVTT\n\n' + body + '\n';
  }

  function toPlainText(captions, lang) {
    return (captions || [])
      .map(function (c) { return captionText(c, lang); })
      .filter(Boolean)
      .join('\n') + '\n';
  }

  return {
    splitScript: splitScript,
    wordCount: wordCount,
    parseTimeToSeconds: parseTimeToSeconds,
    formatTimestamp: formatTimestamp,
    formatClock: formatClock,
    assignTimings: assignTimings,
    toSRT: toSRT,
    toVTT: toVTT,
    toPlainText: toPlainText
  };
});
