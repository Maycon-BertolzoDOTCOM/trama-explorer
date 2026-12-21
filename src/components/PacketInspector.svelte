<script>
  import packets from "../data/packets.json";
  import { decodeFrame, summarize } from "../lib/decoder.js";
  import { t } from "../lib/i18n.js";

  let { lang = "pt", selectedId, onSelect } = $props();
  let packet = $derived(packets.find((item) => item.id === selectedId) ?? packets[0]);
  let entries = $derived(decodeFrame(packet.frame));
  let counts = $derived(summarize(entries));

  let step = $state(0);
  let playing = $state(false);
  let speed = $state(1);

  let lastIndex = $derived(entries.length - 1);
  let current = $derived(entries[Math.min(step, lastIndex)]);

  function reset() {
    playing = false;
    step = 0;
  }

  function selectPacket(id) {
    onSelect(id);
    reset();
  }

  function next() {
    step = Math.min(step + 1, lastIndex);
    if (step === lastIndex) playing = false;
  }

  function prev() {
    step = Math.max(step - 1, 0);
  }

  function togglePlay() {
    if (playing) {
      playing = false;
      return;
    }
    if (step >= lastIndex) step = 0;
    playing = true;
  }

  $effect(() => {
    if (!playing) return;
    const timer = setInterval(next, 800 / speed);
    return () => clearInterval(timer);
  });

  function preview(value) {
    const text = typeof value === "string" ? value : JSON.stringify(value);
    return text.length > 90 ? `${text.slice(0, 90)}…` : text;
  }

  function statusClass(status) {
    return status === "ALLOW" ? "ok" : status === "BLOCK" ? "err" : "warn";
  }
</script>

