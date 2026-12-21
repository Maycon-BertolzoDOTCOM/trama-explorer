// Conteúdo do cartão compartilhável (1200×630) derivado da lição atual.

export const SHARE_SIZE = { width: 1200, height: 630 };

/**
 * @param {{ id: string, title: { pt: string, es: string }, steps: Array<{ text: { pt: string, es: string } }> }} lesson
 * @param {number} stepIndex
 */
export function buildShareText(lesson, stepIndex) {
  if (
    !lesson ||
    !Number.isInteger(stepIndex) ||
    stepIndex < 0 ||
    stepIndex >= lesson.steps.length
  ) {
    throw new RangeError("passo inválido");
  }
  const step = lesson.steps[stepIndex];
  return {
    eyebrow: `LIÇÃO ${lesson.id} · TRAMA EXPLORER`,
    title: lesson.title.pt,
    body: step.text.pt,
    footer: "Fronteiras de confiança em agentes de IA · trama",
    step: stepIndex + 1,
    total: lesson.steps.length,
  };
}
