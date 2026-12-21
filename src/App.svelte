<script>
  import { onMount } from "svelte";
  import packets from "./data/packets.json";
  import topologyData from "./data/topology.json";
  import DetailPanel from "./components/DetailPanel.svelte";
  import ExplorerCanvas from "./components/ExplorerCanvas.svelte";
  import LessonRail from "./components/LessonRail.svelte";
  import PacketInspector from "./components/PacketInspector.svelte";
  import { validateTopology } from "./lib/graph.js";
  import { LANGS, t } from "./lib/i18n.js";
  import { lessons } from "./lib/lessons.js";
  import { buildHash, parseHash } from "./lib/router.js";

  const topology = validateTopology(topologyData);

  let lang = $state("pt");
  let lessonId = $state(lessons[0].id);
  let stepIndex = $state(0);
  let selected = $state({ kind: "zone", id: "Z0" });
  let packetId = $state("pkt-01");

  let lesson = $derived(lessons.find((item) => item.id === lessonId) ?? lessons[0]);

  function gotoStep(nextLessonId, nextStepIndex) {
    const nextLesson = lessons.find((item) => item.id === nextLessonId);
    if (!nextLesson) return;
    const index = Math.max(0, Math.min(nextStepIndex, nextLesson.steps.length - 1));
    lessonId = nextLesson.id;
    stepIndex = index;
    const target = nextLesson.steps[index].target;
    if (target.kind === "packet") {
      packetId = target.id;
    } else {
      selected = { kind: target.kind, id: target.id };
    }
    syncRoute();
  }

  function flatten() {
    return lessons.flatMap((item) => item.steps.map((_, index) => [item.id, index]));
  }

  function position() {
    return flatten().findIndex(([id, index]) => id === lessonId && index === stepIndex);
  }

  function next() {
    const target = flatten()[position() + 1];
    if (target) gotoStep(target[0], target[1]);
  }

  function prev() {
    const target = flatten()[position() - 1];
    if (target) gotoStep(target[0], target[1]);
  }

  function syncRoute() {
    const hash = buildHash({
      lesson: lessonId,
      view: "network",
      kind: selected.kind,
      id: selected.id,
    });
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }

  function applyRoute() {
    const route = parseHash(location.hash);
    if (lessons.some((item) => item.id === route.lesson)) {
      lessonId = route.lesson;
      stepIndex = 0;
    }
    if (route.kind === "zone" && topology.zones.some((zone) => zone.id === route.id)) {
      selected = { kind: "zone", id: route.id };
    } else if (route.kind === "edge" && topology.edges.some((edge) => edge.id === route.id)) {
      selected = { kind: "edge", id: route.id };
    }
  }

  function selectGraph(item) {
    selected = item;
    syncRoute();
  }

  onMount(() => {
    applyRoute();
    syncRoute();
    window.addEventListener("hashchange", applyRoute);
    return () => window.removeEventListener("hashchange", applyRoute);
  });
</script>

<div class="explorer">
  <header class="topo">
    <div class="marca">
      <div class="cubo" aria-hidden="true">T</div>
      <div>
        <h1>{t(lang, "title")}</h1>
        <p>{t(lang, "subtitle")}</p>
      </div>
    </div>
    <div class="ferramentas">
      <span class="fonte mono" title={topology.source.sha256}>
        {t(lang, "source")}: {topology.source.path} · {topology.source.sha256.slice(0, 10)}…
      </span>
      <div class="idiomas" role="group" aria-label={t(lang, "language")}>
        {#each LANGS as code}
          <button class={lang === code ? "ativo" : ""} onclick={() => (lang = code)}>
            {code.toUpperCase()}
          </button>
        {/each}
      </div>
    </div>
  </header>

  <main class="workspace">
    <LessonRail
      {lessons}
      {lesson}
      {stepIndex}
      onGoto={gotoStep}
      onPrev={prev}
      onNext={next}
      {lang}
    />
    <ExplorerCanvas
      {topology}
      {selected}
      onSelect={selectGraph}
      {lang}
    />
    <DetailPanel {topology} {selected} onSelect={selectGraph} {lang} />
  </main>

  <PacketInspector selectedId={packetId} onSelect={(id) => (packetId = id)} />
</div>

<style>
  .explorer {
    min-height: 100%;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .topo {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .marca {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .cubo {
    width: 40px;
    height: 40px;
    border-radius: 9px;
    background: linear-gradient(135deg, #1f5fe0, #0b3aa8);
    display: grid;
    place-items: center;
    font: 800 16px var(--mono);
    color: #fff;
  }

  h1 {
    margin: 0;
    font-size: 19px;
    letter-spacing: 0.02em;
  }

  .marca p {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--muted);
  }

  .ferramentas {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
  }

  .fonte {
    font-size: 10.5px;
    color: var(--muted);
  }

  .idiomas {
    display: flex;
    border: 1px solid var(--line);
    border-radius: 7px;
    overflow: hidden;
  }

  .idiomas button {
    background: transparent;
    border: 0;
    color: var(--muted);
    font: 11px var(--mono);
    padding: 4px 9px;
  }

  .idiomas button.ativo {
    background: var(--panel-2);
    color: var(--accent);
  }

  .workspace {
    flex: 1;
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr) 320px;
    gap: 12px;
    align-items: start;
    min-height: 0;
  }

  @media (max-width: 1100px) {
    .workspace {
      grid-template-columns: 1fr;
    }
  }
</style>
