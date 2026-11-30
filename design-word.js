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

  // Size the word to fit its current font, so "+ product" slides closer for
  // narrow fonts and further away for wide ones. The CSS transition on
  // width makes the move smooth instead of a jump.
  function fit() {
    var probe = word.cloneNode(true);
    probe.removeAttribute("id");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    probe.style.width = "auto";
    probe.style.transition = "none";
    word.parentNode.appendChild(probe);
    var w = probe.getBoundingClientRect().width;
    probe.remove();
    word.style.width = Math.ceil(w) + "px";
  }

  function next() {
    i = (i + 1) % fonts.length;
    word.textContent = text;
    word.style.fontFamily = family(fonts[i]);
    fit();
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
    fit();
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
    fit();
    next();
    start();
  });

  word.addEventListener("mouseenter", function () { stop(); scramble(); });
  word.addEventListener("mousemove", function () { if (Math.random() < 0.15) scramble(); });
  word.addEventListener("mouseleave", function () { next(); start(); });
})();
