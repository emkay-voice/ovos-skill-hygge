// Emkay's clock: the time, the date and the weather outside, in Emkay's own
// look – near-black, white, a touch of blue – and nothing else. The colon
// breathes once a second; the whole clock drifts a few pixels over the
// hours (the runner's drift), so it never burns into a screen.
SCENES.clock = (P) => {
  const lang = P.lang || undefined;
  const timeFmt = new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit", hour12: !!P.hour12 });
  const dateFmt = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long" });
  const W = P.weather;   // {temp, code, day, place, unit} or null
  // WMO weather codes (Open-Meteo) as one sign each
  const sign = (code, day) => {
    if (code === 0) return day ? "☀️" : "🌙";
    if (code <= 2) return day ? "🌤️" : "☁️";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 85 && code <= 86) return "🌨️";
    if (code >= 95) return "⛈️";
    return "☁️";
  };
  const font = (px, weight) => `${weight} ${Math.round(px)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  return {
    background: "#05070a",
    draw(ctx, w, h, t) {
      const now = new Date();
      const parts = timeFmt.formatToParts(now);
      const size = Math.min(w * 0.26, h * 0.34);
      const cy = h * (W ? 0.42 : 0.47);
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";

      // the time, with the colon breathing; day period (AM/PM) small beside it
      const main = parts.filter((p) => p.type !== "dayPeriod" && !(p.type === "literal" && /^\s+$/.test(p.value)));
      const period = parts.find((p) => p.type === "dayPeriod");
      ctx.font = font(size, 200);
      const widths = main.map((p) => ctx.measureText(p.value).width);
      ctx.font = font(size * 0.22, 400);
      const pw = period ? ctx.measureText(period.value).width + size * 0.08 : 0;
      let x = w / 2 - (widths.reduce((a, b) => a + b, 0) + pw) / 2;
      const breath = 0.55 + 0.45 * Math.abs(Math.cos(Math.PI * (now.getMilliseconds() / 1000)));
      ctx.font = font(size, 200);
      main.forEach((p, i) => {
        ctx.fillStyle = p.type === "literal" ? `rgba(34,167,240,${breath})` : "#ffffff";
        ctx.fillText(p.value, x, cy);
        x += widths[i];
      });
      if (period) {
        ctx.font = font(size * 0.22, 400);
        ctx.fillStyle = "#22a7f0";
        ctx.fillText(period.value, x + size * 0.08, cy);
      }

      // the date
      ctx.textAlign = "center";
      ctx.font = font(size * 0.17, 300);
      ctx.fillStyle = "#c7d0dc";
      const date = dateFmt.format(now);
      ctx.fillText(date.charAt(0).toUpperCase() + date.slice(1), w / 2, cy + size * 0.36);

      // the weather outside, when it is known
      if (W) {
        const y = cy + size * 0.72;
        ctx.font = font(size * 0.17, 300);
        const temp = `${Math.round(W.temp)}°`;
        const line = `${sign(W.code, W.day)}  ${temp}`;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(line, w / 2, y);
        if (W.place) {
          ctx.font = font(size * 0.1, 400);
          ctx.fillStyle = "#7d8896";
          ctx.fillText(W.place, w / 2, y + size * 0.2);
        }
      }

      // a thin line in Emkay's blue under it all
      ctx.strokeStyle = "rgba(34,167,240,0.35)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(w / 2 - size * 0.25, h * 0.9);
      ctx.lineTo(w / 2 + size * 0.25, h * 0.9);
      ctx.stroke();
    },
  };
};
