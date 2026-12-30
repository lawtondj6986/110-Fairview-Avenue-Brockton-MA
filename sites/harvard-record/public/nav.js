// Collapses the section list and the on-page contents on small screens. Without JavaScript both simply stay open.
// Loaded once after each list, so that it runs before the list is painted.
document.documentElement.classList.add('js');
if (matchMedia('(max-width: 61.99rem)').matches) {
  for (var id of ['site-nav', 'page-toc']) {
    var d = document.getElementById(id);
    if (d && !d.dataset.seen) d.removeAttribute('open');
    if (d) d.dataset.seen = '1';
  }
}
// A window that crosses the breakpoint after loading (zoom, a tablet turned on its side, a resized window):
// both lists open on a wide screen, where the section list has no button, and close again on a small one.
if (!window.navWatch) {
  window.navWatch = matchMedia('(max-width: 61.99rem)');
  var onCross = function (e) {
    for (var id of ['site-nav', 'page-toc']) {
      var d = document.getElementById(id);
      if (d) d.open = !e.matches;
    }
  };
  if (window.navWatch.addEventListener) window.navWatch.addEventListener('change', onCross);
  else window.navWatch.addListener(onCross);
}
