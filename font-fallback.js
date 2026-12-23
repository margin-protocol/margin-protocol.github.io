// 補字：各站的字型檔只收了站上用得到的字（這個 repo 的 tools/build-fonts.py）。
// 之後加的內容、訪客自己打的字，如果有沒收到的，發現的時候才去 Google Fonts 拿同一套字型補上，不會混到系統字型。
// 平常不連過去：那份樣式表有好幾百條規則，光是讀就要花時間。
// 用法：<script defer src="/font-fallback.js" data-fonts="Noto+Serif+TC:wght@400;600"></script>（多種字型用 &family= 接）
(function () {
  var fonts = document.currentScript.dataset.fonts;
  function cjk(c) { return (c > 0x3000 && c <= 0x9fff) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xff00 && c <= 0xffef) || (c >= 0x20000 && c <= 0x3ffff); }
  function watch() {
    var have = {}; // 每種字型收了哪些字
    document.fonts.forEach(function (face) {
      var name = face.family.replace(/["']/g, ''), set = have[name] = have[name] || new Set();
      face.unicodeRange.split(',').forEach(function (part) {
        var ends = part.trim().slice(2).split('-'), a = parseInt(ends[0], 16), b = parseInt(ends[1] || ends[0], 16);
        if (b - a < 4000) for (var c = a; c <= b; c++) set.add(c);
      });
    });
    var sets = Object.keys(have).map(function (k) { return have[k]; }).filter(function (s) { return Array.from(s).some(cjk); }); // 只有英文的字型不算
    if (!sets.length) return;
    function missing(text) { return Array.from(text || '').some(function (ch) { var c = ch.codePointAt(0); return cjk(c) && !sets.every(function (s) { return s.has(c); }); }); }
    function typed(e) { if (missing(e.target.value)) fill(); }
    var watcher = new MutationObserver(function (list) {
      if (list.some(function (m) { return m.type === 'characterData' ? missing(m.target.data) : Array.from(m.addedNodes).some(function (n) { return missing(n.textContent); }); })) fill();
    });
    function fill() {
      watcher.disconnect(); removeEventListener('input', typed); document.fonts.removeEventListener('loadingerror', fill);
      var link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'https://fonts.googleapis.com/css2?family=' + fonts + '&display=swap';
      document.head.prepend(link); // 放最前面：兩邊都有的字，用站上自己的檔案
    }
    var words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), text = '';
    while (words.nextNode()) if (!/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(words.currentNode.parentNode.nodeName)) text += words.currentNode.data;
    if (missing(text) || Array.from(document.fonts).some(function (f) { return f.status === 'error'; })) return fill();
    watcher.observe(document.body, { subtree: true, childList: true, characterData: true });
    addEventListener('input', typed);
    document.fonts.addEventListener('loadingerror', fill); // 剛好換版、舊的字型檔已經不在了：也去 Google 補
  }
  function start() { if (window.requestIdleCallback) requestIdleCallback(watch, { timeout: 3000 }); else setTimeout(watch, 500); }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
