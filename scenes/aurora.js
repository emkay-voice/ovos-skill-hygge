// The northern lights: green and violet curtains moving slowly over a
// still lake, mirrored in the water.
SCENES.aurora = () => {
  const stars = Array.from({ length: 200 }, () => ({ x: Math.random(), y: Math.random() * 0.6, m: Math.random() ** 2, seed: H.rnd(0, 9) }));
  const bands = [
    { y: 0.16, amp: 0.08, len: 0.6, hue: [90, 255, 160], speed: 0.05, seed: 1 },
    { y: 0.26, amp: 0.06, len: 0.45, hue: [60, 220, 140], speed: 0.07, seed: 4 },
    { y: 0.1, amp: 0.06, len: 0.4, hue: [170, 110, 255], speed: 0.04, seed: 7 },
  ];

  function curtain(ctx, w, horizon, b, t, mirror) {
    const cols = 160;
    for (let i = 0; i < cols; i++) {
      const k = i / cols, x = Math.round(k * w), x1 = Math.round((i + 1) / cols * w);
      const base = (b.y + b.amp * Math.sin(k * 5 + t * b.speed * 6 + b.seed)
                    + b.amp * 0.5 * Math.sin(k * 11 - t * b.speed * 4 + b.seed)) * horizon;
      const bright = Math.max(0, 0.55 + 0.45 * Math.sin(k * 7 + t * b.speed * 9 + b.seed * 2)) *
                     (0.6 + 0.4 * Math.sin(t * 0.2 + b.seed));
      const len = b.len * horizon * (0.7 + 0.3 * Math.sin(k * 3 + t * 0.3));
      // mirrored: the curtain's foot nearest the shore, squeezed in the water
      const y0 = mirror ? horizon + Math.max(4, (horizon - base - len) * 0.4) : base;
      const y1 = mirror ? y0 + len * 0.45 : y0 + len;
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      const [r, gg, bb] = b.hue;
      g.addColorStop(0, `rgba(${r},${gg},${bb},0)`);
      g.addColorStop(0.25, `rgba(${r},${gg},${bb},${0.5 * bright * (mirror ? 0.35 : 1)})`);
      g.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x, Math.min(y0, y1), x1 - x, Math.abs(y1 - y0));
    }
  }

  return {
    draw(ctx, w, h, t) {
      const horizon = h * 0.7;
      H.sky(ctx, w, h, [[0, "#01030a"], [0.7, "#04122a"], [1, "#020814"]]);
      stars.forEach(s => {
        ctx.fillStyle = `rgba(255,255,255,${(0.2 + s.m * 0.7) * (0.7 + 0.3 * Math.sin(t + s.seed))})`;
        ctx.fillRect(s.x * w, s.y * horizon, 1 + s.m * 1.5, 1 + s.m * 1.5);
      });
      ctx.globalCompositeOperation = "lighter";
      bands.forEach(b => curtain(ctx, w, horizon, b, t, false));
      bands.forEach(b => curtain(ctx, w, horizon, b, t, true));
      ctx.globalCompositeOperation = "source-over";
      // the far shore: mountains, and their shadow on the water
      ctx.fillStyle = "#010307";
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      for (let k = 0; k <= 80; k++) {
        const x = k / 80 * w;
        const peak = Math.max(0, Math.sin(k * 0.09 + 0.8)) * 0.07 + Math.max(0, Math.sin(k * 0.23 + 2)) * 0.035
                     + Math.sin(k * 0.71) * 0.006 + 0.012;
        ctx.lineTo(x, horizon - peak * h);
      }
      ctx.lineTo(w, horizon);
      ctx.fill();
      // the water: dark, with a few slow ripples
      ctx.fillStyle = "rgba(2,8,20,0.35)";
      ctx.fillRect(0, horizon, w, h - horizon);
      ctx.strokeStyle = "rgba(140,220,190,0.06)";
      ctx.lineWidth = 1;
      for (let k = 0; k < 14; k++) {
        const y = horizon + 8 + k * (h - horizon) / 14, off = Math.sin(t * 0.4 + k) * 30;
        ctx.beginPath(); ctx.moveTo(w * 0.1 + off, y); ctx.lineTo(w * 0.9 + off, y); ctx.stroke();
      }
    },
  };
};
