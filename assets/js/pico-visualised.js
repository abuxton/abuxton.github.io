/*
 * Pico Visualised: step-through diagrams for one blog post.
 *
 * Markup (see _includes/pico-visualised/):
 *   <div class="pv" data-pv>
 *     <div class="pv-figure"> <svg> ... </svg> </div>
 *     <ol class="pv-steps"> <li>...</li> ... </ol>
 *   </div>
 *
 * SVG elements can carry:
 *   data-show="3"    visible on step 3 only
 *   data-show="3-"   visible from step 3 onwards
 *   data-show="2-4"  visible on steps 2 to 4
 *   data-hl="..."    same syntax, adds the class pv-hl (highlight)
 *
 * Without JavaScript every step and every SVG element shows, so the page
 * still reads as an ordered list with a full diagram.
 */
(function () {
  'use strict';

  function inSpec(spec, n) {
    return spec.split(',').some(function (part) {
      part = part.trim();
      if (!part) return false;
      var m = part.match(/^(\d+)(-)?(\d+)?$/);
      if (!m) return false;
      var lo = parseInt(m[1], 10);
      if (!m[2]) return n === lo;
      var hi = m[3] ? parseInt(m[3], 10) : Infinity;
      return n >= lo && n <= hi;
    });
  }

  function setup(root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll('.pv-steps > li'));
    if (!steps.length) return;
    var shows = root.querySelectorAll('[data-show]');
    var hls = root.querySelectorAll('[data-hl]');
    var current = 1;

    var bar = document.createElement('div');
    bar.className = 'pv-controls';
    bar.innerHTML =
      '<button type="button" class="pv-back" aria-label="Previous step">&larr; Back</button>' +
      '<span class="pv-count" aria-live="polite"></span>' +
      '<button type="button" class="pv-next" aria-label="Next step">Next &rarr;</button>';
    var list = root.querySelector('.pv-steps');
    list.parentNode.insertBefore(bar, list);

    var back = bar.querySelector('.pv-back');
    var next = bar.querySelector('.pv-next');
    var count = bar.querySelector('.pv-count');

    function render() {
      steps.forEach(function (li, i) {
        li.hidden = i + 1 !== current;
      });
      Array.prototype.forEach.call(shows, function (el) {
        el.classList.toggle('pv-off', !inSpec(el.getAttribute('data-show'), current));
      });
      Array.prototype.forEach.call(hls, function (el) {
        el.classList.toggle('pv-hl', inSpec(el.getAttribute('data-hl'), current));
      });
      count.textContent = 'Step ' + current + ' of ' + steps.length;
      back.disabled = current === 1;
      next.disabled = current === steps.length;
      root.setAttribute('data-step', String(current));
    }

    back.addEventListener('click', function () {
      if (current > 1) { current -= 1; render(); }
    });
    next.addEventListener('click', function () {
      if (current < steps.length) { current += 1; render(); }
    });
    root.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' && current < steps.length) { current += 1; render(); e.preventDefault(); }
      if (e.key === 'ArrowLeft' && current > 1) { current -= 1; render(); e.preventDefault(); }
    });

    root.classList.add('pv-js');
    render();
  }

  // Resistor slider for the circuit chapter: I = (3.3 - 2.0) / R.
  function setupSlider(root) {
    var input = root.querySelector('input[type=range]');
    var values = (root.getAttribute('data-values') || '100').split(',').map(Number);
    var rOut = root.querySelector('.pv-r');
    var iOut = root.querySelector('.pv-i');
    var glow = root.querySelectorAll('.pv-glow');
    var flow = root.querySelectorAll('.pv-flow');
    var ref = 1.3 / 100; // the Day 2 kit: 100 ohms, about 13 mA

    function update() {
      var r = values[parseInt(input.value, 10)] || values[0];
      var amps = 1.3 / r;
      var ratio = Math.min(amps / ref, 1);
      rOut.textContent = r >= 1000 ? (r / 1000) + ' k\u03a9' : r + ' \u03a9';
      iOut.textContent = (amps * 1000).toFixed(1) + ' mA';
      Array.prototype.forEach.call(glow, function (el) {
        el.style.opacity = (0.04 + 0.5 * ratio).toFixed(2);
      });
      Array.prototype.forEach.call(flow, function (el) {
        el.style.animationDuration = (1.2 / Math.max(ratio, 0.05)).toFixed(2) + 's';
      });
      input.setAttribute('aria-valuetext', rOut.textContent + ', ' + iOut.textContent);
    }

    input.min = 0;
    input.max = values.length - 1;
    input.addEventListener('input', update);
    root.classList.add('pv-js');
    update();
  }

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-pv]'), setup);
    Array.prototype.forEach.call(document.querySelectorAll('[data-pv-slider]'), setupSlider);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
