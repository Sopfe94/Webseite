(function () {
  var CODE_HASH = 'b87a5db8584719141703f18d472cb63faff0e196afaa8fc1eaaa142652cfe37b';
  var FALLBACK_HASH = 604799945;
  function simpleHash(text) {
    var h = 0;
    for (var i = 0; i < text.length; i++) {
      h = ((h << 5) - h + text.charCodeAt(i)) | 0;
    }
    return h;
  }
  function normalize(text) {
    return text.replace(/[^0-9]/g, '');
  }
  function setUnlocked() {
    try { localStorage.setItem('ga_site_unlocked', '1'); } catch (e) {}
    document.body.classList.remove('gated');
    document.documentElement.classList.add('gate-unlocked');
  }
  async function unlock() {
    var input = document.getElementById('site-gate-input');
    var error = document.getElementById('site-gate-error');
    var value = normalize(input.value);
    try {
      if (!window.crypto || !window.crypto.subtle) throw new Error('no-subtle');
      var data = new TextEncoder().encode(value);
      var digest = await crypto.subtle.digest('SHA-256', data);
      var hash = Array.from(new Uint8Array(digest)).map(function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
      if (hash === CODE_HASH) {
        setUnlocked();
        error.textContent = '';
      } else {
        error.textContent = 'Falscher Code.';
        input.value = '';
        input.focus();
      }
    } catch (e) {
      if (simpleHash(value) === FALLBACK_HASH) {
        setUnlocked();
        error.textContent = '';
      } else {
        error.textContent = 'Falscher Code.';
        input.value = '';
        input.focus();
      }
    }
  }
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('site-gate-btn');
    var input = document.getElementById('site-gate-input');
    if (btn) btn.addEventListener('click', unlock);
    if (input) input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') unlock();
    });
  });
})();
