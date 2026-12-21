<script>
  import { onMount } from "svelte";
  import { edgeMidpoint, layout, sequenceLayout } from "../lib/graph.js";

  let { topology, selected, onSelect, view = "network" } = $props();

  const WIDTH = 900;
  const HEIGHT = 540;
  const ZONE_COLOR = {
    Z0: "#e2626b",
    Z1: "#f2ac0a",
    Z2: "#58a6ff",
    Z3: "#7aa0f5",
    Z4: "#8b949e",
    Z5: "#db6d28",
    Z6: "#2ec780",
  };

  let reducedMotion = $state(false);

  onMount(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = media.matches;
    const handler = (event) => (reducedMotion = event.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  });

  let positions = $derived(layout(topology, WIDTH, HEIGHT));
  let sequence = $derived(sequenceLayout(topology, WIDTH, HEIGHT));
  let selectedEdge = $derived(
    selected.kind === "edge"
      ? topology.edges.find((edge) => edge.id === selected.id)
      : null,
  );

  function pos(id) {
    return positions.get(id) ?? { x: 0, y: 0 };
  }

  function zoneColor(zone) {
    return ZONE_COLOR[zone.id] ?? "#6e7681";
  }

  function zoneLabel(id) {
    return topology.zones.find((zone) => zone.id === id)?.label ?? id;
  }

  function short(text, max = 30) {
    return text.length > max ? `${text.slice(0, max)}…` : text;
  }

  function choose(item) {
    onSelect(item);
  }

  function onKeydown(event, item) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(item);
    }
  }

  function edgeState(edge) {
    if (selected.kind === "edge") {
      return selected.id === edge.id ? "ativa" : "esmaecida";
    }
    if (selected.kind === "zone") {
      return edge.from === selected.id || edge.to === selected.id
        ? "relacionada"
        : "esmaecida";
    }
    return "";
  }

  function zoneState(zone) {
    if (selected.kind === "zone") {
      return selected.id === zone.id ? "ativa" : "";
    }
    if (selected.kind === "edge") {
      const edge = topology.edges.find((item) => item.id === selected.id);
      return edge && (edge.from === zone.id || edge.to === zone.id)
        ? "relacionada"
        : "esmaecida";
    }
    return "";
  }

  function messageState(message) {
    return selected.kind === "edge" && selected.id !== message.id ? "esmaecida" : "";
  }
</script>

