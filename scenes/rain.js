// Rain on the window pane: the lights outside blurred in the dusk, drops on
// the glass, and now and then one that runs down and leaves a trail.
SCENES.rain = () => {
  const lights = Array.from({ length: 34 }, () => ({ x: Math.random(), y: H.rnd(0.35, 0.95), r: H.rnd(14, 55),
                                                    c: [[255, 190, 110], [255, 220, 160], [255, 150, 90], [180, 200, 255]][Math.floor(Math.random() * 4)],
                                                    seed: H.rnd(0, 9) }));
  const drops = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), r: H.rnd(1, 4.5) }));
  const runners = [];
  const trails = [];

  function drop(ctx, x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(0.5, "rgba(200,210,230,0.18)");
    g.addColorStop(1, "rgba(20,25,40,0.45)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    draw(ctx, w, h, t, dt) {
      H.sky(ctx, w, h, [[0, "#1a2033"], [0.6, "#2b2a3a"], [1, "#3a2f33"]]);
      // the lights outside, out of focus
      lights.forEach(l => {
        const a = 0.25 + 0.08 * Math.sin(t * 0.5 + l.seed);
        const g = ctx.createRadialGradient(l.x * w, l.y * h, 0, l.x * w, l.y * h, l.r);
        g.addColorStop(0, `rgba(${l.c[0]},${l.c[1]},${l.c[2]},${a})`);
        g.addColorStop(0.7, `rgba(${l.c[0]},${l.c[1]},${l.c[2]},${a * 0.6})`);
        g.addColorStop(1, `rgba(${l.c[0]},${l.c[1]},${l.c[2]},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(l.x * w, l.y * h, l.r, 0, Math.PI * 2); ctx.fill();
      });
      // a faint mist on the glass
      ctx.fillStyle = "rgba(180,190,210,0.06)";
      ctx.fillRect(0, 0, w, h);
      // the trails the running drops leave, slowly drying
      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i];
        tr.age += dt;
        if (tr.age > 12) { trails.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(220,228,245,${0.12 * (1 - tr.age / 12)})`;
        ctx.lineWidth = tr.r * 1.2;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(tr.x, tr.y0); ctx.lineTo(tr.x2, tr.y1); ctx.stroke();
      }
      // drops that sit still, a new one now and then
      if (Math.random() < 0.3) drops[Math.floor(Math.random() * drops.length)] = { x: Math.random(), y: Math.random(), r: H.rnd(1, 4.5) };
      drops.forEach(d => drop(ctx, d.x * w, d.y * h, d.r));
      // a drop that grows heavy and runs
      if (runners.length < 5 && Math.random() < 0.02) runners.push({ x: Math.random() * w, y: Math.random() * h * 0.5, r: H.rnd(4, 7), v: 0, seed: H.rnd(0, 9) });
      for (let i = runners.length - 1; i >= 0; i--) {
        const rn = runners[i], y0 = rn.y, x0 = rn.x;
        rn.v = Math.min(160, rn.v + 60 * dt);
        rn.y += rn.v * dt * (Math.random() < 0.08 ? 0.1 : 1);       // it stops and starts
        rn.x += Math.sin(rn.y / 40 + rn.seed) * 0.5;
        trails.push({ x: x0, y0, x2: rn.x, y1: rn.y, r: rn.r * 0.6, age: 0 });
        drop(ctx, rn.x, rn.y, rn.r);
        if (rn.y > h + 10) runners.splice(i, 1);
      }
      if (trails.length > 900) trails.splice(0, trails.length - 900);
    },
  };
};
