function bindUI(adjust, freeze) {
  const slider = document.getElementById("amount"),
    pause = document.getElementById("pause"),
    fold = document.getElementById("fold"),
    bar = document.getElementById("controls");
  let stop = false;
  slider.oninput = () => {
    adjust(+slider.value / 100);
    document.querySelector("output").textContent = slider.value + "%";
  };
  pause.onclick = () => {
    stop = !stop;
    freeze(stop);
    pause.title = stop ? "Retomar" : "Pausar";
    pause.setAttribute("aria-label", pause.title);
    pause.textContent = stop ? "▶" : "Ⅱ";
  };
  fold.onclick = () => {
    bar.hidden = !bar.hidden;
    fold.setAttribute("aria-expanded", String(!bar.hidden));
    fold.textContent = bar.hidden ? "⌃" : "⌄";
    fold.title = bar.hidden ? "Mostrar controles" : "Ocultar controles";
    fold.setAttribute("aria-label", fold.title);
  };
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === "Space" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      pause.click();
    }
    if (e.code === "KeyH") fold.click();
  });
}

// Drag to tilt a rotating geometric iris. Tap to change the blade alignment.
("use strict");
(() => {
  const canvas = document.querySelector("#view"),
    g = canvas.getContext("2d", { alpha: false });
  const { PI, sin, cos, abs, sqrt, floor, hypot, max, min, atan2 } = Math,
    TAU = PI * 2;
  const frac = (x) => x - floor(x),
    rnd = (i) => frac(sin(i * 391.37 + 4.17) * 49531),
    lim = (x, a = 0, b = 1) => max(a, min(b, x));
  const hue = (h, l = 65, a = 1) => "hsla(" + h + ",96%," + l + "%," + a + ")";
  const colors = ["#51eeff", "#8e79ff", "#ff5da7", "#ffd46e", "#83ffd1"];
  let X,
    Y,
    scale,
    t = 0,
    dt = 0,
    s = 0.5,
    px = 0,
    py = 0,
    mx = 0,
    my = 0,
    down = false,
    active = false,
    burst = 0,
    clicks = 0,
    paused = false,
    frame,
    last,
    age = 0;
  const keys = new Set(),
    state = {};
  function dot(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }

  function halo(x, y, r, c) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, "transparent");
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function spark(x, y, r, c) {
    halo(x, y, r * 4, c);
    dot(x, y, r, c);
    dot(x, y, r * 0.43, "white");
  }
  function poly(points, c, edge, w = 1) {
    g.beginPath();
    for (const [a, b] of points) g.lineTo(a, b);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    if (edge) {
      g.lineWidth = w;
      g.strokeStyle = edge;
      g.stroke();
    }
  }
  function sky(a = "#111337", b = "#020411") {
    let fill = g.createLinearGradient(0, -Y, 0, Y);
    fill.addColorStop(0, a);
    fill.addColorStop(1, b);
    g.fillStyle = fill;
    g.fillRect(-X, -Y, X * 2, Y * 2);
  }

  function text(str, x, y, size, c, align = "center", font = "monospace") {
    g.font = "bold " + size + "px " + font;
    g.textAlign = align;
    g.fillStyle = c;
    g.fillText(str, x, y);
  }
  function scene() {
    sky("#100626", "#050615");
    g.translate(px * 0.24, py * 0.25);
    const n = 4 + floor(s * 14);
    for (let i = 24; i >= 0; i--) {
      let r = 53 * 1.145 ** i,
        pts = [],
        a = t * 0.26 + i * 0.16 + 0.55 * sin(t + i * 0.19) + clicks * 0.27;
      for (let j = 0; j < n; j++) {
        let b = (j * TAU) / n + a;
        pts.push([r * cos(b), r * sin(b)]);
      }
      poly(pts, i % 2 ? "#100f25" : hue(240 + i * 2, 68 + i * 0.9), hue(277, 78), 1.4);
    }
    dot(0, 0, 39, "#070611");
    spark(0, 0, 9, "#d496ff");
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const d = min(devicePixelRatio || 1, 2, sqrt(3000000 / (w * h)));
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    scale = min(w, h) / 1000;
    X = w / (2 * scale);
    Y = h / (2 * scale);
    paint(0);
  }
  function paint(delta) {
    dt = delta;
    t += dt;
    age += dt;
    burst = max(0, burst - dt * 1.15);
    if (!down && age > 3) active = false;
    px += ((active ? mx : 0) - px) * (1 - Math.exp(-dt * 10));
    py += ((active ? my : 0) - py) * (1 - Math.exp(-dt * 10));
    g.save();
    g.setTransform(
      canvas.width / (2 * X),
      0,
      0,
      canvas.height / (2 * Y),
      canvas.width / 2,
      canvas.height / 2,
    );
    g.lineCap = "round";
    g.lineJoin = "round";
    scene();
    g.restore();
  }
  function tick(now) {
    if (now - last >= 15) {
      paint(min(0.05, (now - last) / 1000));
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function locate(e) {
    mx = e.clientX / scale - X;
    my = e.clientY / scale - Y;
    active = true;
    age = 0;
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    locate(e);
    down = true;
    burst = 1;
    clicks++;
  };
  canvas.onpointermove = locate;
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      () => {
        down = false;
      };
  window.addEventListener("blur", () => {
    down = false;
    keys.clear();
  });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("keydown", (e) => keys.add(e.key));
  window.addEventListener("keyup", (e) => keys.delete(e.key));
  window.addEventListener("resize", resize);
  bindUI(
    (value) => {
      s = value;
      if (paused) paint(0);
    },
    (stop) => {
      paused = stop;
      sync();
    },
  );
  resize();
  sync();
})();
