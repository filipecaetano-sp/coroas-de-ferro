> Notas históricas da 0.11–0.13. Procedimento, chave e certificado atuais: `docs/BUILD.md`.

# Atualização 0.13.0

Mesmo identificador e assinatura da 0.12.0, versionCode 14. Atualização direta; exporte a partida por precaução.

# Atualização 0.12.0

Mesmo pacote e assinatura da versão 0.11.1; o versionCode foi aumentado para 13. A atualização é direta, sem reinstalação. O fluxo de migração abaixo segue aplicável à versão 0.10.0.

# Coroas de Ferro — distribuição Android 0.11.1

A instalação 0.11.1 usa o identificador permanente `br.com.valedouro.coroas.v2`, nome visível Coroas de Ferro (novo), código de versão 12 e versão mínima Android 8.0 (API 26). O APK de 0.10.0 usava outro identificador e outro certificado. A coexistência é intencional para preservar os dados da instalação anterior.

## Migração de jogador
1. No jogo antigo, Ajustes → Exportar partida; salve o JSON.
2. Instale a nova versão sem desinstalar a anterior.
3. No novo jogo, Ajustes → Importar partida, escolha o JSON, confirme. Caso tenha duas campanhas, exporte e importe cada uma. Cada arquivo é direcionado à campanha correta.
4. Só remova a instalação antiga depois de confirmar que o progresso foi recuperado.

## Build
O HTML é gerado por `bash build.sh`. O comando `bash android.sh` exige as variáveis `KEY` apontando para o PKCS12 particular e `KEY_PASSWORD_FILE` apontando para o arquivo particular de senha. Essas credenciais foram armazenadas fora deste projeto: não as inclua em repositório ou arquivo distribuído.

Com o SDK Android disponível, a rotina compila o código Java e os recursos, alinha e assina com apksigner. Sem SDK, o script usa o wrapper nativo compilado de nosso APK original 0.10.0, preservado em `wrapper.zip`. O empacotador Python (cryptography) regrava o manifesto binário, atualiza a identidade do pacote de recursos, inclui o HTML, alinha entradas armazenadas e assina segundo o esquema APK Signature Scheme v2. Alterações futuras no Java ou recursos nativos exigem o SDK; alterações HTML/CSS/JS não.

Sempre aumente o versionCode do manifesto para novas versões e use a mesma chave privada. Não gere uma chave de substituição sem planejar migração. O certificado da distribuição 0.11.1 tem SHA-256:
`d83bca8c6c8b4d23231386ffad46e94674b7d6869c89f5a0e74565f757b9d7c5`.

## Validação
O verificador local confirmou a assinatura v2 do APK anterior, previamente produzido por apksigner, e da nova versão; um arquivo propositalmente adulterado falhou. Foram verificados manifesto binário, pacote, atividade Java, alinhamento ZIP, CRC, DEX original e HTML byte a byte. O teste de migração usa dados gerados pelo motor do APK anterior. Não foi executado o Android PackageManager nem houve teste em aparelho físico nesta rodada, porque SDK e navegador de teste estão ausentes.
