// A candle on the table, burning quietly. Blown out (PARAMS.blown): the
// flame goes, a curl of smoke rises and the room goes dark.
SCENES.candle = (p) => {
  return {
    draw(ctx, w, h, t) {
      const s = Math.min(w, h) / 600, x = w / 2, table = h * 0.8;
      const out = p.blown ? H.clamp(t / 0.6, 0, 1) : 0;    // 0 burning, 1 out
      const top = table - 210 * s;
      // the room, dark and warm
      H.sky(ctx, w, h, [[0, "#120b07"], [1, "#1e130b"]]);
      // the table
      ctx.fillStyle = "#3a2516";
      ctx.fillRect(0, table, w, h - table);
      ctx.fillStyle = "rgba(255,180,100,0.06)";
      ctx.fillRect(0, table, w, 3 * s);
      const strength = (1 - out) * (0.9 + 0.1 * H.wobble(t * 2, 1));
      H.glow(ctx, x, top - 40 * s, 420 * s, strength);
      // the light on the table
      if (strength > 0) {
        const g = ctx.createRadialGradient(x, table + 10 * s, 0, x, table + 10 * s, 260 * s);
        g.addColorStop(0, `rgba(255,170,90,${0.18 * strength})`);
        g.addColorStop(1, "rgba(255,170,90,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, table, w, h - table);
      }
      // the holder
      ctx.fillStyle = "#6b5a48";
      ctx.beginPath();
      ctx.ellipse(x, table - 6 * s, 90 * s, 18 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#857260";
      ctx.beginPath();
      ctx.ellipse(x, table - 12 * s, 70 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // the candle, lit from the flame above
      const cw = 46 * s;
      const body = ctx.createLinearGradient(x - cw, 0, x + cw, 0);
      body.addColorStop(0, "#d9cdb8");
      body.addColorStop(0.45, `rgb(${250 - out * 40},${238 - out * 40},${215 - out * 40})`);
      body.addColorStop(1, "#bfb39f");
      ctx.fillStyle = body;
      ctx.fillRect(x - cw, top, cw * 2, table - 12 * s - top);
      // a drip of wax
      ctx.beginPath();
      ctx.moveTo(x + cw * 0.5, top);
      ctx.quadraticCurveTo(x + cw * 0.62, top + 40 * s, x + cw * 0.55, top + 55 * s);
      ctx.arc(x + cw * 0.55, top + 55 * s, 5 * s, 0, Math.PI);
      ctx.quadraticCurveTo(x + cw * 0.4, top + 30 * s, x + cw * 0.3, top);
      ctx.fill();
      // the melted top
      ctx.fillStyle = `rgba(255,236,200,${0.9 - out * 0.4})`;
      ctx.beginPath();
      ctx.ellipse(x, top, cw, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      H.wick(ctx, x, top, 16 * s, out < 1);
      if (out < 1) {
        ctx.globalAlpha = 1 - out;
        H.flame(ctx, x + 1 * s, top - 13 * s, 88 * s * (1 - out * 0.7), t, 3);
        ctx.globalAlpha = 1;
      }
      if (p.blown) H.smoke(ctx, x + 1 * s, top - 16 * s, t, s);
    },
  };
};
