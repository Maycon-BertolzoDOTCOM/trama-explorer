// @ts-check

/**
 * Roteamento por hash, compatível com hospedagem estática (GitHub Pages).
 *
 * Formato: `#/<lição>/<network|sequence>/[z:<zona>|e:<aresta>]`
 * Exemplo: `#/agente-mcp/sequence/e:F2`
 */

export const VIEWS = ["network", "sequence"];

/**
 * @typedef {{ lesson: string | null, view: "network" | "sequence", kind: "zone" | "edge" | null, id: string | null }} RouteState
 */

/**
 * @param {string} hash
 * @returns {RouteState}
 */
export function parseHash(hash) {
  const raw = (hash || "").replace(/^#\/?/, "");
  const [lesson, view, selection] = raw.split("/");
  /** @type {RouteState} */
  const state = {
    lesson: lesson ? decodeURIComponent(lesson) : null,
    view: VIEWS.includes(view) ? /** @type {"network" | "sequence"} */ (view) : "network",
    kind: null,
    id: null,
  };
  if (selection) {
    const match = selection.match(/^([ze]):(.+)$/);
    if (match) {
      state.kind = match[1] === "z" ? "zone" : "edge";
      state.id = decodeURIComponent(match[2]);
    }
  }
  return state;
}

/**
 * @param {Partial<RouteState> & { lesson: string }} state
 * @returns {string}
 */
export function buildHash(state) {
  const parts = [
    encodeURIComponent(state.lesson),
    VIEWS.includes(state.view) ? state.view : "network",
  ];
  if (state.kind && state.id) {
    const prefix = state.kind === "zone" ? "z" : "e";
    parts.push(`${prefix}:${encodeURIComponent(state.id)}`);
  }
  return `#/${parts.join("/")}`;
}
