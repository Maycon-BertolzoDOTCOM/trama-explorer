#!/usr/bin/env python3
"""Gera a topologia do Explorer a partir dos documentos de segurança do trama.

Lê docs/seguranca/TRUST_BOUNDARIES.md e produz JSON determinístico (sem
timestamp), com o sha256 da fonte. Falha alto se o documento não tiver zonas
ou arestas, ou se uma aresta apontar para zona inexistente.

Uso:
    python3 explorer/scripts/build_data.py
    python3 explorer/scripts/build_data.py --source docs/... --out explorer/src/data/topology.json
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SOURCE = REPO_ROOT / "docs" / "seguranca" / "TRUST_BOUNDARIES.md"
DEFAULT_OUT = REPO_ROOT / "explorer" / "src" / "data" / "topology.json"
GENERATOR_VERSION = "0.1.0"

_ZONE_RE = re.compile(r"^(Z\d+)(?:\s+(.*))?$")
_EDGE_RE = re.compile(r"^F\d+$")
_SPLIT_TRANSITION = re.compile(r"\s*(?:↔|→|->)\s*")

# Versão pública: remove detalhes operacionais de falhas ainda não corrigidas.
# O texto bruto continua em docs/seguranca/ no repositório privado.
PUBLIC_OVERRIDES: dict[str, dict[str, str]] = {
    "F1": {
        "gap": "O agente herda o ambiente do operador; isolamento real exige sandbox explícito."
    },
    "F5": {
        "gap": "A cobertura de autenticação é parcial e precisa ser revisada por endpoint."
    },
    "F9": {
        "gap": "Permissões de arquivo e retenção exigem revisão contínua."
    },
}


def _plain(text: str) -> str:
    """Remove marcação markdown simples para exibição em texto."""
    return text.replace("**", "").replace("`", "").strip()


def _cells(line: str) -> list[str]:
    return [cell.strip() for cell in line.strip().strip("|").split("|")]


def _is_separator(cells: list[str]) -> bool:
    return bool(cells) and all(set(cell) <= {"-", ":"} and cell for cell in cells)


def parse_markdown(text: str) -> tuple[list[dict], list[dict]]:
    zones: list[dict] = []
    edges: list[dict] = []
    seen_zones: set[str] = set()
    seen_edges: set[str] = set()

    for line in text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = _cells(line)
        if len(cells) < 3 or _is_separator(cells):
            continue
        head = cells[0]
        zone_match = _ZONE_RE.match(head)
        if zone_match:
            zone_id = zone_match.group(1)
            if zone_id in seen_zones:
                raise ValueError(f"zona duplicada: {zone_id}")
            seen_zones.add(zone_id)
            inline_label = (zone_match.group(2) or "").strip()
            if inline_label:
                label = inline_label
                description = cells[1] if len(cells) > 1 else ""
                trust = cells[2] if len(cells) > 2 else ""
            else:
                label = cells[1] if len(cells) > 1 else ""
                description = cells[2] if len(cells) > 2 else ""
                trust = cells[3] if len(cells) > 3 else ""
            zones.append(
                {
                    "id": zone_id,
                    "label": _plain(label),
                    "description": _plain(description),
                    "trust": _plain(trust),
                }
            )
        elif _EDGE_RE.match(head):
            if len(cells) < 5:
                raise ValueError(f"aresta {head} incompleta: {cells}")
            if head in seen_edges:
                raise ValueError(f"aresta duplicada: {head}")
            seen_edges.add(head)
            transition = _SPLIT_TRANSITION.split(cells[1])
            if len(transition) != 2:
                raise ValueError(f"transição inválida em {head}: {cells[1]!r}")
            edges.append(
                {
                    "id": head,
                    "from": transition[0],
                    "to": transition[1],
                    "crosses": _plain(cells[2]),
                    "control": _plain(cells[3]),
                    "gap": _plain(cells[4]),
                    "note": _plain(cells[5]) if len(cells) > 5 else "",
                }
            )
    return zones, edges


def build(source: Path, raw: bool = False) -> dict:
    if not source.is_file():
        raise SystemExit(f"fonte não encontrada: {source}")
    source_bytes = source.read_bytes()
    zones, edges = parse_markdown(source_bytes.decode("utf-8", errors="replace"))

    if not zones:
        raise SystemExit("nenhuma zona encontrada no documento")
    if not edges:
        raise SystemExit("nenhuma aresta encontrada no documento")

    known = {zone["id"] for zone in zones}
    synthetic: dict[str, dict] = {}
    for edge in edges:
        for side in ("from", "to"):
            endpoint = edge[side]
            match = re.match(r"^(Z\d+)", endpoint.strip())
            if match:
                zone_id = match.group(1)
                if zone_id not in known:
                    raise SystemExit(
                        f"aresta {edge['id']} referencia zona inexistente: {zone_id}"
                    )
                edge[side] = zone_id
            else:
                zone_id = (
                    "EXT_" + re.sub(r"[^A-Za-z0-9]+", "_", endpoint).strip("_").upper()
                )
                synthetic.setdefault(
                    zone_id,
                    {
                        "id": zone_id,
                        "label": endpoint,
                        "description": "fronteira externa citada no documento",
                        "trust": "externo",
                    },
                )
                edge[side] = zone_id
    zones.extend(synthetic[key] for key in sorted(synthetic))

    if not raw:
        for edge in edges:
            edge.update(PUBLIC_OVERRIDES.get(edge["id"], {}))

    return {
        "version": GENERATOR_VERSION,
        "public_sanitized": not raw,
        "source": {
            "path": str(source.relative_to(REPO_ROOT)),
            "sha256": hashlib.sha256(source_bytes).hexdigest(),
        },
        "zones": zones,
        "edges": edges,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument(
        "--raw",
        action="store_true",
        help="não sanitiza detalhes internos (uso interno, nunca para o build público)",
    )
    args = parser.parse_args(argv)

    data = build(args.source, raw=args.raw)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(
        json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    print(
        f"{args.out}: {len(data['zones'])} zonas, {len(data['edges'])} arestas "
        f"(fonte sha256 {data['source']['sha256'][:12]}…)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
