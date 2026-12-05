// Lava: the whole screen is the inside of a lava lamp. Warm blobs of wax
// rise from the bottom, stretch, merge and sink again in the glowing liquid.
SCENES.lava_lamp = () => {
  const field = document.createElement("canvas");
  const fctx = field.getContext("2d");
  let FW = 0, FH = 0, img = null;
  const blobs = Array.from({ length: 8 }, (_, i) => ({ home: (i + 0.5) / 8, x: 0.5, y: H.rnd(0.1, 1), r: H.rnd(0.06, 0.1),
                                                      v: 0, heat: Math.random(), seed: i * 1.37 }));

  // the wax is worked out on a small grid with the screen's shape, then scaled up smoothly
  function grid(w, h) {
    const fw = 180, fh = Math.max(70, Math.round(180 * h / w));
    if (fw === FW && fh === FH) return;
    FW = fw; FH = fh;
    field.width = FW; field.height = FH;
    img = fctx.createImageData(FW, FH);
  }

  function work(t, dt, aspect) {
    blobs.forEach(b => {
      // warmed at the bottom, cooled at the top: warm wax rises, cool wax sinks
      b.heat += (b.y > 0.9 ? 0.22 : b.y < 0.1 ? -0.22 : -0.015) * dt;
      b.heat = H.clamp(b.heat, 0, 1);
      b.v += ((b.heat - 0.5) * -0.04 - b.v * 0.5) * dt;
      b.y = H.clamp(b.y + b.v * dt * 4, 0.02, 1.02);
      b.x = b.home + 0.07 * Math.sin(t * 0.04 + b.seed) + 0.03 * Math.sin(t * 0.11 + b.seed * 2);   // each near its own place
    });
    const d = img.data;
    for (let j = 0; j < FH; j++) {
      const ny = j / FH;
      for (let i = 0; i < FW; i++) {
        const nx = i / FW;
        let f = 0;
        for (const b of blobs) {
          const dx = (nx - b.x) * aspect, dy = (ny - b.y) * 0.8;   // a little taller than wide
          f += (b.r * b.r) / (dx * dx + dy * dy + 1e-4);
        }
        f += Math.max(0, (ny - 0.95) * 40);                       // the wax lying at the bottom
        const edge = H.clamp((f - 1) * 5, 0, 1);
        const core = H.clamp((f - 1.6) * 0.35, 0, 1);              // brighter where the wax is thick
        const k = (j * FW + i) * 4;
        d[k] = 255;
        d[k + 1] = 90 + 45 * core + 40 * (1 - ny);
        d[k + 2] = 30 + 25 * core;
        d[k + 3] = edge * 255;
      }
    }
    fctx.putImageData(img, 0, 0);
  }

  return {
    draw(ctx, w, h, t, dt) {
      grid(w, h);
      // the liquid, lit from below
      H.sky(ctx, w, h, [[0, "#2a0838"], [0.6, "#5a1450"], [1, "#a3305a"]]);
      const glow = ctx.createRadialGradient(w / 2, h * 1.05, 0, w / 2, h * 1.05, h * 0.9);
      glow.addColorStop(0, "rgba(255,170,90,0.35)");
      glow.addColorStop(1, "rgba(255,170,90,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      work(t, dt, w / h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(field, 0, 0, w, h);
      // the curve of the glass catches the light
      const glass = ctx.createLinearGradient(0, 0, w, 0);
      glass.addColorStop(0, "rgba(0,0,0,0.35)");
      glass.addColorStop(0.18, "rgba(255,255,255,0.06)");
      glass.addColorStop(0.3, "rgba(255,255,255,0)");
      glass.addColorStop(0.8, "rgba(0,0,0,0)");
      glass.addColorStop(1, "rgba(0,0,0,0.4)");
      ctx.fillStyle = glass;
      ctx.fillRect(0, 0, w, h);
    },
  };
};
