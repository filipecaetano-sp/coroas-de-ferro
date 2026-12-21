# Coroas de Ferro 0.11.1 — Android

- APK gerado e assinado com uma nova identidade permanente, em pacote distinto para manter a instalação anterior intacta.
- Inclui as correções da auditoria 0.11.0: produção precisa, salvamento, hospital, poder, coleta por recurso, filas, treinamento de quantidade variável, correio com lidos e destinos explícitos.
- Novas correções da 0.11.1: exportação da partida consulta o estado mais recente; importação direciona o salvamento à campanha correta, preservando a outra; câmera é recentralizada após recuperação; seleção do mesmo arquivo é possível após cancelamento; efeitos sonoros respeitam volume zero; identificadores de comando têm fallback para WebViews sem randomUUID.
- Nove suítes de regras, lógica de UI e API passaram novamente. O décimo teste verificou migração de estados de duas campanhas realmente produzidos pelo APK 0.10.0, incluindo recursos, nível, inventário, tropas e frações de produção.
- Assinatura APK v2 validada pela implementação local em Python, com referência cruzada no APK 0.10.0 e rejeição de adulteração. Estrutura ZIP, CRC, alinhamento e classes.dex verificados. O HTML incorporado é igual ao entregue.
- O usuário não precisa desinstalar o jogo antigo. Exportar pela tela Ajustes na versão anterior, instalar a edição com nome Coroas de Ferro (novo) e importar o arquivo de partida permite transferir a campanha. Só remover a antiga após verificar o progresso.
- SDK Android e navegador de testes indisponíveis nesta execução. O código nativo do APK original foi preservado e empacotado com o novo código web. Não foi possível testar instalação real ou renderização visual em aparelho Android.
- As credenciais permanentes para futuras atualizações foram preparadas em arquivos privados separados. Não estão presentes no APK nem no ZIP de projeto.
