// kab_hero_1 (2026-12-21): exposure event and the arm on the Play referrer, so installs split by arm; remove when the test settles.
(function () {
  var arm = document.documentElement.getAttribute('data-kab-arm');
  if (arm !== 'new' && arm !== 'control') return;
  var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/-/g, '_');
  try { gtag('event', 'experiment_exposure', { exp_name: 'kab_hero_1', exp_arm: arm, exp_surface: 'hi_' + page }); } catch (e) {}
  document.querySelectorAll('a[href*="play.google.com"]').forEach(function (a) {
    try {
      var u = new URL(a.href);
      var r = new URLSearchParams(u.searchParams.get('referrer') || '');
      r.set('utm_content', (r.get('utm_content') || 'hi_' + page) + '_kh1_' + arm);
      u.searchParams.set('referrer', r.toString());
      a.href = u.toString();
    } catch (e) {}
  });
})();
