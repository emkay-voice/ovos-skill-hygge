// The advent wreath: four candles in a ring of fir, as many lit as there have
// been Sundays in advent (PARAMS.advent). The first is the most burnt down.
SCENES.advent_wreath = (p) => {
  const lit = H.clamp(p.advent || 4, 1, 4);
  const needles = Array.from({ length: 900 }, () => ({ a: Math.random() * Math.PI * 2, r: H.rnd(0.78, 1.22),
                                                      len: H.rnd(10, 22), tilt: H.rnd(-0.9, 0.9),
                                                      c: ["#1d5230", "#24633a", "#2e7445", "#174528"][Math.floor(Math.random() * 4)] }));
  const berries = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * Math.PI * 2 + H.rnd(-0.1, 0.1), r: H.rnd(0.85, 1.15) }));
  return {
    draw(ctx, w, h, t) {
      const s = Math.min(w / 800, h / 600), cx = w / 2, cy = h * 0.66, R = 190 * s, tilt = 0.38;
      const out = p.blown ? H.clamp(t / 0.6, 0, 1) : 0;
      H.sky(ctx, w, h, [[0, "#120a06"], [1, "#24160c"]]);
      ctx.fillStyle = "#3a2516";
      ctx.fillRect(0, cy - 10 * s, w, h);
      const strength = (1 - out) * (0.6 + 0.12 * lit) * (0.92 + 0.08 * H.wobble(t * 2, 5));
      H.glow(ctx, cx, cy - 170 * s, 560 * s, strength);
      // the candles, back ones first; each in its place round the ring
      const candles = [0, 1, 2, 3].map(i => {
        const a = Math.PI * 0.39 + i * Math.PI / 2;            // round the ring, turned a little so none hides another
        return { i, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * tilt, back: Math.sin(a) < 0.5 };
      });
      const ring = (back) => needles.forEach(n => {
        const nb = Math.sin(n.a) < 0;
        if (nb !== back) return;
        const x = cx + Math.cos(n.a) * R * n.r, y = cy + Math.sin(n.a) * R * n.r * tilt;
        ctx.strokeStyle = n.c;
        ctx.lineWidth = 3.2 * s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(n.a + n.tilt + 1.4) * n.len * s, y + Math.sin(n.a + n.tilt + 1.4) * n.len * s * 0.6 - 6 * s);
        ctx.stroke();
      });
      const candle = (c) => {
        const burnt = c.i < lit ? (lit - c.i) * 22 * s : 0;          // lit earlier, burnt further
        const cw = 24 * s, bottom = c.y - 4 * s, top = bottom - 150 * s + burnt;
        const body = ctx.createLinearGradient(c.x - cw, 0, c.x + cw, 0);
        body.addColorStop(0, "#8f1418");
        body.addColorStop(0.45, "#d42a2f");
        body.addColorStop(1, "#7a1014");
        ctx.fillStyle = body;
        ctx.fillRect(c.x - cw, top, cw * 2, bottom - top);
        ctx.fillStyle = "#e8474b";
        ctx.beginPath(); ctx.ellipse(c.x, top, cw, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
        const on = c.i < lit && out < 1;
        H.wick(ctx, c.x, top, 11 * s, on);
        if (on) {
          ctx.globalAlpha = 1 - out;
          H.flame(ctx, c.x + 1 * s, top - 9 * s, 50 * s * (1 - out * 0.7), t, 20 + c.i * 3);
          ctx.globalAlpha = 1;
        }
        if (p.blown && c.i < lit) H.smoke(ctx, c.x + 1 * s, top - 12 * s, t - c.i * 0.25, s * 0.8);
      };
      // the ring itself, under the needles
      ctx.strokeStyle = "#123a22";
      ctx.lineWidth = 46 * s;
      ctx.beginPath(); ctx.ellipse(cx, cy, R, R * tilt, 0, 0, Math.PI * 2); ctx.stroke();
      ring(true);
      candles.filter(c => c.back).forEach(candle);
      ring(false);
      ctx.fillStyle = "#c4161c";
      berries.forEach(b => {
        const x = cx + Math.cos(b.a) * R * b.r, y = cy + Math.sin(b.a) * R * b.r * tilt - 4 * s;
        ctx.beginPath(); ctx.arc(x, y, 7 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath(); ctx.arc(x - 2 * s, y - 2 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#c4161c";
      });
      candles.filter(c => !c.back).forEach(candle);
    },
  };
};
