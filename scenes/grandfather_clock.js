// A Bornholm clock (bornholmerur), close up: the painted face and the top
// of the old case around it, showing the real time.
SCENES.grandfather_clock = () => {
  const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  const GILT = "#c9a04a";
  return {
    draw(ctx, w, h) {
      const cx = w / 2, R = Math.min(w * 0.36, h * 0.3), cy = h * 0.6;
      // the case fills the screen: dark red-brown wood, lit from the left
      const wood = ctx.createLinearGradient(0, 0, w, 0);
      wood.addColorStop(0, "#5a2617");
      wood.addColorStop(0.35, "#7b3522");
      wood.addColorStop(1, "#3a170c");
      ctx.fillStyle = wood;
      ctx.fillRect(-10, -10, w + 20, h + 20);
      // the grain of the wood
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 2;
      for (let x = -20; x < w + 20; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.6, x + 4, h);
        ctx.stroke();
      }
      // the hood's arch over the face, with gilt edges, and the crown on top
      const archR = R * 1.32;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.moveTo(cx - archR, h + 10);
      ctx.lineTo(cx - archR, cy);
      ctx.arc(cx, cy, archR, Math.PI, 0);
      ctx.lineTo(cx + archR, h + 10);
      ctx.fill();
      ctx.strokeStyle = GILT;
      ctx.lineWidth = Math.max(3, R * 0.03);
      ctx.beginPath();
      ctx.moveTo(cx - archR, h + 10); ctx.lineTo(cx - archR, cy);
      ctx.arc(cx, cy, archR, Math.PI, 0);
      ctx.lineTo(cx + archR, h + 10);
      ctx.stroke();
      ctx.lineWidth = Math.max(2, R * 0.015);
      ctx.beginPath(); ctx.arc(cx, cy, archR * 1.06, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
      // the crown: a turned finial and two scrolls
      const top = cy - archR * 1.06;
      ctx.fillStyle = GILT;
      ctx.beginPath();
      ctx.moveTo(cx - R * 0.12, top);
      ctx.quadraticCurveTo(cx - R * 0.14, top - R * 0.16, cx, top - R * 0.3);
      ctx.quadraticCurveTo(cx + R * 0.14, top - R * 0.16, cx + R * 0.12, top);
      ctx.fill();
      ctx.beginPath(); ctx.arc(cx, top - R * 0.34, R * 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = Math.max(3, R * 0.035);
      [-1, 1].forEach(side => {
        ctx.beginPath();
        ctx.moveTo(cx + side * R * 0.16, top - R * 0.02);
        ctx.bezierCurveTo(cx + side * R * 0.5, top - R * 0.2, cx + side * R * 0.75, top + R * 0.02, cx + side * R * 0.58, top + R * 0.1);
        ctx.stroke();
      });
      // the face: painted white enamel, a gilt ring, Roman numerals and roses
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath(); ctx.arc(cx + R * 0.03, cy + R * 0.04, R * 1.04, 0, Math.PI * 2); ctx.fill();
      const enamel = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      enamel.addColorStop(0, "#fbf5e6");
      enamel.addColorStop(1, "#e6d8b8");
      ctx.fillStyle = enamel;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = GILT;
      ctx.lineWidth = R * 0.06;
      ctx.stroke();
      ctx.strokeStyle = "rgba(60,40,25,0.5)";
      ctx.lineWidth = Math.max(1, R * 0.008);
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.62, 0, Math.PI * 2); ctx.stroke();
      for (let m = 0; m < 60; m++) {                           // the minute track
        const a = m / 60 * Math.PI * 2, r0 = R * (m % 5 ? 0.84 : 0.8);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86);
        ctx.stroke();
      }
      ctx.fillStyle = "#2b1d14";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `${Math.round(R * 0.15)}px Georgia, "Times New Roman", serif`;
      ROMAN.forEach((n, i) => {
        const a = i / 12 * Math.PI * 2 - Math.PI / 2, r = R * 0.72;
        ctx.fillText(n, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      });
      // painted roses and leaves inside the ring
      const rose = (x, y, s) => {
        ctx.fillStyle = "#4f7a3a";
        [-0.9, 0.9].forEach(a => {
          ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * s * 1.3, y + Math.sin(a) * s * 0.5 + s * 0.5, s * 0.9, s * 0.4, a, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = "#b8483a";
        ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#d9776a";
        ctx.beginPath(); ctx.arc(x - s * 0.25, y - s * 0.25, s * 0.45, 0, Math.PI * 2); ctx.fill();
      };
      rose(cx - R * 0.3, cy + R * 0.3, R * 0.07);
      rose(cx + R * 0.3, cy + R * 0.3, R * 0.07);
      rose(cx, cy - R * 0.36, R * 0.06);
      // the hands: the real time, black and pierced at the tip
      const now = new Date();
      const min = now.getMinutes() + now.getSeconds() / 60, hr = (now.getHours() % 12) + min / 60;
      const hand = (frac, len, width) => {
        const a = frac * Math.PI * 2 - Math.PI / 2, ex = cx + Math.cos(a) * len * R, ey = cy + Math.sin(a) * len * R;
        ctx.strokeStyle = "#1a120c";
        ctx.lineWidth = width * R;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * R * 0.12, cy - Math.sin(a) * R * 0.12); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.lineWidth = width * R * 0.6;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * len * R * 0.7, cy + Math.sin(a) * len * R * 0.7, R * 0.045, 0, Math.PI * 2); ctx.stroke();
      };
      hand(hr / 12, 0.5, 0.035);
      hand(min / 60, 0.74, 0.022);
      ctx.fillStyle = GILT;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.05, 0, Math.PI * 2); ctx.fill();
      // glass over the face
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      ctx.beginPath(); ctx.ellipse(cx - R * 0.35, cy - R * 0.45, R * 0.45, R * 0.18, -0.6, 0, Math.PI * 2); ctx.fill();
    },
  };
};
