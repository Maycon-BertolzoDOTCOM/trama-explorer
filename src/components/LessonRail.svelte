<script>
  import { t } from "../lib/i18n.js";
  import ShareCard from "./ShareCard.svelte";

  let { lessons, lesson, stepIndex, onGoto, onPrev, onNext, lang = "pt" } = $props();

  let step = $derived(lesson.steps[stepIndex]);
  let totalSteps = $derived(lessons.reduce((total, item) => total + item.steps.length, 0));
  let flatIndex = $derived(
    lessons
      .slice(0, lessons.findIndex((item) => item.id === lesson.id))
      .reduce((total, item) => total + item.steps.length, 0) + stepIndex,
  );
</script>

<aside class="trilha">
  <div class="licao">TRAMA EXPLORER · LIÇÕES</div>

  <div class="abas" role="tablist" aria-label="Lições">
    {#each lessons as item}
      <button
        role="tab"
        aria-selected={item.id === lesson.id}
        class={item.id === lesson.id ? "ativa" : ""}
        onclick={() => onGoto(item.id, 0)}
      >
        {item.id}
      </button>
    {/each}
  </div>

  <h3>{lesson.title.pt}</h3>

  <div class="progresso" aria-label={`${flatIndex + 1} de ${totalSteps}`}>
    {#each lessons as item}
      {#each item.steps as _, index}
        <span
          class="marca"
          class:atual={item.id === lesson.id && index === stepIndex}
          class:feito={
            lessons.findIndex((l) => l.id === item.id) < lessons.findIndex((l) => l.id === lesson.id) ||
            (item.id === lesson.id && index < stepIndex)
          }
        ></span>
      {/each}
    {/each}
  </div>

  <p class="texto">{step.text.pt}</p>

  <div class="navegacao">
    <button onclick={onPrev} disabled={flatIndex === 0}>anterior</button>
    <span class="contador">{flatIndex + 1}/{totalSteps}</span>
    <button onclick={onNext} disabled={flatIndex === totalSteps - 1}>próximo</button>
  </div>

  <ShareCard {lesson} {stepIndex} {lang} />

  <p class="limite">{t(lang, "limits")}</p>
</aside>

<style>
  .trilha {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .licao {
    font-size: 10.5px;
    letter-spacing: 0.08em;
    color: var(--accent);
  }

  .abas {
    display: flex;
    gap: 4px;
  }

  .abas button {
    background: transparent;
    border: 1px solid var(--line);
    border-radius: 6px;
    color: var(--muted);
    font: 11px var(--mono);
    padding: 3px 9px;
  }

  .abas button.ativa {
    border-color: var(--accent);
    color: var(--accent);
    background: var(--panel-2);
  }

  h3 {
    margin: 4px 0 0;
    font-size: 14px;
  }

  .progresso {
    display: flex;
    gap: 4px;
  }

  .marca {
    height: 4px;
    flex: 1;
    border-radius: 999px;
    background: var(--line);
  }

  .marca.feito {
    background: var(--ok);
  }

  .marca.atual {
    background: var(--accent);
  }

  .texto {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.55;
    color: var(--ink-soft);
    min-height: 80px;
  }

  .navegacao {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .navegacao button {
    background: var(--panel-2);
    border: 1px solid var(--line);
    border-radius: 6px;
    color: var(--ink-soft);
    font-size: 11px;
    padding: 4px 9px;
  }

  .navegacao button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .contador {
    margin: 0 auto;
    font: 11px var(--mono);
    color: var(--muted);
  }

  .limite {
    margin: auto 0 0;
    padding-top: 12px;
    border-top: 1px solid var(--line-soft);
    font-size: 11px;
    line-height: 1.45;
    color: var(--muted);
  }
</style>
