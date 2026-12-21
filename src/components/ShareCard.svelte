<script>
  import { buildShareText } from "../lib/share.js";

  let { lesson, stepIndex, lang = "pt" } = $props();

  const WIDTH = 1200;
  const HEIGHT = 630;

  const LABELS = {
    pt: { share: "baixar cartão PNG", hint: "1200×630 · para o X" },
    en: { share: "download PNG card", hint: "1200×630 · for X" },
    es: { share: "descargar tarjeta PNG", hint: "1200×630 · para X" },
  };

  let canvas = $state(null);

  function wrap(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
    const words = text.split(/\s+/);
    let line = "";
    let lines = 0;
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        y += lineHeight;
        lines += 1;
        line = word;
        if (lines >= maxLines - 1) break;
      } else {
        line = candidate;
      }
    }
    if (line && lines < maxLines) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  function motif(ctx) {
    const nodes = [
      { x: 930, y: 250, color: "#e2626b" },
      { x: 1080, y: 200, color: "#f2ac0a" },
      { x: 1030, y: 360, color: "#58a6ff" },
      { x: 880, y: 400, color: "#2ec780" },
      { x: 1120, y: 450, color: "#8b949e" },
    ];
    const links = [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
    ];
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(159, 179, 219, 0.35)";
    for (const [a, b] of links) {
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.stroke();
    }
    for (const node of nodes) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#0f1628";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = node.color;
      ctx.stroke();
    }
  }

  function draw() {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    const data = buildShareText(lesson, stepIndex);

    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 60; x < WIDTH; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, HEIGHT);
      ctx.stroke();
    }
    for (let y = 60; y < HEIGHT; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#1f5fe0";
    ctx.fillRect(0, 0, WIDTH, 6);

    motif(ctx);

    ctx.font = "600 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#7aa0f5";
    ctx.fillText(data.eyebrow, 64, 96);

    ctx.font = "700 54px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#e6edf3";
    let y = wrap(ctx, data.title, 64, 180, 740, 62, 2);

    ctx.font = "400 27px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#9fb3db";
    y = wrap(ctx, data.body, 64, y + 56, 740, 40, 6);

    ctx.font = "400 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#7d92bd";
    ctx.fillText(`${data.footer} · ${data.step}/${data.total}`, 64, HEIGHT - 56);
    return data;
  }

  function baixar() {
    const data = draw();
    if (!canvas || !data) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `trama-${lesson.id}-${stepIndex + 1}.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }
</script>

<button class="share" onclick={baixar}>
  {LABELS[lang]?.share ?? LABELS.pt.share}
  <span>{LABELS[lang]?.hint ?? LABELS.pt.hint}</span>
</button>
<canvas bind:this={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true"></canvas>

<style>
  .share {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    background: rgba(31, 95, 224, 0.12);
    border: 1px solid rgba(122, 160, 245, 0.35);
    border-radius: 7px;
    color: var(--accent);
    font-size: 11.5px;
    padding: 6px 9px;
    margin-top: 8px;
  }

  .share:hover {
    background: rgba(31, 95, 224, 0.2);
  }

  .share span {
    font: 10px var(--mono);
    color: var(--muted);
  }

  canvas {
    display: none;
  }
</style>
