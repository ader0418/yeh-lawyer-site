/* 網站轉換追蹤：GA4 與 Google Ads 共用的 Google 代碼。
   填入 GA_ID（G- 開頭）後才會載入並送出事件；留空時完全不動作。
   事件：line_click、phone_click、form_cta_click、service_click、situation_click、form_start、generate_lead。
   不傳送姓名、電話、LINE ID 或案情等個人資料。 */
(function () {
  var GA_ID = 'G-93JFHLW25H';   // GA4 評估 ID
  var ADS_ID = '';  // Google Ads 轉換 ID（選填），例如 'AW-XXXXXXXXX'

  // 本機預覽（localhost、127.0.0.1 或直接開啟檔案）不載入 GA、不送出事件，避免測試流量混入報表
  var LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  if (LOCAL) GA_ID = '';

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  if (GA_ID) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
    if (ADS_ID) gtag('config', ADS_ID);
  }

  // 供表單送出成功時呼叫：yyTrack('generate_lead', {form_name: 'consult'})
  window.yyTrack = function (name, params) {
    if (GA_ID) gtag('event', name, params || {});
    else if (LOCAL && window.console && console.debug) console.debug('[yyTrack]', name, params || {});
  };

  // 六個服務頁：從文章、首頁或其他頁面點進去時記為 service_click
  var SERVICE = /(?:^|\/)(corruption|securities-law|financial-crime|criminal-defense|corporate-governance|virtual-assets)\.html(?:[#?]|$)/;

  // 點擊 LINE、電話、表單、服務頁與情境導覽連結時送出事件；data-loc 標示連結所在位置
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var holder = a.closest('[data-loc]');
    var params = { link_url: href, location: holder ? holder.getAttribute('data-loc') : '', page_path: location.pathname };
    var svc = SERVICE.exec(href);
    if (/line\.me\//.test(href)) window.yyTrack('line_click', params);
    else if (/^tel:/.test(href)) window.yyTrack('phone_click', params);
    else if (/consult\.html|#(contact|quick-form)$/.test(href)) window.yyTrack('form_cta_click', params);
    else if (svc) { params.service = svc[1]; var hs = href.indexOf('#s-'); if (hs > -1) params.situation = href.slice(hs + 1); window.yyTrack('service_click', params); }
    else if (/^#s-/.test(href)) { params.situation = href.slice(1); window.yyTrack('situation_click', params); }
  }, true);

  // 第一次點進表單欄位時送出 form_start（每次載入頁面、每張表單只送一次）
  function bindForms() {
    ['qfForm', 'consultForm'].forEach(function (id) {
      var f = document.getElementById(id);
      if (!f) return;
      var sent = false;
      f.addEventListener('focusin', function () {
        if (sent) return;
        sent = true;
        window.yyTrack('form_start', { form_name: id === 'qfForm' ? 'home_quick' : 'consult', page_path: location.pathname });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindForms);
  else bindForms();
})();
