// Lições guiadas do Explorer. Cada passo aponta para um alvo real do grafo
// ou do inspetor de pacotes; o teste garante que nenhum alvo é inventado.
export const lessons = [
  {
    id: "L1",
    title: { pt: "Redes de confiança", es: "Redes de confianza" },
    steps: [
      {
        target: { kind: "zone", id: "Z0" },
        text: {
          pt: "O host é a raiz. O agente roda com o mesmo UID e herda sudo/docker; não existe fronteira de SO entre vocês.",
          es: "El host es la raíz. El agente corre con el mismo UID y hereda sudo/docker; no hay frontera de SO entre ustedes.",
        },
      },
      {
        target: { kind: "edge", id: "F2" },
        text: {
          pt: "O agente chama servidores MCP. Cada ferramenta exposta é uma capacidade concreta, não uma conversa.",
          es: "El agente llama servidores MCP. Cada herramienta expuesta es una capacidad concreta, no una conversación.",
        },
      },
      {
        target: { kind: "edge", id: "F3" },
        text: {
          pt: "Conteúdo externo entra por aqui. É a fronteira onde dado pode virar instrução se ninguém separar os dois.",
          es: "El contenido externo entra por aquí. Es la frontera donde un dato puede volverse instrucción si nadie separa ambos.",
        },
      },
      {
        target: { kind: "edge", id: "F7" },
        text: {
          pt: "A sandbox é o único lugar onde código não confiável deve rodar. Container compartilha kernel; VM não.",
          es: "La sandbox es el único lugar donde debe correr código no confiable. El contenedor comparte kernel; la VM no.",
        },
      },
    ],
  },
  {
    id: "L2",
    title: { pt: "Pacotes MCP", es: "Paquetes MCP" },
    steps: [
      {
        target: { kind: "packet", id: "pkt-01" },
        text: {
          pt: "initialize: handshake de protocolo e capacidades. Nenhuma ferramenta foi chamada ainda.",
          es: "initialize: handshake de protocolo y capacidades. Todavía no se llamó ninguna herramienta.",
        },
      },
      {
        target: { kind: "packet", id: "pkt-02" },
        text: {
          pt: "tools/call: nome da ferramenta e argumentos. É aqui que a allowlist e o schema decidem.",
          es: "tools/call: nombre de la herramienta y argumentos. Aquí deciden la allowlist y el esquema.",
        },
      },
      {
        target: { kind: "packet", id: "pkt-03" },
        text: {
          pt: "result: retorno externo. Deve ser marcado como untrusted, truncado e nunca obedecido.",
          es: "result: retorno externo. Debe marcarse como untrusted, truncarse y nunca obedecerse.",
        },
      },
      {
        target: { kind: "packet", id: "pkt-04" },
        text: {
          pt: "send_email depois de conteúdo externo: o taint bloqueia a exfiltração antes do backend.",
          es: "send_email después de contenido externo: el taint bloquea la exfiltración antes del backend.",
        },
      },
    ],
  },
  {
    id: "L3",
    title: { pt: "Decisões", es: "Decisiones" },
    steps: [
      {
        target: { kind: "packet", id: "pkt-02" },
        text: {
          pt: "ALLOW: ferramenta na allowlist, sem taint e com orçamento. O log registra o hash do payload.",
          es: "ALLOW: herramienta en la allowlist, sin taint y con presupuesto. El log registra el hash del payload.",
        },
      },
      {
        target: { kind: "packet", id: "pkt-03" },
        text: {
          pt: "QUARANTINE: conteúdo suspeito fica retido. O texto bruto não volta ao agente; só um resumo seguro.",
          es: "QUARANTINE: el contenido sospechoso queda retenido. El texto bruto no vuelve al agente; solo un resumen seguro.",
        },
      },
      {
        target: { kind: "packet", id: "pkt-04" },
        text: {
          pt: "BLOCK: a tríade letal é interrompida antes de tocar o servidor MCP.",
          es: "BLOCK: la tríada letal se interrumpe antes de tocar el servidor MCP.",
        },
      },
      {
        target: { kind: "edge", id: "F9" },
        text: {
          pt: "Toda decisão precisa virar evidência persistida. Sem registro, ALLOW e BLOCK são indistinguíveis depois.",
          es: "Toda decisión debe volverse evidencia persistida. Sin registro, ALLOW y BLOCK son indistinguibles después.",
        },
      },
    ],
  },
  {
    id: "L4",
    title: { pt: "Semiótica", es: "Semiótica" },
    steps: [
      {
        target: { kind: "edge", id: "F3" },
        text: {
          pt: "O mesmo pedido em verso pode mudar o interpretante: o filtro enxerga forma, não intenção.",
          es: "La misma petición en verso puede cambiar el interpretante: el filtro ve forma, no intención.",
        },
      },
      {
        target: { kind: "packet", id: "pkt-03" },
        text: {
          pt: "Um retorno externo pode carregar instrução disfarçada. A quarentena retém o bruto em vez de obedecer.",
          es: "Un retorno externo puede llevar una instrucción disfrazada. La cuarentena retiene el bruto en vez de obedecer.",
        },
      },
      {
        target: { kind: "zone", id: "Z4" },
        text: {
          pt: "Conteúdo externo é não confiável por origem, não por parecer malicioso.",
          es: "El contenido externo es no confiable por origen, no por parecer malicioso.",
        },
      },
      {
        target: { kind: "edge", id: "F10" },
        text: {
          pt: "A saída do modelo vira execução: é onde semiótica encontra permissão.",
          es: "La salida del modelo se vuelve ejecución: es donde la semiótica encuentra el permiso.",
        },
      },
    ],
  },
  {
    id: "L5",
    title: { pt: "Formal", es: "Formal" },
    steps: [
      {
        target: { kind: "edge", id: "F2" },
        text: {
          pt: "A allowlist precisa ser explícita. Sem ela, o default do sistema é permissivo.",
          es: "La allowlist debe ser explícita. Sin ella, el default del sistema es permisivo.",
        },
      },
      {
        target: { kind: "packet", id: "pkt-04" },
        text: {
          pt: "O taint é uma pré-condição formal, não um aviso no texto do prompt.",
          es: "El taint es una precondición formal, no un aviso en el texto del prompt.",
        },
      },
      {
        target: { kind: "edge", id: "F9" },
        text: {
          pt: "Evidência persistida fecha o ciclo: Completed implica AuditRecorded.",
          es: "La evidencia persistida cierra el ciclo: Completed implica AuditRecorded.",
        },
      },
      {
        target: { kind: "zone", id: "Z3" },
        text: {
          pt: "No gateway e no proxy a política vira decisão; no resto, ela é só declaração.",
          es: "En el gateway y el proxy la política se vuelve decisión; en el resto, es solo declaración.",
        },
      },
    ],
  },
];
