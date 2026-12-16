(() => {
  const canvas = document.createElement('canvas');
  canvas.className = 'backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, nodes = [], edges = [], shown = 0;

  function build() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cell = width < 760 ? 150 : 210;
    nodes = [];
    for (let x = cell / 2; x < width + cell / 2; x += cell) {
      for (let y = cell / 2; y < height + cell / 2; y += cell) {
        nodes.push({ x: x + (random() - 0.5) * cell * 0.6, y: y + (random() - 0.5) * cell * 0.6 });
      }
    }
    // The search starts at the top left; each node's order is its distance from there.
    const far = Math.hypot(width, height);
    nodes.forEach(n => n.order = Math.hypot(n.x, n.y) / far);
    edges = [];
    nodes.forEach((a, i) => nodes.slice(i + 1).forEach(b => {
      if (Math.hypot(a.x - b.x, a.y - b.y) < cell * 1.25) {
        const [from, to] = a.order < b.order ? [a, b] : [b, a];
        edges.push({ from, to, offset: random() });
      }
    }));
  }

  function progress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
  }

  function line(a, x, y, color) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw(time) {
    shown = still.matches ? progress() : shown + (progress() - shown) * 0.08;
    const reach = 0.25 + shown * 0.85;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;

    edges.forEach(({ from, to, offset }) => {
      line(from, to.x, to.y, 'rgba(160, 163, 170, .065)');
      const grown = Math.min(Math.max((reach - from.order) / 0.12, 0), 1);
      if (!grown) return;
      const dx = to.x - from.x, dy = to.y - from.y;
      line(from, from.x + dx * grown, from.y + dy * grown, 'rgba(170, 173, 180, .14)');
      if (still.matches) return;
      // White marks the moving parts: the growing tip and a few travelling pulses.
      if (grown < 1) dot(from.x + dx * grown, from.y + dy * grown, 2, 'rgba(255, 255, 255, .5)');
      else if (offset < 0.3) {
        const k = (time / 4000 + offset * 3) % 1;
        dot(from.x + dx * k, from.y + dy * k, 1.6, `rgba(255, 255, 255, ${0.42 * Math.sin(k * Math.PI)})`);
      }
    });

    nodes.forEach(n => {
      const reached = n.order < reach;
      dot(n.x, n.y, reached ? 3 : 2.2, reached ? 'rgba(180, 183, 190, .3)' : 'rgba(160, 163, 170, .13)');
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    // Phone toolbars change the height while scrolling; only rebuild on real changes.
    if (canvas.clientWidth !== width || Math.abs(canvas.clientHeight - height) > 120) build();
  });
  build();
  requestAnimationFrame(draw);
})();
