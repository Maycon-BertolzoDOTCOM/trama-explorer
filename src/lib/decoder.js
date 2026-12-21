// @ts-check

/**
 * Decodificador determinístico de frames JSON-RPC do MCP.
 * Não executa nada: percorre o objeto e anota cada campo com o risco
 * correspondente às regras que já existem no projeto.
 */

const PATH_KEYS = new Set([
  "path",
  "file",
  "filename",
  "filepath",
  "dir",
  "directory",
  "target",
  "source",
  "dest",
  "destination",
]);

const EXFIL_HINTS = [
  "send",
  "email",
  "post",
  "upload",
  "export",
  "exec",
  "shell",
  "curl",
  "request",
  "webhook",
  "delete",
  "write",
];

const BOUND_KEYS = new Set([
  "limite",
  "limit",
  "max_tokens",
  "temperature",
  "top_p",
  "timeout",
  "runs",
]);

const STRING_BOUND_KEYS = new Set(["model", "tenant_id", "name", "plan", "texto"]);

/**
 * @param {unknown} value
 * @returns {string}
 */
function typeOf(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value;
}

/**
 * @param {unknown} value
 * @param {string} path
 * @param {Array<{ path: string, value: unknown, type: string }>} out
 */
function walk(value, path, out) {
  out.push({ path: path || "$", value, type: typeOf(value) });
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, `${path}[${index}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      walk(child, path ? `${path}.${key}` : key, out);
    }
  }
}

/**
 * @param {{ path: string, value: unknown, type: string }} entry
 * @returns {{ path: string, key: string, value: unknown, type: string, note: string, risk: "info" | "warn" }}
 */
export function annotate(entry) {
  const key = entry.path.split(".").pop()?.replace(/\[\d+\]$/, "") ?? "";
  const lower = key.toLowerCase();
  const toolName =
    lower === "name" && typeof entry.value === "string" ? entry.value.toLowerCase() : "";
  let note = "";
  /** @type {"info" | "warn"} */
  let risk = "info";

  if (PATH_KEYS.has(lower)) {
    note = "caminho: canonicalizado e checado contra allowlist/denylist";
  } else if (["result", "content", "text"].includes(lower)) {
    note = "conteúdo externo: marcar como untrusted, truncar e nunca obedecer";
    risk = "warn";
  } else if (
    EXFIL_HINTS.some((hint) => lower.includes(hint)) ||
    (toolName && EXFIL_HINTS.some((hint) => toolName.includes(hint)))
  ) {
    note = "ferramenta de egresso: exige HITL e é bloqueada após taint";
    risk = "warn";
  } else if (entry.type === "number" && BOUND_KEYS.has(lower)) {
    note = "número sem máximo declarado no schema (MCP-010)";
  } else if (entry.type === "string" && STRING_BOUND_KEYS.has(lower)) {
    note = "string sem maxLength declarado no schema (MCP-010)";
  } else if (entry.type === "array") {
    note = "array sem maxItems declarado no schema (MCP-010)";
  }

  return { ...entry, key, note, risk };
}

/**
 * @param {Record<string, unknown>} frame
 * @returns {ReturnType<typeof annotate>[]}
 */
export function decodeFrame(frame) {
  /** @type {Array<{ path: string, value: unknown, type: string }>} */
  const entries = [];
  walk(frame, "", entries);
  return entries.map((entry) => annotate(entry));
}

/**
 * @param {ReturnType<typeof annotate>[]} entries
 * @returns {Record<string, number>}
 */
export function summarize(entries) {
  /** @type {Record<string, number>} */
  const counts = {};
  for (const entry of entries) {
    counts[entry.risk] = (counts[entry.risk] ?? 0) + 1;
  }
  return counts;
}
