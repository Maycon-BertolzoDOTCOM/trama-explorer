// @ts-check

/**
 * @typedef {{ id: string, label: string, description: string, trust: string }} Zone
 * @typedef {{ id: string, from: string, to: string, crosses: string, control: string, gap: string }} Edge
 * @typedef {{ version: string, source: { path: string, sha256: string }, zones: Zone[], edges: Edge[] }} Topology
 * @typedef {{ kind: "zone" | "edge", id: string }} Selection
 */

/**
 * Valida a topologia. Lança Error com a primeira inconsistência encontrada.
 * @param {Topology} data
 * @returns {Topology}
 */
export function validateTopology(data) {
  if (!data || !Array.isArray(data.zones) || !Array.isArray(data.edges)) {
    throw new Error("topologia inválida: zones/edges ausentes");
  }
  const zones = new Set();
  for (const zone of data.zones) {
    if (!zone.id || !zone.label) throw new Error("zona sem id ou label");
    if (zones.has(zone.id)) throw new Error(`zona duplicada: ${zone.id}`);
    zones.add(zone.id);
  }
  const edges = new Set();
  for (const edge of data.edges) {
    if (!edge.id) throw new Error("aresta sem id");
    if (edges.has(edge.id)) throw new Error(`aresta duplicada: ${edge.id}`);
    edges.add(edge.id);
    for (const side of [edge.from, edge.to]) {
      if (!zones.has(side)) {
        throw new Error(`aresta ${edge.id} aponta para zona inexistente: ${side}`);
      }
    }
  }
  return data;
}

/**
 * @param {Topology} data
 * @param {string} id
 * @returns {Zone | null}
 */
export function zoneById(data, id) {
  return data.zones.find((zone) => zone.id === id) ?? null;
}

/**
 * @param {Topology} data
 * @param {string} id
 * @returns {Edge | null}
 */
export function edgeById(data, id) {
  return data.edges.find((edge) => edge.id === id) ?? null;
}

/**
 * @param {Topology} data
 * @param {string} zoneId
 * @returns {Edge[]}
 */
export function edgesOf(data, zoneId) {
  return data.edges.filter((edge) => edge.from === zoneId || edge.to === zoneId);
}

/**
 * @param {Topology} data
 * @param {string} zoneId
 * @returns {string[]}
 */
export function neighbors(data, zoneId) {
  const found = new Set();
  for (const edge of edgesOf(data, zoneId)) {
    found.add(edge.from === zoneId ? edge.to : edge.from);
  }
  return [...found].sort();
}

/**
 * Caminho mais curto no grafo não direcionado (BFS).
 * @param {Topology} data
 * @param {string} from
 * @param {string} to
 * @returns {string[] | null}
 */
export function shortestPath(data, from, to) {
  if (from === to) return [from];
  /** @type {string[][]} */
  const queue = [[from]];
  const seen = new Set([from]);
  while (queue.length > 0) {
    const path = queue.shift();
    if (!path) break;
    const last = path[path.length - 1];
    for (const next of neighbors(data, last)) {
      if (seen.has(next)) continue;
      const candidate = [...path, next];
      if (next === to) return candidate;
      seen.add(next);
      queue.push(candidate);
    }
  }
  return null;
}

const PRESET = {
  Z0: [0.16, 0.14],
  Z1: [0.36, 0.30],
  Z2: [0.58, 0.30],
  Z3: [0.80, 0.16],
  Z4: [0.85, 0.58],
  Z5: [0.42, 0.80],
  Z6: [0.64, 0.72],
};

/**
 * Layout determinístico: posições fixas para Z0–Z6 e anel para as demais.
 * @param {Topology} data
 * @param {number} width
 * @param {number} height
 * @returns {Map<string, { x: number, y: number }>}
 */
export function layout(data, width = 900, height = 520) {
  /** @type {Map<string, { x: number, y: number }>} */
  const positions = new Map();
  const unknown = [];
  for (const zone of data.zones) {
    const preset = PRESET[zone.id];
    if (preset) {
      positions.set(zone.id, { x: preset[0] * width, y: preset[1] * height });
    } else {
      unknown.push(zone.id);
    }
  }
  unknown.forEach((id, index) => {
    const angle = (Math.PI * 2 * index) / Math.max(1, unknown.length) + Math.PI / 6;
    const radiusX = width * 0.44;
    const radiusY = height * 0.42;
    positions.set(id, {
      x: width / 2 + Math.cos(angle) * radiusX,
      y: height / 2 + Math.sin(angle) * radiusY,
    });
  });
  return positions;
}

/**
 * Ponto médio deslocado perpendicularmente, para o rótulo da aresta.
 * @param {{ x: number, y: number }} a
 * @param {{ x: number, y: number }} b
 * @param {number} offset
 * @returns {{ x: number, y: number }}
 */
export function edgeMidpoint(a, b, offset = 0) {
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  return {
    x: midX + (-dy / length) * offset,
    y: midY + (dx / length) * offset,
  };
}

/**
 * Layout determinístico do diagrama de sequência: uma lifeline por zona
 * usada pelas arestas e uma mensagem por aresta, na ordem do documento.
 * @param {Topology} data
 * @param {number} width
 * @param {number} height
 * @returns {{
 *   lanes: Array<{ id: string, x: number }>,
 *   messages: Array<{ id: string, from: string, to: string, x1: number, x2: number, y: number, label: string }>,
 *   top: number,
 *   bottom: number
 * }}
 */
export function sequenceLayout(data, width = 900, height = 520) {
  const used = new Set();
  for (const edge of data.edges) {
    used.add(edge.from);
    used.add(edge.to);
  }
  const order = data.zones.filter((zone) => used.has(zone.id)).map((zone) => zone.id);
  const count = order.length;
  const padX = 80;
  const laneGap = count > 1 ? (width - padX * 2) / (count - 1) : 0;
  /** @type {Map<string, number>} */
  const laneX = new Map(order.map((id, index) => [id, padX + laneGap * index]));

  const top = 70;
  const bottom = height - 24;
  const stepY = data.edges.length > 0 ? (bottom - top) / data.edges.length : 0;

  const messages = data.edges.map((edge, index) => ({
    id: edge.id,
    from: edge.from,
    to: edge.to,
    x1: laneX.get(edge.from) ?? padX,
    x2: laneX.get(edge.to) ?? padX,
    y: top + stepY * (index + 0.5),
    label: edge.crosses,
  }));

  return {
    lanes: order.map((id) => ({ id, x: laneX.get(id) ?? padX })),
    messages,
    top,
    bottom,
  };
}
