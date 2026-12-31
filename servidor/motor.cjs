'use strict'
// O mesmo motor do aparelho (core.js, gerado de *.ts), carregado sem tela, relógio ou armazenamento.
const fs = require('node:fs'), path = require('node:path')
const NOMES = 'taxes,posicaoValores,ESCALA_MERCADO,posicaoItens,posicaoMarchas,HOURU,rate,upkeepPerHour,size,tratoCom,holdsGrudge,rankValue,emFaixa,wakeCup,chefeSino,cercoGrau,simulate,newWorld,act,governors,power,migrate,valid,compactHistory,beaconIntel,sum,ensureLayout,suggestParcel,fichaPessoal,same,toEntities,fromEntities,allied,ingressa,desocupa,iaAposenta,iaOrdem,iaFicha,iaTodos,iaNomeOk,IA_ERROS,PERSONALITIES,PROVINCIAS,provinciaDe,inRealm,cityGap,distance,adminOverview,watchFlows,RULES,RULES_VERSION,REINO_FUNDADOR,' +
  'perfilPublico,perfilApresentacao,perfilSocial,podeVer,privacidadeDe,codigoGovernador,socialNovo,socialValido,socialAplicar,socialModerar,socialRelacao,socialCurtidas,socialCurtiu,socialBloqueou,socialBarrados,socialAmigos,socialPedidos,chatChave,chatContexto,chatTemAcesso,chatRecusa,textoSocial,cartaoRelatorio,cartaoPerfil,cartaoReuniao,fotoLimpar,DENUNCIA_MOTIVOS,' +
  'RELATO,AVISO_TIPOS,AJUSTES,RELATO_SISTEMA,FALHA_COMANDO,FALHA_TIPOS,falhaLimpar,falhaMarca'
module.exports = Function(fs.readFileSync(path.join(__dirname, '../core.js'), 'utf8') + ';return {' + NOMES + '}')()
