/*
 * MARGIN PROTOCOL｜Google Analytics 4（三個網站共用的一支檔案）
 * ------------------------------------------------------------
 * 門面頁、工作室官網（/studio/）、岔頁（/Off-Page/）都載入這一支：
 *   <script async src="https://margin-protocol.github.io/ga.js"></script>
 * 評估 ID 只要改下面 ID 那一行，三個網站會一起生效；
 * ID 還是 G-XXXXXXXXXX（或空白）的時候，什麼都不會做。
 *
 * 在 GA4 報表裡用「內容群組」就能分開看每個網站（工作室官網／岔頁／門面頁）。
 * 官網和岔頁切換頁面時，GA4 的「加強型評估」會自動記錄成一次瀏覽，不用另外寫。
 */
(function () {
  var ID = 'G-XXXXXXXXXX';

  if (!/^G-[A-Z0-9]{4,}$/.test(ID) || ID === 'G-XXXXXXXXXX') return;
  if (location.hostname !== 'margin-protocol.github.io') return; // 本機預覽不記錄

  var path = location.pathname.toLowerCase();
  var group =
    /^\/studio(\/|$)/.test(path) ? '工作室官網' :
    /^\/off-page(\/|$)/.test(path) ? '岔頁' :
    (path === '/' || path === '/index.html') ? '門面頁' : '其他作品';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  gtag('set', { content_group: group });
  gtag('config', ID);

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
})();
