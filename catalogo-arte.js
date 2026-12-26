// Catálogo central da arte das construções: categoria, evolução, etapas de obra, âncora e escala de cada tipo.
// Toda escolha de desenho passa por aqui; as medidas de cada peça modelada vêm de arquitetura-geom.js (ARQ), gerado com a arte.
// âncora "lote": a peça guarda a posição em relação ao canto de trás de um lote de 2×2 células e cresce com o lote.
// âncora "base": pintura apoiada pelo centro da base, na largura indicada.
const FAIXAS_SEIS=[3,8,14,20,28,40],FAIXAS_QUATRO=[5,14,24,40]
const NOMES_SEIS=['Colmo e madeira','Tábua e pedra','Telha de barro','Cantaria','Cantaria nobre','Cantaria real']
const NOMES_TENDA=['Barraca de campanha','Tenda de oficiais','Acampamento de guerra','Pavilhão militar','Pavilhão nobre','Pavilhão real']
const NOMES_JAZIDA=['Frente aberta','Frente com guindaste','Oficina de telha','Galeria de cantaria','Galeria nobre','Galeria real']
const NOMES_QUATRO=['Pedra e madeira','Pedra aparelhada','Cantaria nobre','Cantaria real']
const seis=(id,categoria,nomes=NOMES_SEIS)=>({id,categoria,ancora:'lote',lote:2,faixas:FAIXAS_SEIS,nomes,arte:'arq_'+id+'_',obra:'arq_'+id+'_obra_'})
const quatro=(id,categoria)=>({id,categoria,ancora:'lote',lote:2,faixas:FAIXAS_QUATRO,nomes:NOMES_QUATRO,arte:'arq_'+id+'_',obra:'arq_'+id+'_obra_'})
const CATALOGO_ARTE={
  1:seis('serraria','producao'),2:seis('quartel','militar'),3:seis('hospital','assistencia'),4:seis('deposito','civil'),5:seis('fazenda','producao'),
  6:seis('pedreira','producao',NOMES_JAZIDA),7:seis('mina','producao',NOMES_JAZIDA),8:seis('academia','civil'),9:seis('campo_tiro','militar'),10:seis('estabulo','militar'),
  11:seis('oficina','militar'),14:seis('embaixada','civil'),15:seis('praca_reuniao','militar'),16:seis('tenda','militar',NOMES_TENDA),
  61:seis('mercado','comercio'),62:quatro('salao','militar'),63:seis('ferraria','comercio'),64:seis('taverna','comercio'),65:quatro('poco','civil'),
}
// Equipamento que aparece quando um prédio já pronto está em melhoria ou demolição.
const ARTE_CANTEIRO={andaime:'arq_obra_andaime',madeira:'arq_obra_madeira',pedra:'arq_obra_pedra',entulho:'arq_obra_entulho'}
function arteEstagio(tipo,nivel){const c=CATALOGO_ARTE[tipo];if(!c)return 0;const n=c.faixas.findIndex(f=>nivel<=f);return n<0?c.faixas.length:n+1}
function arteDoNivel(tipo,nivel){const c=CATALOGO_ARTE[tipo];return c?c.arte+arteEstagio(tipo,Math.max(1,nivel)):null}
function arteFaixa(tipo,nivel){const c=CATALOGO_ARTE[tipo],n=arteEstagio(tipo,nivel);return (n>1?c.faixas[n-2]+1:1)+'–'+c.faixas[n-1]}
function arteNome(tipo,nivel){return CATALOGO_ARTE[tipo].nomes[arteEstagio(tipo,nivel)-1]}
// Medidas em px do jogo num lote de 2×2: largura, altura, deslocamento da âncora e densidade do arquivo.
function arteMedidas(id){const m=ARQ[id];return m?{largura:m[0],altura:m[1],x:m[2],y:m[3],densidade:m[4]||2.6}:null}
