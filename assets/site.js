/* 全站共用互動：窄螢幕的導覽選單（開合、aria-expanded、Esc 關閉） */
(function () {
  var t = document.getElementById('navToggle'), l = document.getElementById('navlinks');
  if (!t || !l) return;
  function set(open) {
    l.classList.toggle('open', open);
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  t.addEventListener('click', function () { set(!l.classList.contains('open')); });
  l.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a')) set(false);
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && l.classList.contains('open')) { set(false); t.focus(); }
  });
})();
