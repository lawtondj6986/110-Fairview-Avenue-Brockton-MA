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
