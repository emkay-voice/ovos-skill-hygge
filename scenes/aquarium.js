// The aquarium: goldfish swimming to and fro, as in xfishtank, with
// seaweed, sand, a bubbler and light from above.
SCENES.aquarium = () => {
  const fish = [];
  for (let i = 0; i < 5; i++) {
    fish.push({
      x: Math.random(), y: H.rnd(0.18, 0.72), dir: Math.random() < 0.5 ? -1 : 1, turn: 1,
      speed: H.rnd(0.025, 0.05), size: H.rnd(0.7, 1.15), seed: H.rnd(0, 100),
      colour: i === 4 ? ["#f4f4f0", "#ff7a2a"] : ["#ff8c1a", "#ffb347"],   // one white-and-orange
    });
  }
  const weeds = Array.from({ length: 9 }, () => ({ x: Math.random(), h: H.rnd(0.18, 0.42), seed: H.rnd(0, 9) }));
  const pebbles = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: H.rnd(2, 6),
                                                    c: ["#c9a46c", "#a98a5c", "#8f7a66", "#d8c39a"][Math.floor(Math.random() * 4)] }));
  const bubbles = [];

  function drawFish(ctx, f, x, y, s, t) {
    const len = 54 * s, tall = 24 * s, wag = Math.sin(t * 6 + f.seed) * 0.35;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f.dir * f.turn, 1);
    // tail, swinging
    ctx.fillStyle = f.colour[1];
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(-len * 0.75, -tall * (0.9 + wag), -len * 0.95, -tall * (0.8 + wag));
    ctx.quadraticCurveTo(-len * 0.7, 0, -len * 0.95, tall * (0.8 - wag));
    ctx.quadraticCurveTo(-len * 0.75, tall * (0.9 - wag), -len * 0.42, 0);
    ctx.fill();
    ctx.globalAlpha = 1;
    // body
    const g = ctx.createLinearGradient(0, -tall, 0, tall);
    g.addColorStop(0, f.colour[0]);
    g.addColorStop(1, f.colour[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.5, tall * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    // fins
    ctx.fillStyle = f.colour[1];
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(-len * 0.05, -tall * 0.5);
    ctx.quadraticCurveTo(-len * 0.2, -tall * 1.05, -len * 0.3, -tall * 0.45);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(len * 0.05, tall * 0.3);
    ctx.quadraticCurveTo(len * 0.0, tall * (0.75 + wag * 0.3), -len * 0.12, tall * 0.35);
    ctx.fill();
    ctx.globalAlpha = 1;
    // eye
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(len * 0.3, -tall * 0.1, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath(); ctx.arc(len * 0.32, -tall * 0.1, 2.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  return {
    draw(ctx, w, h, t, dt) {
      const sand = h * 0.86;
      H.sky(ctx, w, h, [[0, "#0d4f73"], [0.55, "#0a3654"], [1, "#061f33"]]);
      // light from above
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.22) + Math.sin(t * 0.2 + i) * 30;
        const g = ctx.createLinearGradient(x, 0, x + 80, sand);
        g.addColorStop(0, "rgba(160,220,255,0.10)");
        g.addColorStop(1, "rgba(160,220,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - 30, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 160, sand); ctx.lineTo(x + 20, sand);
        ctx.fill();
      }
      // seaweed, swaying
      weeds.forEach(wd => {
        const x0 = wd.x * w, top = sand - wd.h * h;
        ctx.strokeStyle = "#2f8f4e";
        ctx.lineWidth = 9;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0, sand);
        for (let k = 1; k <= 12; k++) {
          const y = sand - (sand - top) * k / 12;
          ctx.lineTo(x0 + Math.sin(t * 0.8 + wd.seed + k * 0.5) * k * 2.2, y);
        }
        ctx.stroke();
      });
      // sand and pebbles
      ctx.fillStyle = "#b8935a";
      ctx.fillRect(0, sand, w, h - sand);
      pebbles.forEach(p => {
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(p.x * w, sand + 6 + p.y * (h - sand - 8), p.r * 1.4, p.r, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      // the bubbler, and its bubbles
      const bx = w * 0.82;
      ctx.fillStyle = "#555e66";
      ctx.fillRect(bx - 10, sand - 16, 20, 18);
      if (Math.random() < 0.25) bubbles.push({ x: bx + H.rnd(-4, 4), y: sand - 16, r: H.rnd(2, 6), seed: H.rnd(0, 9) });
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= (40 + b.r * 8) * dt;
        b.x += Math.sin(t * 3 + b.seed) * 0.4;
        if (b.y < -10) { bubbles.splice(i, 1); continue; }
        ctx.strokeStyle = "rgba(220,240,255,0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      }
      // the fish: across, a little up and down, turning round at the glass
      fish.forEach(f => {
        f.x += f.dir * f.speed * dt * (1 + 0.3 * H.wobble(t * 0.3, f.seed));
        if ((f.x > 1.08 && f.dir > 0) || (f.x < -0.08 && f.dir < 0) || Math.random() < 0.0008) {
          f.dir = -f.dir; f.turn = -1;
        }
        f.turn = Math.min(1, f.turn + dt * 2.5);         // turning round: thin, then wide again
        const y = (f.y + 0.04 * Math.sin(t * 0.4 + f.seed)) * sand;
        drawFish(ctx, f, f.x * w, y, f.size * Math.min(1.4, w / 900 + 0.4), t);
      });
      // the front glass catches the light
      const glass = ctx.createLinearGradient(0, 0, w, 0);
      glass.addColorStop(0, "rgba(255,255,255,0.05)");
      glass.addColorStop(0.5, "rgba(255,255,255,0)");
      glass.addColorStop(1, "rgba(255,255,255,0.04)");
      ctx.fillStyle = glass;
      ctx.fillRect(0, 0, w, h);
    },
  };
};
