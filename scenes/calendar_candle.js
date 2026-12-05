// The calendar candle (kalenderlys): numbered 1 to 24 for the days before
// Christmas, burnt down to today's number (PARAMS.day), with a sprig of
// fir and red berries at its foot.
SCENES.calendar_candle = (p) => {
  const day = H.clamp(p.day || 1, 1, 24);
  return {
    draw(ctx, w, h, t) {
      const s = Math.min(w / 500, h / 760), x = w / 2, table = h * 0.86;
      const out = p.blown ? H.clamp(t / 0.6, 0, 1) : 0;
      const step = 22 * s;                                 // a day of candle
      const foot = table - 14 * s, bottom = table - 40 * s, top = bottom - (25 - day) * step - 8 * s;
      H.sky(ctx, w, h, [[0, "#140c08"], [1, "#22150c"]]);
      ctx.fillStyle = "#3a2516";
      ctx.fillRect(0, table, w, h - table);
      const strength = (1 - out) * (0.9 + 0.1 * H.wobble(t * 2, 7));
      H.glow(ctx, x, top - 40 * s, 460 * s, strength);
      // the candle: white, with red numbers and lines
      const cw = 36 * s;
      const body = ctx.createLinearGradient(x - cw, 0, x + cw, 0);
      body.addColorStop(0, "#d9d2c4");
      body.addColorStop(0.45, "#fbf6ec");
      body.addColorStop(1, "#c5bdae");
      ctx.fillStyle = body;
      ctx.fillRect(x - cw, top, cw * 2, foot - top);
      ctx.fillStyle = "#b3202a";
      ctx.strokeStyle = "rgba(179,32,42,0.55)";
      ctx.lineWidth = 1.5 * s;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold ${Math.round(14 * s)}px Georgia, serif`;
      for (let d = day; d <= 24; d++) {
        const y = bottom - (25 - d) * step;               // the line under day d
        ctx.beginPath(); ctx.moveTo(x - cw, y + step); ctx.lineTo(x + cw, y + step); ctx.stroke();
        ctx.fillText(String(d), x, y + step / 2);
      }
      // the melted top
      ctx.fillStyle = "rgba(255,240,210,0.9)";
      ctx.beginPath();
      ctx.ellipse(x, top, cw, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      H.wick(ctx, x, top, 14 * s, out < 1);
      if (out < 1) {
        ctx.globalAlpha = 1 - out;
        H.flame(ctx, x + 1 * s, top - 11 * s, 62 * s * (1 - out * 0.7), t, 11);
        ctx.globalAlpha = 1;
      }
      if (p.blown) H.smoke(ctx, x + 1 * s, top - 14 * s, t, s);
      // fir and berries at the foot
      ctx.strokeStyle = "#1f5a33";
      ctx.lineWidth = 4 * s;
      ctx.lineCap = "round";
      for (let i = 0; i < 14; i++) {
        const a = Math.PI + (i / 13) * Math.PI, r = 70 * s + (i % 3) * 14 * s;
        const fx = x + Math.cos(a) * r * 1.2, fy = foot + 6 * s + Math.sin(a) * r * 0.25;
        ctx.beginPath(); ctx.moveTo(x + (fx - x) * 0.3, foot); ctx.lineTo(fx, fy); ctx.stroke();
        for (let k = 1; k < 5; k++) {
          const nx = x + (fx - x) * (0.3 + k * 0.16), ny = foot + (fy - foot) * (0.3 + k * 0.16);
          ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx - 6 * s, ny - 7 * s); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 6 * s, ny - 7 * s); ctx.stroke();
        }
      }
      ctx.fillStyle = "#c4161c";
      [[-50, -2], [-38, 6], [44, 0], [56, 8], [-62, 9]].forEach(([bx, by]) => {
        ctx.beginPath(); ctx.arc(x + bx * s, foot + by * s, 6 * s, 0, Math.PI * 2); ctx.fill();
      });
    },
  };
};
