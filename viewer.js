/* Findings list + screen viewer for the case studies.
   Click a finding (or use the arrows, arrow keys or a swipe) to show its screen. */
(function () {
  document.querySelectorAll('[data-viewer]').forEach(function (v) {
    var items = Array.prototype.slice.call(v.querySelectorAll('.v-item'));
    var frame = v.querySelector('.v-frame');
    var img = frame.querySelector('img');
    var count = v.querySelector('.v-count');
    var i = 0;

    // Preload every screen so switching is instant
    items.forEach(function (it) { var p = new Image(); p.src = it.getAttribute('data-img'); });

    function show(n, focus) {
      i = (n + items.length) % items.length;
      items.forEach(function (it, k) {
        it.classList.toggle('is-on', k === i);
        it.setAttribute('aria-selected', k === i ? 'true' : 'false');
        it.setAttribute('tabindex', k === i ? '0' : '-1');
      });
      var it = items[i], src = it.getAttribute('data-img');
      img.style.opacity = 0;
      var pre = new Image();
      pre.onload = function () {
        img.src = src; img.alt = it.getAttribute('data-alt');
        frame.scrollTop = 0;
        img.style.opacity = 1;
      };
      pre.src = src;
      frame.href = src;
      count.textContent = (i + 1) + ' of ' + items.length;
      if (focus) it.focus();
    }

    items.forEach(function (it, k) { it.addEventListener('click', function () { show(k); }); });
    v.querySelector('.v-prev').addEventListener('click', function () { show(i - 1); });
    v.querySelector('.v-next').addEventListener('click', function () { show(i + 1); });
    v.querySelector('.v-list').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show(i + 1, true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1, true); }
    });

    var x0 = null;
    frame.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    frame.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { show(dx < 0 ? i + 1 : i - 1); }
    });

    show(0);
  });
})();
