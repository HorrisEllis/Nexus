'use strict';
window.WarpModules = window.WarpModules || {};

window.WarpModules.networkBackground = (function () {
  function init() {
    const canvas = document.getElementById('network-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width, height, nodes, edges;
    const colors = ['#4FE3C1', '#FF5DA2', '#FFC857', '#9D7BFF'];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function buildGraph() {
      const count = Math.max(14, Math.floor((width * height) / 90000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        r: 2 + Math.random() * 2,
      }));
      edges = [];
      for (let i = 0; i < nodes.length; i++) {
        // connect each node to its ~2 nearest neighbors — a real, if simple, graph
        const distances = nodes
          .map((n, j) => (j === i ? null : { j, d: Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y) }))
          .filter(Boolean)
          .sort((a, b) => a.d - b.d)
          .slice(0, 2);
        for (const { j } of distances) {
          if (!edges.some((e) => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i))) {
            edges.push([i, j, colors[Math.floor(Math.random() * colors.length)], Math.random()]);
          }
        }
      }
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      for (const n of nodes) {
        if (!reduceMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }

      for (const [i, j, color, phase] of edges) {
        const a = nodes[i], b = nodes[j];
        ctx.strokeStyle = color + '33'; // low-alpha line
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // a traveling particle — an "Effect" moving along this edge
        const t = reduceMotion ? phase : (phase + performance.now() / 3000) % 1;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const n of nodes) {
        ctx.fillStyle = '#F5F2FF55';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) requestAnimationFrame(step);
    }

    window.addEventListener('resize', () => { resize(); buildGraph(); });
    resize();
    buildGraph();
    step();
  }

  return { init };
})();