<section class="pacotes">
  <header class="cabeca">
    <h3>{t(lang, "packetTitle")} <span>{t(lang, "packetSubtitle")}</span></h3>
    <div class="contagem">
      <span class="chip info">{counts.info ?? 0} {t(lang, "info")}</span>
      <span class="chip warn">{counts.warn ?? 0} {t(lang, "attention")}</span>
    </div>
  </header>

  <div class="tabs" role="tablist" aria-label={t(lang, "packetTabs")}>
    {#each packets as item}
      <button
        role="tab"
        aria-selected={item.id === selectedId}
        class={item.id === selectedId ? "ativo" : ""}
        onclick={() => selectPacket(item.id)}
      >
        {item.title}
      </button>
    {/each}
  </div>

  <div class="controles" role="group" aria-label={t(lang, "playback")}>
    <button class="play" onclick={togglePlay}>{playing ? t(lang, "pause") : t(lang, "play")}</button>
    <button onclick={prev} disabled={step === 0}>{t(lang, "prev")}</button>
    <button onclick={next} disabled={step === lastIndex}>{t(lang, "next")}</button>
    <button onclick={reset}>{t(lang, "reset")}</button>
    <label class="velocidade">
      {t(lang, "speed")}
      <select bind:value={speed}>
        <option value={0.5}>0.5×</option>
        <option value={1}>1×</option>
        <option value={2}>2×</option>
      </select>
    </label>
    <span class="progresso mono" aria-live="polite">
      {step + 1} / {entries.length} · {current.path}
    </span>
  </div>

  <div class="corpo">
    <div class="campos">
      <div class="meta">
        <span class="mono direcao">{packet.direction}</span>
        <span class={`decisao ${statusClass(packet.decision.status)}`}>
          {packet.decision.stage} · {packet.decision.status}
        </span>
        <span class="mono regra">{packet.decision.rule}</span>
      </div>
      <div class="tabela-wrap">
        <table>
          <thead>
            <tr><th>{t(lang, "field")}</th><th>{t(lang, "value")}</th><th>{t(lang, "annotation")}</th></tr>
          </thead>
          <tbody>
            {#each entries as entry, index}
              <tr
                class:warn={entry.risk === "warn"}
                class:atual={index === step}
                aria-current={index === step ? "true" : undefined}
              >
                <td class="mono caminho">{entry.path}</td>
                <td class="mono valor">{preview(entry.value)}</td>
                <td class="nota">{entry.note || "—"}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
    <pre class="bruto">{JSON.stringify(packet.frame, null, 2)}</pre>
  </div>
</section>

<style>
  .pacotes {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .cabeca {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  h3 {
    margin: 0;
    font-size: 14px;
  }

  h3 span {
    margin-left: 8px;
    font-size: 11px;
    font-weight: 400;
    color: var(--muted);
  }

  .contagem {
    display: flex;
    gap: 6px;
  }

  .chip {
    font: 10.5px var(--mono);
    border-radius: 999px;
    padding: 2px 8px;
    border: 1px solid var(--line);
    color: var(--muted);
  }

  .chip.warn {
    color: var(--warn);
    border-color: rgba(242, 172, 10, 0.35);
  }

  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .tabs button {
    background: transparent;
    border: 1px solid var(--line);
    border-radius: 6px;
    color: var(--muted);
    font: 11px var(--mono);
    padding: 4px 9px;
  }

  .tabs button.ativo {
    border-color: var(--accent);
    color: var(--accent);
    background: var(--panel-2);
  }

  .controles {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .controles button {
    background: transparent;
    border: 1px solid var(--line);
    border-radius: 6px;
    color: var(--ink-soft);
    font: 11px var(--mono);
    padding: 4px 9px;
    cursor: pointer;
  }

  .controles button:hover:not(:disabled) {
    border-color: var(--accent);
    color: var(--accent);
  }

  .controles button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .controles .play {
    border-color: var(--accent);
    color: var(--accent);
    min-width: 64px;
  }

  .velocidade {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--muted);
  }

  .velocidade select {
    background: var(--panel-2);
    color: var(--ink-soft);
    border: 1px solid var(--line);
    border-radius: 6px;
    font: 11px var(--mono);
    padding: 3px 6px;
  }

  .progresso {
    margin-left: auto;
    font-size: 11px;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .corpo {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: 12px;
    align-items: start;
  }

  .campos {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 11px;
    color: var(--muted);
  }

  .decisao {
    border-radius: 5px;
    padding: 2px 7px;
    font: 10.5px var(--mono);
    text-transform: uppercase;
  }

  .decisao.ok {
    background: rgba(46, 199, 128, 0.12);
    color: var(--ok);
  }

  .decisao.warn {
    background: rgba(242, 172, 10, 0.12);
    color: var(--warn);
  }

  .decisao.err {
    background: rgba(226, 98, 107, 0.12);
    color: var(--err);
  }

  .regra {
    color: var(--ink-soft);
  }

  .tabela-wrap {
    overflow-x: auto;
    border: 1px solid var(--line);
    border-radius: 8px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }

  th,
  td {
    text-align: left;
    padding: 6px 10px;
    border-bottom: 1px solid var(--line-soft);
    vertical-align: top;
  }

  th {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
    background: var(--panel-2);
  }

  tr:last-child td {
    border-bottom: none;
  }

  tr.warn td {
    background: rgba(242, 172, 10, 0.04);
  }

  tr.atual td {
    background: rgba(88, 166, 255, 0.08);
    box-shadow: inset 2px 0 0 var(--accent);
  }

  .caminho {
    color: var(--accent);
    white-space: nowrap;
  }

  .valor {
    color: var(--ink-soft);
    max-width: 240px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .nota {
    color: var(--muted);
    font-size: 11.5px;
  }

  tr.warn .nota {
    color: var(--warn);
  }

  .bruto {
    margin: 0;
    background: var(--code-bg);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 12px;
    font: 11.5px/1.5 var(--mono);
    color: var(--ink-soft);
    overflow-x: auto;
    max-height: 360px;
  }

  @media (max-width: 1100px) {
    .corpo {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 700px) {
    .tabs button,
    .controles button,
    .controles select {
      min-height: 40px;
    }

    .tabs button {
      padding: 8px 10px;
    }

    .progresso {
      width: 100%;
      margin-left: 0;
    }
  }
</style>
