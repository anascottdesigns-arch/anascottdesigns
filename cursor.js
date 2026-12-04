/* Custom cursor: a soft brown dot that grows into a wine ring over anything clickable,
   and turns into a magnifying lens over the name in the top left corner.
   Only runs with a mouse or trackpad, never on touch screens. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  document.documentElement.classList.add('has-cursor');

  var CLICKABLE = 'a, button, [role="button"], input, label, select, textarea, summary, [data-tip]';

  /* Magnifier, only for the name and title in the header */
  /* Magnifier only on the homepage, where the name isn't needed as a way back home */
  var brand = document.querySelector('.hero') ? document.querySelector('.brand') : null;
  var lens = null, inner = null, SCALE = 2.2, R = 60, PAD = 10;
  if (brand) {
    lens = document.createElement('div');
    lens.className = 'lens';
    lens.setAttribute('aria-hidden', 'true');
    inner = brand.cloneNode(true);
    inner.removeAttribute('href');
    inner.removeAttribute('aria-label');
    inner.classList.add('lens-inner');
    lens.appendChild(inner);
    document.body.appendChild(lens);
  }

  document.addEventListener('mousemove', function (e) {
    var x = e.clientX, y = e.clientY;
    dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    dot.classList.add('on');

    if (!brand) return;
    var r = brand.getBoundingClientRect();
    var inside = x >= r.left - PAD && x <= r.right + PAD && y >= r.top - PAD && y <= r.bottom + PAD;
    lens.classList.toggle('on', inside);
    dot.classList.toggle('hide', inside);
    if (inside) {
      lens.style.transform = 'translate3d(' + (x - R) + 'px,' + (y - R) + 'px,0)';
      inner.style.width = r.width + 'px';
      inner.style.transform = 'translate(' + (R - (x - r.left) * SCALE) + 'px,' + (R - (y - r.top) * SCALE) + 'px) scale(' + SCALE + ')';
    }
  });
  document.addEventListener('mouseover', function (e) {
    dot.classList.toggle('hover', !!(e.target.closest && e.target.closest(CLICKABLE)));
  });
  document.addEventListener('mousedown', function () { dot.classList.add('down'); });
  document.addEventListener('mouseup', function () { dot.classList.remove('down'); });
  document.documentElement.addEventListener('mouseleave', function () {
    dot.classList.remove('on');
    if (lens) lens.classList.remove('on');
  });
})();
