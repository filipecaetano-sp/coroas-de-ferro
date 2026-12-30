"""Consolida saídas do motor sem simular mecânicas em Python. Uso no guia ECONOMIA.md."""
from pathlib import Path
import sys,json,csv,statistics
d=Path(sys.argv[1])
dest=Path(sys.argv[2])
dest.mkdir(parents=True,exist_ok=True)

def ler(arq):
    return json.loads((d/(arq+'.json')).read_text())

def tabela(nome,campos,linhas):
    with (dest/(nome+'.csv')).open('w',newline='',encoding='utf-8') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(campos.split())
        w.writerows(linhas)

dados=ler('def')
antes=ler('base')
tabela('edificios','tipo nivel madeira comida pedra ferro segundos hora dia capacidade retorno_h antes_mad antes_com antes_ped antes_fer antes_seg antes_hora antes_retorno_h',
       ([r['nome'],r['n'],*r['cost'],r['sec'],r['hora'],r['dia'],r['teto'],r['retorno'],*a['cost'],a['sec'],a['hora'],a['retorno']] for r,a in zip(dados['tabela'],antes['tabela'],strict=True)))
tabela('caminho','nivel madeira comida pedra ferro horas_brutas filas piso_teorico_h obras',
       ([x['n'],*x['custo'],round(x['horas'],2),x['filas'],round(x['piso'],2),' / '.join(x['lista'])] for x in dados['caminho']))
tabela('militar','classe tier madeira comida pedra ferro treino_seg cura_mad cura_com cura_ped cura_fer cura_seg consumo_h',
       ([x['i'],x['tier'],*x['treino']['cost'],x['treino']['sec'],*x['cura']['cost'],x['cura']['sec'],x['consumo']] for x in dados['tropas']))
tabela('pesquisas','estudo nivel madeira comida pedra ferro segundos',([x['nome'],x['n'],*x['cost'],x['sec']]for x in dados['estudos']))
for k in ('pacotes','vip'):
    tabela(k,' '.join(dados[k][0]),([json.dumps(v,ensure_ascii=False) if isinstance(v,dict) else v for v in x.values()] for x in dados[k]))
riscos=[]
for grupo in ler('risco')['resultados']:
    for perda in (.1,.25,.5,1):
        ensaios=[x for x in grupo['amostra'] if x['frac']==perda]
        def med(k):
            v=[e[k]for e in ensaios if e[k]!=None]
            return round(statistics.median(v),3) if v else None
        riscos.append([grupo['nivel'],grupo['visitas'],perda,len(ensaios),med('feridos'),med('mortos'),med('fila'),med('diasEquivalentes'),sum(e['diasEquivalentes']==None for e in ensaios)])
tabela('perdas','castelo visitas perda amostras feridos mortos fila_minima_seg dias_equivalentes sem_renda',riscos)
rel=['# Safra · medições','', '## Dias desde a criação até concluir o castelo','',
     '|Campanha|5|10|15|20|25|30|35|40|','|---|---:|---:|---:|---:|---:|---:|---:|---:|']
resumo=[]
fluxos=[]
def registro(nome,p):
    resumo.append([nome,p['dia'],p['castelo'],p['poder'],p['militar'],p['exercito'],p['pesquisa'],p['obras'],p.get('diasComAvanco'),p['ocioso'],p['acelerado'],p['aceleradorHoras'],p['coletas'],p['caca'].get('vitorias'),*p['recursos'],*p['producaoHora'],p['consumoHora'],p['gargalo']])
for fase,seed in [('antes',1),('depois',1),('validacao',23)]:
    for nome in ['ativo','casual']:
        pontos=ler(f'{fase}/{nome}-{seed}')['pontos']
        s=pontos[-1]
        linha=[s['campanha']['niveis'].get(str(n)) for n in range(5,41,5)]
        rel.append('|'+fase+' '+nome+'|'+ '|'.join('—' if x is None else f'{x:.2f}' for x in linha)+'|')
        for p in pontos:registro(fase+'-'+nome,p)
        if fase=='validacao':
            for causa,val in s['porMaterial'].items():fluxos.append([nome,causa,*val])
rel+=['','Antes e depois usam a semente 1 na versão anterior e no primeiro ajuste. Validação usa 23 com o ajuste final. Campanhas de 730 dias com rivais locais e sem pagamentos. Uma semente por combinação não estima a distribuição da população.','',
      '## Perfis no dia 90','','|Perfil|Castelo|Poder|Tropas|Pesquisas|Dias com avanço|Ociosidade de obra (%)|Horas aceleradas|', '|---|---:|---:|---:|---:|---:|---:|---:|']
for nome in 'casual moderado ativo intensivo economico guerra ocasional frequente atacado retorno'.split():
    pontos=ler('guerra-real' if nome=='guerra' else 'perfis/'+nome)['pontos']
    for p in pontos:registro('curto-'+nome,p)
    s=pontos[-1]
    rel.append('|'+nome+'|'+'|'.join(str(s[k]) for k in ['castelo','poder','exercito','pesquisa','diasComAvanco','ocioso','acelerado'])+'|')
tabela('campanhas','campanha dia castelo poder militar tropas pesquisas obras dias_avanco ocioso_pct acelerado_h estoque_tempo_h coletas vitorias_pve madeira comida pedra ferro mad_h com_h ped_h fer_h consumo_h gargalo',resumo)
tabela('movimentos','campanha causa madeira comida pedra ferro',fluxos)
rel+=['','Semente 71. Rivais sem turnos autônomos salvo no cenário de guerra, que precisou dos turnos para gerar defensores. Houve 29 incursões nessa execução. Retorno pausa do dia 30 ao 59. Atacado perde 25% dos soldados presentes a cada sétimo dia elegível. O dano passa pelo hospital. As compras são simulações. Avanço conta dias distintos de conclusão de obra, pesquisa ou forja. Ociosidade é a fração das filas de obras sem trabalho.','','## Como ler os anexos','',
      '- Edifícios, pesquisas e caminho usam segundos ou horas indicados no cabeçalho. Custos por nível, sem somar níveis anteriores. Caminho conta uma unidade por requisito, sem assumir que todas as filas rodam juntas.',
      '- Militar usa 100 soldados por linha, cidade sintética maximizada e demais estudos zerados. Pacotes mostram a soma de preços individuais dos itens em moedas e horas segundo o catálogo, sem cobrar dinheiro.',
      '- Perdas reúne 2.560 semanas sintéticas com posições de partida fixas por faixa, sem mapa. São 20 amostras por combinação de castelo, visitas e percentual de baixas. Colunas de feridos, mortos, fila e dias são medianas. Dias equivalentes dividem custo ponderado de cura e reposição por retirada média diária ponderada. A fila é um piso com escolas separadas. Não são previsões de vitória ou de prazo garantido.',
      '- Movimentos soma deltas lançados no caixa, sem recontar estoques como emissão. Coleta é retirada dos lotes. Retorno pode misturar saques, pontos e expedições. Manutenção e produção ainda no lote ficam fora do livro de caixa.']
(dest/'RESULTADOS.md').write_text('\n'.join(rel)+'\n')
