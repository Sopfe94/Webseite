(function () {
  var unlocked = false;
  try {
    unlocked = localStorage.getItem('ga_site_unlocked') === '1';
  } catch (e) {}
  if (unlocked) {
    document.documentElement.classList.add('gate-unlocked');
    document.addEventListener('DOMContentLoaded', function () {
      document.body.classList.remove('gated');
    });
  }
})();
