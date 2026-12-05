// Snow falling over a little street at night, warm light in the windows,
// slowly settling on the ground. Before Christmas, Father Christmas flies by
// now and then with his sleigh; after Christmas a snowman stands in the
// street and a reindeer wanders past.
SCENES.snow = (p) => {
  const flakes = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), z: H.rnd(0.3, 1), seed: H.rnd(0, 50) }));
  const houses = [];
  let x = -0.02;
  while (x < 1.05) {
    const wd = H.rnd(0.09, 0.16);
    houses.push({ x, w: wd, h: H.rnd(0.12, 0.2), roof: H.rnd(0.05, 0.09), windows: Math.random() });
    x += wd + H.rnd(0.005, 0.03);
  }
  const lit = houses.map(() => Array.from({ length: 6 }, () => Math.random() < 0.55));
  let ground = 0;
  let sleigh = null, nextSleigh = H.rnd(15, 40);

  // Father Christmas: a dark shape against the sky - four reindeer, the
  // sleigh with him in it, the lantern glowing - flying right to left
  function flyBy(ctx, x, y, s, t) {
    ctx.fillStyle = "#070b18";
    ctx.strokeStyle = "#070b18";
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const rx = x + i * 46 * s, ry = y + Math.sin(t * 6 + i * 0.9) * 3 * s, leg = Math.sin(t * 9 + i) * 5 * s;
      ctx.beginPath(); ctx.ellipse(rx, ry, 15 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();       // body
      ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(rx - 11 * s, ry - 2 * s); ctx.lineTo(rx - 17 * s, ry - 11 * s); ctx.stroke();   // neck
      ctx.beginPath(); ctx.ellipse(rx - 20 * s, ry - 12 * s, 5 * s, 3 * s, -0.3, 0, Math.PI * 2); ctx.fill();    // head
      ctx.lineWidth = 1.6 * s;                                                                     // antlers
      ctx.beginPath(); ctx.moveTo(rx - 18 * s, ry - 15 * s); ctx.lineTo(rx - 14 * s, ry - 24 * s);
      ctx.moveTo(rx - 16 * s, ry - 19 * s); ctx.lineTo(rx - 11 * s, ry - 21 * s); ctx.stroke();
      ctx.lineWidth = 2.4 * s;                                                                     // legs, galloping
      ctx.beginPath();
      ctx.moveTo(rx - 9 * s, ry + 3 * s); ctx.lineTo(rx - 14 * s - leg, ry + 13 * s);
      ctx.moveTo(rx + 9 * s, ry + 3 * s); ctx.lineTo(rx + 14 * s + leg, ry + 12 * s);
      ctx.stroke();
    }
    // the reins, and the sleigh behind the last reindeer
    const sx = x + 4 * 46 * s + 20 * s, sy = y + 4 * s;
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(x - 6 * s, y); ctx.lineTo(sx - 10 * s, sy - 10 * s); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx - 18 * s, sy + 12 * s);                     // the runner, curled at the front
    ctx.quadraticCurveTo(sx - 30 * s, sy + 12 * s, sx - 26 * s, sy + 2 * s);
    ctx.moveTo(sx - 18 * s, sy + 12 * s); ctx.lineTo(sx + 34 * s, sy + 12 * s);
    ctx.stroke();
    ctx.beginPath();                                          // the sleigh's body
    ctx.moveTo(sx - 16 * s, sy - 4 * s); ctx.quadraticCurveTo(sx - 10 * s, sy + 9 * s, sx + 4 * s, sy + 9 * s);
    ctx.lineTo(sx + 30 * s, sy + 9 * s); ctx.lineTo(sx + 34 * s, sy - 12 * s); ctx.lineTo(sx + 20 * s, sy - 6 * s);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 8 * s, sy - 10 * s, 8 * s, 0, Math.PI * 2); ctx.fill();          // him, round
    ctx.beginPath(); ctx.moveTo(sx + 2 * s, sy - 18 * s); ctx.lineTo(sx + 14 * s, sy - 18 * s);    // his cap
    ctx.lineTo(sx + 18 * s, sy - 26 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 24 * s, sy - 8 * s, 7 * s, 0, Math.PI * 2); ctx.fill();          // the sack
    H.glow(ctx, sx - 18 * s, sy - 2 * s, 26 * s, 0.9);                                              // the lantern
    ctx.fillStyle = "#ffd27a";
    ctx.beginPath(); ctx.arc(sx - 18 * s, sy - 2 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  }

  // after Christmas: a snowman with a carrot nose, a hat and a scarf
  function snowman(ctx, x, y, s, t) {
    ctx.fillStyle = "#eef2fa";
    [[0, 0, 34], [0, -52, 25], [0, -90, 18]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#1a1a1a";                               // hat, eyes, buttons
    ctx.fillRect(x - 17 * s, y - 108 * s, 34 * s, 5 * s);
    ctx.fillRect(x - 11 * s, y - 132 * s, 22 * s, 25 * s);
    [[-6, -94], [6, -94], [0, -60], [0, -46], [0, -32]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#f07a1a";                               // the carrot
    ctx.beginPath(); ctx.moveTo(x, y - 89 * s); ctx.lineTo(x + 20 * s, y - 86 * s); ctx.lineTo(x, y - 84 * s); ctx.fill();
    ctx.fillStyle = "#c62828";                               // the scarf, its end lifting in the wind
    ctx.fillRect(x - 19 * s, y - 75 * s, 38 * s, 8 * s);
    ctx.beginPath();
    ctx.moveTo(x + 8 * s, y - 70 * s); ctx.lineTo(x + 18 * s + Math.sin(t * 1.3) * 3 * s, y - 48 * s);
    ctx.lineTo(x + 10 * s, y - 47 * s); ctx.lineTo(x + 2 * s, y - 68 * s); ctx.fill();
    ctx.strokeStyle = "#4e342e";                             // twig arms
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(x - 22 * s, y - 55 * s); ctx.lineTo(x - 52 * s, y - 72 * s);
    ctx.moveTo(x + 22 * s, y - 55 * s); ctx.lineTo(x + 50 * s, y - 76 * s); ctx.stroke();
  }

  // after Christmas: a reindeer wandering along the street
  function reindeer(ctx, x, y, s, t, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = "#6d4c35";
    ctx.strokeStyle = "#5a3d2a";
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(0, -34 * s, 26 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();     // body
    ctx.lineWidth = 5 * s;
    const step = Math.sin(t * 4) * 6 * s;
    ctx.beginPath();                                          // legs, walking
    ctx.moveTo(-17 * s, -26 * s); ctx.lineTo(-19 * s + step, 0);
    ctx.moveTo(-10 * s, -26 * s); ctx.lineTo(-8 * s - step, 0);
    ctx.moveTo(14 * s, -26 * s); ctx.lineTo(12 * s - step, 0);
    ctx.moveTo(20 * s, -26 * s); ctx.lineTo(22 * s + step, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20 * s, -40 * s); ctx.lineTo(-30 * s, -58 * s); ctx.stroke();  // neck
    ctx.beginPath(); ctx.ellipse(-34 * s, -60 * s, 10 * s, 6 * s, -0.25, 0, Math.PI * 2); ctx.fill(); // head
    ctx.fillStyle = "#2b1d14";
    ctx.beginPath(); ctx.arc(-43 * s, -58 * s, 3 * s, 0, Math.PI * 2); ctx.fill();           // a plain dark nose
    ctx.fillStyle = "#f2e6d0";                               // white tail
    ctx.beginPath(); ctx.arc(26 * s, -38 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#cbb89a";                             // antlers
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(-30 * s, -65 * s); ctx.lineTo(-24 * s, -84 * s); ctx.lineTo(-16 * s, -90 * s);
    ctx.moveTo(-26 * s, -77 * s); ctx.lineTo(-18 * s, -78 * s);
    ctx.moveTo(-34 * s, -66 * s); ctx.lineTo(-38 * s, -84 * s); ctx.lineTo(-46 * s, -88 * s);
    ctx.stroke();
    ctx.restore();
  }
  let walker = null, nextWalker = H.rnd(20, 50);
  const snowmanAt = H.rnd(0.15, 0.8);

  return {
    draw(ctx, w, h, t, dt) {
      const base = h * 0.86;
      H.sky(ctx, w, h, [[0, "#0b1530"], [0.7, "#1c2a4a"], [1, "#2a3656"]]);
      // the houses: dark shapes, snow on the roofs, warm windows
      houses.forEach((hs, i) => {
        const x0 = hs.x * w, x1 = x0 + hs.w * w, top = base - hs.h * h, peak = top - hs.roof * h;
        ctx.fillStyle = "#121a2c";
        ctx.beginPath();
        ctx.moveTo(x0, base); ctx.lineTo(x0, top); ctx.lineTo((x0 + x1) / 2, peak); ctx.lineTo(x1, top); ctx.lineTo(x1, base);
        ctx.fill();
        ctx.strokeStyle = "#e8eef8";
        ctx.lineWidth = 5;
        ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(x0 - 3, top + 2); ctx.lineTo((x0 + x1) / 2, peak); ctx.lineTo(x1 + 3, top + 2); ctx.stroke();
        const ww = hs.w * w / 5, wh = hs.h * h / 4;
        lit[i].forEach((on, k) => {
          const col = k % 3, row = Math.floor(k / 3);
          const wx = x0 + ww * (0.7 + col * 1.5), wy = top + wh * (0.6 + row * 1.6);
          ctx.fillStyle = on ? `rgba(255,${190 + Math.round(10 * Math.sin(t + k + i))},110,0.9)` : "#1b2438";
          ctx.fillRect(wx, wy, ww * 0.8, wh * 0.9);
          if (on) H.glow(ctx, wx + ww * 0.4, wy + wh * 0.45, ww * 2.2, 0.5);
        });
      });
      // Father Christmas, once in a while - only before Christmas
      nextSleigh -= dt;
      if (p.christmas && !sleigh && nextSleigh <= 0) sleigh = { x: w + 40, y: H.rnd(0.12, 0.34) * h };
      if (sleigh) {
        const s = Math.min(1.4, Math.max(0.6, w / 900));
        sleigh.x -= w / 14 * dt;                              // across the sky in some 15 seconds
        sleigh.y -= 4 * dt;                                   // climbing a little
        flyBy(ctx, sleigh.x, sleigh.y, s, t);
        if (sleigh.x < -320 * s) { sleigh = null; nextSleigh = H.rnd(90, 240); }
      }
      // the ground, and the snow that has settled on it
      ground = Math.min(h * 0.05, ground + dt * 0.4);
      ctx.fillStyle = "#dfe6f2";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, base - ground);
      for (let k = 0; k <= 20; k++) ctx.lineTo(k / 20 * w, base - ground - Math.sin(k * 1.7) * 4);
      ctx.lineTo(w, h);
      ctx.fill();
      ctx.fillStyle = "#cdd6e6";
      ctx.fillRect(0, base + 10, w, h);
      // after Christmas: the snowman, and a reindeer now and then
      if (!p.christmas) {
        const s = Math.min(1.5, Math.max(0.6, h / 600));
        snowman(ctx, snowmanAt * w, base - ground + 4, s, t);
        nextWalker -= dt;
        if (!walker && nextWalker <= 0) {
          const dir = Math.random() < 0.5 ? -1 : 1;
          walker = { dir, x: dir < 0 ? w + 60 : -60 };
        }
        if (walker) {
          walker.x += walker.dir * w / 30 * dt;
          reindeer(ctx, walker.x, base - ground + 6, s, t, -walker.dir);
          if (walker.x < -80 || walker.x > w + 80) { walker = null; nextWalker = H.rnd(60, 180); }
        }
      }
      // the flakes: near ones big and fast, far ones small and slow
      const wind = Math.sin(t * 0.13) * 20;
      flakes.forEach(f => {
        f.y += (0.02 + f.z * 0.05) * dt;
        f.x += (wind * f.z + Math.sin(t * 0.9 + f.seed) * 6) * dt / w;
        if (f.y > 1) { f.y = -0.02; f.x = Math.random(); }
        if (f.x < -0.02) f.x += 1.04;
        if (f.x > 1.02) f.x -= 1.04;
        ctx.fillStyle = `rgba(255,255,255,${0.35 + f.z * 0.6})`;
        ctx.beginPath();
        ctx.arc(f.x * w, f.y * h, 1 + f.z * 3, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  };
};
