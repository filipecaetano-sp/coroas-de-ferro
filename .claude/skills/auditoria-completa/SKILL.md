---
name: auditoria-completa
description: Auditoria geral do Coroas de Ferro (código, integridade/multiplayer e visual). Usar só quando pedirem auditoria ou revisão completa.
argument-hint: "[escopo]"
---

# Auditoria: $ARGUMENTS

1. Primeiro o barato, sem subagente: `bash ferramentas/testar.sh tudo` (~9 min, uma vez só) e `docs/PENDENCIAS.md`.
2. Delegar no máximo três, em paralelo, um por área do escopo: `engineering-quality`, `security-multiplayer`,
   `art-design`. No pedido a cada um: escopo exato, resultado dos testes já obtido (não repetir) e até 10 achados.
3. Conferir cada achado importante no código antes de aceitar. Descartar o que não se sustentar.
4. Entregar lista única por gravidade: achado, `arquivo:linha`, efeito, correção sugerida. Não corrigir sem pedido.
