"""Uso: python3 ferramentas/relatorio-bienio.py ANTES DEPOIS CONTROLE > docs/0.75.0/ECONOMIA.md"""
import json,sys
from pathlib import Path
from statistics import median
antes,depois,controle=map(Path,sys.argv[1:])
sementes=[1,23,71]
dias=[1,7,30,60,90,180,365,730]
perfis=['ativo','casual','guerra','pausa','inativo','pagante']
def ler(pasta,nome):
    lotes=[]
    for s in sementes:
        js=json.loads((pasta/f'{nome}-{s}.json').read_text())
        a={p['dia']:p for p in js['pontos']}
        assert js['semente']==s and all(d in a for d in dias)
        assert all(min(p['recursos'])>=0 and 1<=p['castelo']<=40 for p in a.values())
        lotes.append(a)
    return lotes
def fmt(n,k=0):
    return f'{n:,.{k}f}'.translate(str.maketrans(',.','.,'))
def linha(*l):print('| '+' | '.join(map(str,l))+' |')
def cab(*l):
    print();linha(*l);linha(*['---' for _ in l])
def amostras(l,d,f):return [f(p[d]) for p in l]
def med(l,d,f):return median(amostras(l,d,f))
def total(p):return sum(p['recursos'])
def val(p):return p['mochila']['valorAtual']
a={n:ler(antes,n) for n in perfis[:3]}
b={n:ler(depois,n) for n in perfis}
c=ler(controle,'ativo')
print("""# Economia e progressão · 0.75.0

Simulação determinística com o motor compartilhado. Cada número nas tabelas é a mediana das sementes 1, 23 e 71, salvo indicação diferente. O saldo soma madeira, comida, pedra e ferro disponíveis na cidade. Reserva e itens fechados aparecem à parte. Somar materiais mede volume, sem supor que valem o mesmo. Nenhum gasto real foi feito.

## Resultado por horizonte

O ativo visita sete vezes ao dia, cerca de 12 minutos por sessão, e pode faltar 1 dia em 30. O casual visita duas vezes, cerca de 7 minutos, e pode faltar 1 dia em 7. A primeira visita dura 75 e 25 minutos, respectivamente. Guerra é um ensaio de perdas deliberado. A cada três dias elegíveis a partir do castelo 8 tenta atacar o rival com mais soldados usando uma fração do exército. Pausa interrompe as visitas entre os dias 30 e 180. Inativo para depois do dia 7. Pagante usa o perfil ativo e uma carteira simulada que tenta adquirir os pacotes de Madeira até Ouro por mês. Todos os demais usam apenas a parte gratuita da loja.

O roteiro escolhe ordens a cada seis minutos simulados e ao fim da visita. Usa agenda, coleta, ajuda, pesquisa, cura, pavilhão, mercado e aceleradores. Não representa uma pessoa aprendendo nem mede retenção. Sementes também alteram a data inicial e os ciclos do reino. Durante pausas há avanço até cada marco, sem resgates ou comandos de jogador.
""")
cab('Perfil','Dia','Castelo','Saldo','Reserva','Pacotes fechados¹','Carga fechada (h)','Aceleradores (h)','Tropas','Mortos²','Curados²','Obras do Legado²')
for n,l in b.items():
    for d in dias:
        def v(f,k=0):return fmt(med(l,d,f),k)
        linha(n,d,v(lambda p:p['castelo']),v(total),v(lambda p:p['reserva']),v(val),v(lambda p:p['mochila']['horas']),v(lambda p:p['aceleradorHoras'],1),v(lambda p:p['exercito']),v(lambda p:p['mortos']),v(lambda p:p['curados']),v(lambda p:p['campanha']['projetos']))
