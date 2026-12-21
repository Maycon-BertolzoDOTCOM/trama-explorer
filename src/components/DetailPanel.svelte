<script>
  import { t } from "../lib/i18n.js";

  let { topology, selected, onSelect, lang } = $props();

  let zone = $derived(
    selected.kind === "zone"
      ? topology.zones.find((item) => item.id === selected.id)
      : null,
  );
  let edge = $derived(
    selected.kind === "edge"
      ? topology.edges.find((item) => item.id === selected.id)
      : null,
  );

  function label(id) {
    return topology.zones.find((item) => item.id === id)?.label ?? id;
  }
</script>

<aside class="detalhe">
  {#if edge}
    <div class="tipo">{t(lang, "edge")} <span class="mono">{edge.id}</span></div>
    <h3>{label(edge.from)} <span class="seta">↔</span> {label(edge.to)}</h3>
    <dl>
      <dt>{t(lang, "crosses")}</dt>
      <dd>{edge.crosses}</dd>
      <dt>{t(lang, "control")}</dt>
      <dd>{edge.control}</dd>
      <dt>{t(lang, "gap")}</dt>
      <dd class="lacuna">{edge.gap}</dd>
    </dl>
  {:else if zone}
    <div class="tipo">{t(lang, "zone")} <span class="mono">{zone.id}</span></div>
    <h3>{zone.label}</h3>
    <p class="descricao">{zone.description}</p>
    <dl>
      <dt>{t(lang, "trust")}</dt>
      <dd>{zone.trust || "não declarado"}</dd>
    </dl>
    <div class="conectada">{t(lang, "connected")}:</div>
    <div class="chips">
      {#each topology.edges.filter((item) => item.from === zone.id || item.to === zone.id) as item}
        <button class="chip" onclick={() => onSelect({ kind: "edge", id: item.id })}>
          {item.id}
        </button>
      {/each}
    </div>
  {:else}
    <p class="vazio">{t(lang, "selectEdge")}</p>
  {/if}

  <p class="origem mono">
    {t(lang, "source")}: {topology.source.path.split("/").pop()} · v{topology.version} · {topology.source.sha256.slice(0, 10)}…
  </p>
  <p class="limite">{t(lang, "limits")}</p>
</aside>

<style>
  .detalhe {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .tipo {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
  }

  h3 {
    margin: 0;
    font-size: 15px;
    line-height: 1.35;
  }

  .seta {
    color: var(--muted);
    font-weight: 400;
  }

  dl {
    margin: 0;
    display: grid;
    grid-template-columns: 1fr;
    gap: 3px;
    font-size: 12.5px;
    line-height: 1.45;
  }

  dt {
    margin-top: 6px;
    font-size: 10.5px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
  }

  dd {
    margin: 0;
    color: var(--ink-soft);
  }

  dd.lacuna {
    color: var(--warn);
  }

  .descricao {
    margin: 0;
    font-size: 12.5px;
    color: var(--ink-soft);
    line-height: 1.5;
  }

  .conectada {
    margin-top: 6px;
    font-size: 11px;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chip {
    background: transparent;
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--accent);
    font: 11px var(--mono);
    padding: 3px 9px;
  }

  .chip:hover {
    border-color: var(--accent);
  }

  .vazio {
    color: var(--muted);
    font-size: 13px;
    margin: 0;
  }

  .limite {
    margin: auto 0 0;
    padding-top: 12px;
    border-top: 1px solid var(--line-soft);
    font-size: 11px;
    line-height: 1.45;
    color: var(--muted);
  }

  .origem {
    margin: 0;
    font-size: 10px;
    color: var(--muted);
    overflow-wrap: anywhere;
  }
</style>
