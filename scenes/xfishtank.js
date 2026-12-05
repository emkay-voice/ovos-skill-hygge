// xfishtank, as it swam on X11 desktops from 1988 on: the original fish
// (scenes/xfishtank_fish.js), two frames each, crossing a blue screen while
// little bubbles rise. Pixel sharp, the way they were drawn.
SCENES.xfishtank = () => {
  const sheet = new Image();
  sheet.src = XFISH.sheet;
  const swimmers = [];
  const bubbles = [];

  function newFish(w, h, scale, anywhere) {
    const id = Math.floor(Math.random() * XFISH.fish.length);
    const [, , fw, fh] = XFISH.fish[id];
    const dir = Math.random() < 0.5 ? -1 : 1;              // -1: to the left, as most of them face
    const width = fw * scale;
    return {
      id, dir, speed: H.rnd(25, 70) * scale,
      x: anywhere ? Math.random() * w : (dir < 0 ? w + H.rnd(0, w * 0.5) : -width - H.rnd(0, w * 0.5)),
      y: H.rnd(0, Math.max(1, h - fh * scale)),
      frame: Math.random() < 0.5 ? 0 : 1, flip: H.rnd(0.15, 0.35), clock: 0,
    };
  }

  return {
    background: "#1c3c9c",                                   // xfishtank's blue water
    draw(ctx, w, h, t, dt) {
      const scale = Math.max(1, Math.round(Math.min(w, h) / 420));
      const count = Math.round(H.clamp(w * h / 38000, 8, 18));
      while (swimmers.length < count) swimmers.push(newFish(w, h, scale, t < 1));
      ctx.fillStyle = "#1c3c9c";
      ctx.fillRect(-10, -10, w + 20, h + 20);
      // bubbles, rising and wobbling
      if (Math.random() < 0.35) bubbles.push({ x: Math.random() * w, y: h + 8, r: H.rnd(1, 4) * scale, seed: H.rnd(0, 9) });
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = Math.max(1, scale * 0.75);
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= (30 + b.r * 6) * dt;
        if (b.y < -10) { bubbles.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(b.x + Math.sin(t * 2 + b.seed) * 2, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (!sheet.complete) return;
      ctx.imageSmoothingEnabled = false;
      swimmers.forEach((f, i) => {
        const [sx, sy, fw, fh] = XFISH.fish[f.id];
        f.x += f.dir * f.speed * dt;
        f.clock += dt;
        if (f.clock > f.flip) { f.clock = 0; f.frame = 1 - f.frame; }
        const width = fw * scale;
        if ((f.dir < 0 && f.x < -width - 20) || (f.dir > 0 && f.x > w + 20)) {
          swimmers[i] = newFish(w, h, scale, false);
          return;
        }
        const fx = sx + f.frame * (fw + XFISH.gap);
        ctx.save();
        if (f.dir > 0) {                                     // swimming right: the picture turned round
          ctx.translate(Math.round(f.x) + width, Math.round(f.y));
          ctx.scale(-1, 1);
          ctx.drawImage(sheet, fx, sy, fw, fh, 0, 0, width, fh * scale);
        } else {
          ctx.drawImage(sheet, fx, sy, fw, fh, Math.round(f.x), Math.round(f.y), width, fh * scale);
        }
        ctx.restore();
      });
      ctx.imageSmoothingEnabled = true;
    },
  };
};
