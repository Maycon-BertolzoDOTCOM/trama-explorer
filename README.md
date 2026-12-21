# Trama Explorer

Explorador educacional das fronteiras de confiança em agentes de IA.

- **Stack:** Svelte 5 + Vite, sem backend.
- **Dados:** gerados por `scripts/build_data.py` a partir dos documentos do projeto.
- **Testes:** `npm test`
- **Build:** `npm run build`

O site é estático: não acessa gateway, banco de dados nem dados de cliente.
A camada de dados pública é sanitizada por padrão (`build_data.py`); detalhes
operacionais internos não fazem parte deste repositório.
