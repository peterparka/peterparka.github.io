// Playful "design" word in the header: swaps to a new font every 0.4 seconds.
// Hover it to scramble each letter into a different font.
(function () {
  var word = document.getElementById("design-word");
  if (!word) return;

  var fonts = [
    "Bungee", "Pacifico", "Rubik Glitch", "Monoton", "Shrikhand",
    "Fredoka", "Abril Fatface", "Caveat", "Righteous", "Lobster",
    "Rubik Mono One", "Playfair Display", "Space Mono", "Rubik Puddles",
    "Bebas Neue"
  ];
  var text = word.textContent;
  var base = getComputedStyle(word).fontFamily;
  var i = -1;
  var timer = null;

  function family(name) {
    return "'" + name + "', " + base;
  }

  // Reserve the width of the widest font so "+ product" doesn't jump around.
  function reserveWidth() {
    var probe = word.cloneNode(true);
    probe.removeAttribute("id");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    word.parentNode.appendChild(probe);
    var max = word.getBoundingClientRect().width;
    fonts.forEach(function (f) {
      probe.style.fontFamily = family(f);
      max = Math.max(max, probe.getBoundingClientRect().width);
    });
    probe.remove();
    word.style.minWidth = Math.ceil(max) + "px";
  }

  function next() {
    i = (i + 1) % fonts.length;
    word.textContent = text;
    word.style.fontFamily = family(fonts[i]);
  }

  function scramble() {
    word.innerHTML = "";
    text.split("").forEach(function (c) {
      var s = document.createElement("span");
      s.textContent = c;
      s.style.fontFamily = family(fonts[Math.floor(Math.random() * fonts.length)]);
      s.style.display = "inline-block";
      s.style.transform = "rotate(" + (Math.random() * 16 - 8) + "deg)";
      word.appendChild(s);
    });
  }

  function start() {
    stop();
    timer = setInterval(next, 400);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  // Respect people who turn off motion in their device settings.
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  // Ask the browser to download every font up front, then measure and start.
  Promise.all(fonts.map(function (f) {
    return document.fonts ? document.fonts.load("14px '" + f + "'").catch(function () {}) : null;
  })).then(function () { return ready; }).then(function () {
    reserveWidth();
    next();
    start();
  });

  word.addEventListener("mouseenter", function () { stop(); scramble(); });
  word.addEventListener("mousemove", function () { if (Math.random() < 0.15) scramble(); });
  word.addEventListener("mouseleave", function () { next(); start(); });
})();
