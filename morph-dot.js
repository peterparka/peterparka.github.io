// Small dot that slowly morphs circle -> triangle -> square -> pentagon -> hexagon -> circle,
// with a gradient that slowly drifts through colors.
(function () {
  var path = document.getElementById('morphPath');
  var stopA = document.getElementById('morphStopA');
  var stopB = document.getElementById('morphStopB');
  if (!path || !stopA || !stopB) return;

  var SAMPLES = 120;      // points around the outline
  var R = 40;             // size in viewBox units
  var HOLD = 1400;        // ms to rest on each shape
  var MORPH = 2200;       // ms to morph to the next shape
  var SHAPES = [0, 3, 4, 5, 6]; // 0 = circle, otherwise number of sides

  // Distance from center to the outline at angle `a` for a shape.
  // Polygons are scaled so every shape looks about the same size.
  function radiusAt(sides, a) {
    if (sides === 0) return R * 0.9;
    var seg = (2 * Math.PI) / sides;
    var local = ((a + Math.PI / 2) % seg + seg) % seg; // point a vertex straight up
    return R * Math.cos(Math.PI / sides) / Math.cos(local - seg / 2);
  }

  function ease(t) { // smooth in and out
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function buildPath(fromSides, toSides, t, spin) {
    var d = '';
    for (var i = 0; i < SAMPLES; i++) {
      var a = (i / SAMPLES) * Math.PI * 2;
      var r = radiusAt(fromSides, a) * (1 - t) + radiusAt(toSides, a) * t;
      var x = (r * Math.cos(a + spin)).toFixed(2);
      var y = (r * Math.sin(a + spin)).toFixed(2);
      d += (i === 0 ? 'M' : 'L') + x + ' ' + y;
    }
    return d + 'Z';
  }

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return; // keep the static circle

  var start = null;
  function frame(now) {
    if (start === null) start = now;
    var elapsed = now - start;
    var step = HOLD + MORPH;
    var index = Math.floor(elapsed / step);
    var within = elapsed - index * step;
    var t = within < HOLD ? 0 : ease((within - HOLD) / MORPH);

    var from = SHAPES[index % SHAPES.length];
    var to = SHAPES[(index + 1) % SHAPES.length];
    var spin = elapsed / 9000; // slow rotation

    path.setAttribute('d', buildPath(from, to, t, spin));

    var hue = (elapsed / 60) % 360; // full color loop about every 21 seconds
    stopA.setAttribute('stop-color', 'hsl(' + hue + ', 85%, 65%)');
    stopB.setAttribute('stop-color', 'hsl(' + ((hue + 80) % 360) + ', 80%, 58%)');

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
