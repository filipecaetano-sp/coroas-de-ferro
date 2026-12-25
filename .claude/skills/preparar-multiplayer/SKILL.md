---
name: preparar-multiplayer
description: Evoluir o Coroas de Ferro para jogo online (servidor autoritativo, contas, banco, concorrência, anti-exploit).
argument-hint: "[etapa]"
---

# Multiplayer: $ARGUMENTS

1. `docs/ARQUITETURA_MMO.md`: situação, contrato de comandos, ordem sugerida e limites. Fazer uma etapa por vez.
2. Servidor autoritativo reutilizando `core.js`; cliente só envia comando. Gateway remoto implementa `GameGateway`.
3. Toda escrita: idempotente, com versão esperada e transação; teste com duas sessões concorrentes.
4. Limites: só `127.0.0.1`, sem serviço pago, sem contratação, sem expor nada à internet.
5. Validar: `bash ferramentas/testar.sh servidor` e `saves`. Capacidade: `lab/carga.cjs`; declarar o que não foi medido.
6. Delegar a `security-multiplayer` só se a etapa for complexa.