print("""
¹ Pacotes de valor fixo mais o equivalente dos carregamentos à produção de cada marco. O valor pode variar sem abrir um item. A coluna de horas discrimina parte desse valor. ² Acumulado. Obras incluem renovações.

## Comparação com a mesma rotina na 0.74

O controle na 0.75 desliga somente a decisão de investir. Os dois motores compartilham o mesmo roteiro. A diferença entre os dois cenários da versão nova inclui mudanças na estratégia e na produção que volta a caber depois de investir. Assim, o gasto acumulado não precisa coincidir com a diferença do saldo.
""")
cab('Perfil','Dia','0.74','0.75 sem investir','0.75 investindo','Variação vs. 0.74','Gasto acumulado no Legado')
for n,l in a.items():
    for d in dias:
        x,y=med(l,d,total),med(b[n],d,total)
        linha(n,d,fmt(x),fmt(med(c,d,total)) if n=='ativo' else '—',fmt(y),fmt((y/x-1)*100,1)+'%',fmt(med(b[n],d,lambda p:p['campanha']['gasto'])))
print('\n## Sensibilidade por semente\n')
cab('Perfil','Semente','Saldo 365','Saldo 730','Chegada ao 40 (dias)','Ataques a cidades','Vitórias','Derrotas','Loja simulada (R$)')
for n,l in b.items():
    for seed,run in zip(sementes,l):
        p=run[730];h=p['campanha']
        assert 0<=h['incursoes']-h['vitorias']-h['derrotas']<=1
        linha(n,seed,fmt(total(run[365])),fmt(total(p)),fmt(h['niveis']['40'],1) if '40' in h['niveis'] else '—',h['incursoes'],h['vitorias'],h['derrotas'],fmt(p['loja']['reais'],2))
print('\n## Quando cada nível ficou pronto\n\nDias de partida, incluindo períodos sem visita. Um traço significa que pelo menos duas sementes não chegaram ao marco em dois anos.')
cab('Nível',*perfis)
for k in range(1,41):
    dias_n=[med(l,730,lambda p:p['campanha']['niveis'].get(str(k),999)) for l in b.values()]
    linha(k,*[fmt(x,3) if x<999 else '—' for x in dias_n])
print('\n## Estoques e fluxos do ativo\n\nProdução é a taxa naquele instante. Fluxos acumulam todas as entradas ou saídas das categorias indicadas desde a fundação. Não são um balanço completo.')
cab('Dia','Madeira','Comida','Pedra','Ferro','Produção/h total','Comida consumida/h','Metas','Poço','Recolha local','Retornos','Treino','Cura','Pesquisa')
for d in dias:
    def v(f):return fmt(med(b['ativo'],d,f))
    linha(d,*[v(lambda p:p['recursos'][i]) for i in range(4)],v(lambda p:sum(p['producaoHora'])),v(lambda p:p['consumoHora']),*[v(lambda p:abs(sum(p['fluxo'].get(k,[0,0])))) for k in ['Meta do reino','Poço dos Desejos','Coleta','Retorno','train','heal','tech']])
print("""
## Limites de interpretação

- Atingir o castelo 40 não encerra a simulação. O roteiro alterna os três projetos, prioriza os menos desenvolvidos e exige saldo de pelo menos 135% de cada custo. Uma pessoa pode recusar todos e acumular mais.
- Pacotes antigos não expiram. O espaço por material, a entrega integral e a cota de 24 horas de produção por dia limitam a conversão, mas ainda se pode juntar patrimônio fechado. Pilhas de aceleradores também permanecem relevantes.
- O perfil de guerra procura o alvo mais difícil propositalmente. Sua taxa de vitória não estima o equilíbrio do PvP entre jogadores. Há 12 rivais controlados pelo motor e nenhum jogador remoto na simulação.
- Os roteiros não exercitam cooperação humana, todas as receitas da Ferraria, transferência entre contas ou temporadas competitivas. O objetivo do ensaio é detectar excesso, travas e recuperação. Para decidir limites definitivos ainda é preciso medir o uso real de cada rota.

## Reprodução

Usar o mesmo arquivo de simulação para todos os cenários. O campo de datas do motor é independente da data do computador.

```sh
git show c5be7d79e2566a9bcc86e504fbd8d16b832c06f9:core.js > /tmp/coroas074.js
bash ferramentas/bienio.sh /tmp/antes /tmp/coroas074.js ativo guerra casual
bash ferramentas/bienio.sh /tmp/depois core.js ativo guerra casual pausa inativo pagante
SEM_PROJETOS=1 bash ferramentas/bienio.sh /tmp/controle core.js ativo
python3 ferramentas/relatorio-bienio.py /tmp/antes /tmp/depois /tmp/controle
```""")