{#if view === "sequence"}
  <svg
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    class="canvas"
    role="group"
    aria-label="Diagrama de sequência das fronteiras de confiança"
  >
    <defs>
      <marker
        id="seta"
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" class="ponta" />
      </marker>
    </defs>

    {#each sequence.lanes as lane}
      <line
        x1={lane.x}
        y1={sequence.top}
        x2={lane.x}
        y2={sequence.bottom}
        class="vida"
      />
      <text x={lane.x} y={sequence.top - 26} text-anchor="middle" class="vida-id">
        {lane.id.startsWith("EXT") ? "EXT" : lane.id}
      </text>
      <text x={lane.x} y={sequence.top - 12} text-anchor="middle" class="vida-label">
        {short(zoneLabel(lane.id), 16)}
      </text>
    {/each}

    {#each sequence.messages as message, index}
      <g
        class={`mensagem ${messageState(message)}`}
        tabindex="0"
        role="button"
        aria-label={`Mensagem ${index + 1}: ${message.id} de ${message.from} para ${message.to}`}
        onclick={() => choose({ kind: "edge", id: message.id })}
        onkeydown={(event) => onKeydown(event, { kind: "edge", id: message.id })}
      >
        <circle cx={message.x1} cy={message.y} r="9" class="msg-num" />
        <text x={message.x1} y={message.y + 3.5} text-anchor="middle" class="msg-num-txt">
          {index + 1}
        </text>
        <line
          x1={message.x1}
          y1={message.y}
          x2={message.x2}
          y2={message.y}
          class="msg-linha"
          marker-end="url(#seta)"
        />
        <text
          x={(message.x1 + message.x2) / 2}
          y={message.y - 6}
          text-anchor="middle"
          class="msg-label"
        >
          {message.id} · {short(message.label)}
        </text>
      </g>
    {/each}
  </svg>
{:else}
  <svg
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    class="canvas"
    role="group"
    aria-label="Grafo de fronteiras de confiança"
  >
    {#each topology.edges as edge}
      <g
        class={`aresta ${edgeState(edge)}`}
        tabindex="0"
        role="button"
        aria-label={`Fronteira ${edge.id} entre ${edge.from} e ${edge.to}`}
        onclick={() => choose({ kind: "edge", id: edge.id })}
        onkeydown={(event) => onKeydown(event, { kind: "edge", id: edge.id })}
      >
        <line
          x1={pos(edge.from).x}
          y1={pos(edge.from).y}
          x2={pos(edge.to).x}
          y2={pos(edge.to).y}
          class="aresta-linha"
        />
        <text
          x={edgeMidpoint(pos(edge.from), pos(edge.to), 12).x}
          y={edgeMidpoint(pos(edge.from), pos(edge.to), 12).y + 4}
          text-anchor="middle"
          class="aresta-id">{edge.id}</text>
      </g>
    {/each}

    {#each topology.zones as zone}
      <g
        class={`zona ${zoneState(zone)}`}
        tabindex="0"
        role="button"
        aria-label={`Zona ${zone.id}: ${zone.label}`}
        onclick={() => choose({ kind: "zone", id: zone.id })}
        onkeydown={(event) => onKeydown(event, { kind: "zone", id: zone.id })}
      >
        <circle
          cx={pos(zone.id).x}
          cy={pos(zone.id).y}
          r="26"
          class="zona-circulo"
          style={`stroke:${zoneColor(zone)}`}
        />
        <text x={pos(zone.id).x} y={pos(zone.id).y + 4} text-anchor="middle" class="zona-id">
          {zone.id.startsWith("EXT") ? "EXT" : zone.id}
        </text>
        <text x={pos(zone.id).x} y={pos(zone.id).y + 44} text-anchor="middle" class="zona-label">{zone.label}</text>
      </g>
    {/each}

    {#if selectedEdge && !reducedMotion}
      <circle r="5" class="pacote">
        <animateMotion
          dur="2.6s"
          repeatCount="indefinite"
          path={`M ${pos(selectedEdge.from).x} ${pos(selectedEdge.from).y} L ${pos(
            selectedEdge.to,
          ).x} ${pos(selectedEdge.to).y}`}
        />
      </circle>
    {/if}
  </svg>
{/if}

<style>
  .canvas {
    width: 100%;
    height: auto;
    display: block;
    background: radial-gradient(circle at 50% 40%, var(--canvas-glow), var(--bg) 70%);
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }

  .aresta {
    cursor: pointer;
    outline: none;
  }

  .aresta-linha {
    stroke: var(--line);
    stroke-width: 1.6;
    transition: stroke 0.15s ease, stroke-width 0.15s ease;
  }

  .aresta:hover .aresta-linha,
  .aresta:focus-visible .aresta-linha,
  .aresta.ativa .aresta-linha {
    stroke: var(--accent);
    stroke-width: 2.6;
  }

  .aresta-id {
    fill: var(--muted);
    font: 11px var(--mono);
    paint-order: stroke;
    stroke: var(--bg);
    stroke-width: 4px;
    stroke-linejoin: round;
    pointer-events: none;
  }

  .aresta.ativa .aresta-id {
    fill: var(--accent);
  }

  .zona {
    cursor: pointer;
    outline: none;
  }

  .zona-circulo {
    fill: var(--panel);
    stroke-width: 2;
    transition: fill 0.15s ease;
  }

  .zona:hover .zona-circulo,
  .zona:focus-visible .zona-circulo,
  .zona.ativa .zona-circulo {
    fill: var(--panel-2);
  }

  .zona-id {
    fill: var(--ink);
    font: 700 11px var(--mono);
    pointer-events: none;
  }

  .zona-label {
    fill: var(--ink-soft);
    font: 11px var(--mono);
    pointer-events: none;
  }

  .pacote {
    fill: var(--warn);
  }

  /* Estados sem depender só de cor: esmaecer o resto e reforçar o alvo. */
  .aresta,
  .zona,
  .mensagem {
    transition: opacity 0.15s ease;
  }

  .esmaecida {
    opacity: 0.22;
  }

  .aresta.relacionada .aresta-linha {
    stroke: var(--ink-soft);
    stroke-width: 2.2;
  }

  .aresta.ativa .aresta-linha {
    stroke-width: 3;
  }

  .zona.relacionada .zona-circulo {
    stroke-width: 3;
  }

  .zona.ativa .zona-circulo {
    stroke-width: 4;
  }

  .vida {
    stroke: var(--line);
    stroke-dasharray: 4 4;
  }

  .vida-id {
    fill: var(--ink);
    font: 700 12px var(--mono);
  }

  .vida-label {
    fill: var(--muted);
    font: 10.5px var(--mono);
  }

  .mensagem {
    cursor: pointer;
    outline: none;
  }

  .msg-linha {
    stroke: var(--ink-soft);
    stroke-width: 1.6;
  }

  .mensagem:hover .msg-linha,
  .mensagem:focus-visible .msg-linha,
  .mensagem.ativa .msg-linha {
    stroke: var(--accent);
    stroke-width: 2.4;
  }

  .ponta {
    fill: var(--ink-soft);
  }

  .mensagem.ativa .msg-num {
    fill: var(--accent);
  }

  .msg-num {
    fill: var(--panel-2);
    stroke: var(--line);
  }

  .msg-num-txt {
    fill: var(--ink);
    font: 700 9.5px var(--mono);
    pointer-events: none;
  }

  .msg-label {
    fill: var(--muted);
    font: 10.5px var(--mono);
    paint-order: stroke;
    stroke: var(--bg);
    stroke-width: 4px;
    stroke-linejoin: round;
    pointer-events: none;
  }

  .mensagem.ativa .msg-label {
    fill: var(--accent);
  }
</style>
