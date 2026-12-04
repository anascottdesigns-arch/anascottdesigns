/* Case study extras:
   1. "On this page" bar that slides in after the intro and highlights the current section.
   2. Tooltips for the explorable diagrams (hover, focus or tap anything with data-tip). */
(function () {
  /* ---------- 1. On this page ---------- */
  var heads = Array.prototype.slice.call(document.querySelectorAll('.story section > h2[data-short]'));
  var hero = document.querySelector('.cs-hero');
  if (heads.length && hero) {
    var bar = document.createElement('nav');
    bar.className = 'toc';
    bar.setAttribute('aria-label', 'On this page');
    var inner = document.createElement('div');
    inner.className = 'toc-in';
    var lbl = document.createElement('span');
    lbl.className = 'toc-lbl';
    lbl.textContent = 'On this page';
    inner.appendChild(lbl);
    var links = heads.map(function (h) {
      var sec = h.parentElement;
      if (!sec.id) sec.id = h.getAttribute('data-short').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      var a = document.createElement('a');
      a.href = '#' + sec.id;
      a.textContent = h.getAttribute('data-short');
      inner.appendChild(a);
      return a;
    });
    var top = document.createElement('button');
    top.type = 'button';
    top.className = 'toc-top';
    top.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 11.5V2.5M3 6.5l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Back to top</span>';
    top.addEventListener('click', function () {
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    var row = document.createElement('div');
    row.className = 'wrap toc-row';
    inner.className = 'toc-in';
    row.appendChild(inner);
    row.appendChild(top);
    bar.appendChild(row);
    document.body.appendChild(bar);

    var setActive = function (k) {
      links.forEach(function (a, j) {
        var on = j === k;
        a.classList.toggle('on', on);
        if (on) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
      });
      var a = links[k];
      if (a && inner.scrollWidth > inner.clientWidth) {
        inner.scrollTo({ left: a.offsetLeft - inner.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
      }
    };
    var onScroll = function () {
      bar.classList.toggle('show', hero.getBoundingClientRect().bottom < 0);
      var k = 0;
      heads.forEach(function (h, j) { if (h.parentElement.getBoundingClientRect().top < 140) k = j; });
      setActive(k);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }


  /* ---------- 3. Mental model gaps: one at a time ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-gaps]'), function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('.gt'));
    var panels = Array.prototype.slice.call(box.querySelectorAll('.gp'));
    function pick(n, focus) {
      tabs.forEach(function (b, j) {
        b.classList.toggle('on', j === n);
        b.setAttribute('aria-selected', j === n ? 'true' : 'false');
        b.setAttribute('tabindex', j === n ? '0' : '-1');
      });
      panels.forEach(function (p, j) { p.hidden = j !== n; });
      if (focus) tabs[n].focus();
    }
    tabs.forEach(function (b, j) { b.addEventListener('click', function () { pick(j); }); });
    box.querySelector('.gtabs').addEventListener('keydown', function (e) {
      var n = tabs.indexOf(document.activeElement);
      if (n < 0) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); pick((n + 1) % tabs.length, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick((n + tabs.length - 1) % tabs.length, true); }
    });
    // Clicking a marked stage in the journey opens its gap
    Array.prototype.forEach.call(document.querySelectorAll('.stage[data-gap]'), function (st) {
      st.addEventListener('click', function () { pick(+st.getAttribute('data-gap')); });
    });
    pick(0);
  });

  /* ---------- 2. Diagram tooltips ---------- */
  var tips = document.querySelectorAll('[data-tip]');
  if (!tips.length) return;
  var tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);
  var current = null;

  function place(el) {
    var r = el.getBoundingClientRect();
    tip.style.left = '0px'; tip.style.top = '0px';
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var y = r.top - h - 10;
    tip.classList.toggle('below', y < 8);
    if (y < 8) y = r.bottom + 10;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function show(el) {
    current = el;
    tip.textContent = el.getAttribute('data-tip');
    tip.classList.add('on');
    place(el);
    el.classList.add('tip-on');
  }
  function hide() {
    if (current) current.classList.remove('tip-on');
    current = null;
    tip.classList.remove('on');
  }
  Array.prototype.forEach.call(tips, function (el) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    el.addEventListener('mouseenter', function () { show(el); });
    el.addEventListener('mouseleave', hide);
    el.addEventListener('focus', function () { show(el); });
    el.addEventListener('blur', hide);
    el.addEventListener('click', function (e) { e.stopPropagation(); if (current === el) { hide(); } else { show(el); } });
  });
  document.addEventListener('click', hide);
  window.addEventListener('scroll', function () { if (current) place(current); }, { passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
})();
