"""Execute após bash ferramentas/ano.sh com o mesmo diretório de resultados."""
from pathlib import Path
import sys,json
dir=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/sim')
modos={'casual':'Casual','ativo':'Ativo','intensivo':'Muito ativo','gratuito':'Gratuito sem resgate diário VIP','vip':'VIP gratuito sem loja','moderado':'Pagante moderado','pagante':'Pagante intensivo','militar':'Militar','economico':'Econômico','coleta':'Coleta','retorno':'Retorno após pausa'}
dias=[7,30,60,90,180,365]
r=['# Simulação anual de progressão','',
'Uma trajetória por perfil, semente 1. Os números descrevem o roteiro automático e não medem retenção de pessoas. A coluna de pesquisas soma níveis concluídos. O poder militar usa a função de classificação do jogo. Horas de obra são a soma das durações das filas encerradas, inclusive filas paralelas. Recursos em estoque na ordem madeira, comida, pedra e ferro, sem reserva nem itens.',
'',
'As visitas seguem ferramentas/progressao.js. No ensaio anual o roteiro toma decisões a cada seis minutos durante a sessão e mantém o avanço do relógio entre visitas. Casual faz duas visitas diárias, ativo sete e muito ativo doze, sujeitos a faltas. Gratuito usa o perfil casual sem colher o presente VIP. VIP usa o ativo sem acessar a Loja Real. Todos recebem os benefícios iniciais normais. O ensaio moderado tenta adquirir Ferro, Bronze e Prata a cada mês. O intensivo tenta um pacote de cada até Ouro. Não há pagamentos reais.',
'',
'Militar treina até 98% da capacidade dentro do orçamento e visita até oito acampamentos por dia. Econômico mira 32% e evita acampamentos. Coleta mira 80% e evita também caçadas. Retorno pula as visitas dos dias 30 a 59. Não há guerra entre jogadores humanos no ensaio.',
'','| Perfil | 7 d | 30 d | 60 d | 90 d | 180 d | 365 d |','|---|---:|---:|---:|---:|---:|---:|']
det=[]
for k,v in modos.items():
 pontos=[p for p in json.loads((dir/(k+'.json')).read_text())['pontos'] if p['dia'] in dias]
 assert [p['dia'] for p in pontos]==dias
 r.append('| '+v+' | '+' | '.join(str(p['castelo']) for p in pontos)+' |')
 det+=['','## '+v,'','| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |','|---:|---:|---:|---:|---:|---|---:|---|']
 for p in pontos:
  det.append('| '+' | '.join(map(str,[p['dia'],p['castelo'],p['militar'],p['exercito'],p['pesquisa'],' / '.join(map(str,p['recursos'])),p['horasObra'],p['gargalo']]))+' |')
Path('docs/0.73.0/ECONOMIA.md').write_text('\n'.join(r+det)+'\n')
res=['','## Fluxos acumulados aos 365 dias','','Valores em milhões de unidades, somando materiais sem ajuste de valor relativo. A coleta interna inclui recolhimentos. Retorno agrega cargas que chegaram de marchas. Mercado é o saldo nominal das trocas, sem corrigir preços relativos. As colunas não incluem todas as rubricas. Gastos dos perfis pagantes são fictícios, em reais, e dependem de viradas de mês civil.','','| Perfil | Coleta interna | Retorno | Poço | Obras | Pesquisa | Treino | Cura | Saques sofridos | Mercado | Horas aceleradas | Gasto simulado |','|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
for k,v in modos.items():
 p=json.loads((dir/(k+'.json')).read_text())['pontos'][-1]
 def fluxo(*fontes):
  return sum(sum(x) for a,x in p['fluxo'].items() if a.startswith(fontes))/1e6
 dados=[fluxo('Coleta'),fluxo('Retorno'),fluxo('Poço'),-fluxo('build','Obra agendada'),-fluxo('tech'),-fluxo('train'),-fluxo('heal'),-fluxo('Saque'),fluxo('Mercado'),p['acelerado'],p.get('loja',{}).get('reais',0)]
 res.append('| '+v+' | '+' | '.join(f'{x:.2f}'.replace('.',',') for x in dados)+' |')
with Path('docs/0.73.0/ECONOMIA.md').open('a') as f:f.write('\n'.join(res)+'\n')
