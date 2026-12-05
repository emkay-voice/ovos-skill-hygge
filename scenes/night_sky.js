// A starry night: the stars turning slowly round the pole star, twinkling,
// a shooting star now and then, and the moon as it is tonight.
SCENES.night_sky = () => {
  const stars = Array.from({ length: 1100 }, () => ({ a: Math.random() * Math.PI * 2, d: Math.sqrt(Math.random()) * 1.25,
                                                    m: Math.random() ** 2.5, seed: H.rnd(0, 50) }));
  let shooting = null;
  // the moon's age in days (0 new, about 14.8 full), from a known new moon
  const synodic = 29.530588853;
  const age = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % synodic + synodic) % synodic;
  const phase = age / synodic;                              // 0..1

  function moon(ctx, x, y, r) {
    H.glow(ctx, x, y, r * 5, 0.25 + 0.5 * (1 - Math.abs(phase - 0.5) * 2));
    ctx.fillStyle = "#1d2236";                              // the dark part, faintly seen
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    const bright = "#f2efe2";
    const waxing = phase < 0.5;
    const k = Math.cos(phase * 2 * Math.PI);                // 1 new, -1 full
    ctx.fillStyle = bright;
    ctx.beginPath();                                        // the lit half
    ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !waxing);
    ctx.fill();
    ctx.fillStyle = k > 0 ? "#1d2236" : bright;             // a crescent cuts in, a gibbous moon fills out
    ctx.beginPath();
    ctx.ellipse(x, y, r * Math.abs(k), r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(120,115,100,0.18)";               // a few seas
    if (k < 0.6) [[-0.3, -0.2, 0.22], [0.2, 0.25, 0.18], [0.25, -0.35, 0.12]].forEach(([dx, dy, rr]) => {
      ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2); ctx.fill();
    });
  }

  return {
    draw(ctx, w, h, t, dt) {
      const px = w * 0.62, py = h * 0.12, R = Math.max(w, h);
      H.sky(ctx, w, h, [[0, "#02040c"], [0.65, "#0a1330"], [1, "#16224a"]]);
      // the stars, turning a full round in a day (here: a little quicker)
      const turn = t * 0.004;
      stars.forEach(s => {
        const a = s.a + turn, x = px + Math.cos(a) * s.d * R, y = py + Math.sin(a) * s.d * R;
        if (x < -5 || x > w + 5 || y < -5 || y > h) return;
        const tw = 0.6 + 0.4 * Math.sin(t * (1 + s.seed % 3) + s.seed);
        ctx.fillStyle = `rgba(255,255,255,${(0.4 + s.m * 0.6) * tw})`;
        ctx.beginPath(); ctx.arc(x, y, 0.7 + s.m * 1.9, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = "#fff";                               // the pole star, which stays
      ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
      // a shooting star
      if (!shooting && Math.random() < 0.003) {
        shooting = { x: H.rnd(0.1, 0.9) * w, y: H.rnd(0.05, 0.4) * h, vx: H.rnd(-1, 1) * 500, vy: H.rnd(150, 300), life: 0 };
      }
      if (shooting) {
        const s = shooting;
        s.life += dt;
        const x = s.x + s.vx * s.life, y = s.y + s.vy * s.life, a = Math.max(0, 1 - s.life / 0.9);
        const g = ctx.createLinearGradient(x, y, x - s.vx * 0.15, y - s.vy * 0.15);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s.vx * 0.15, y - s.vy * 0.15); ctx.stroke();
        if (s.life > 0.9) shooting = null;
      }
      moon(ctx, w * 0.2, h * 0.24, Math.min(w, h) * 0.07);
      // hills and a tree against the sky
      ctx.fillStyle = "#03050b";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let k = 0; k <= 40; k++) {
        const x = k / 40 * w;
        ctx.lineTo(x, h * 0.84 - Math.sin(k * 0.35) * h * 0.04 - Math.sin(k * 0.13 + 1) * h * 0.05);
      }
      ctx.lineTo(w, h);
      ctx.fill();
      const tx = w * 0.8, ty = h * 0.8, th = h * 0.22;
      ctx.fillRect(tx - 3, ty - th * 0.2, 6, th * 0.25);
      for (let k = 0; k < 6; k++) {
        const y = ty - th * 0.15 - k * th * 0.14, half = th * (0.22 - k * 0.032);
        ctx.beginPath(); ctx.moveTo(tx - half, y); ctx.lineTo(tx, y - th * 0.24); ctx.lineTo(tx + half, y); ctx.fill();
      }
    },
  };
};
