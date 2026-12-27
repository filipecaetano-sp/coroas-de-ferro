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
