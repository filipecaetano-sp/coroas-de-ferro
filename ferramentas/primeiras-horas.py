"""Compara cada duração partindo de uma cidade nova, sem editar o motor nem o relógio do aparelho."""
from pathlib import Path
import json,os,statistics,subprocess,sys
if len(sys.argv)!=2:raise SystemExit("Informe o caminho do motor da versão 0.74.0")
rotina=Path('ferramentas/progressao.js').read_bytes()
def executa(motor,m,modo,semente):
    env={k:v for k,v in os.environ.items() if k not in {'ANUAL','SEM_PROJETOS','SEMCACA'}}
    env.update(PERFIL='ativo',ESTILO=modo,LOJA='gratis',MINUTOS=str(m),SEMENTE=str(semente),JSON='1')
    j=json.loads(subprocess.check_output(['node'],input=motor+b'\n'+rotina,env=env))['pontos'][0]
    assert j['min']==m and j['dia']==m/1440
    assert j['tutorial']==('pulado' if modo=='pular' else 'concluido')
    return j
def n(x):return f"{x:,}".replace(',','.')
print("""# Primeira sessão · 0.75.0

Cada duração começa de uma conta nova e termina com a última rodada de comandos. Medianas das sementes 1, 23 e 71. Perfil ativo, loja gratuita, sem pausa até o marco, decisões espaçadas de 20 a 120 segundos. As duas rotas registram o governante. A normal segue os alvos de Sir Aldric, com 2 segundos por ação e espera das filas. A outra usa a ordem de pular logo após o prólogo. Depois, as duas usam o roteiro automático. Ambas tentam usar o Poço quando disponível. A coluna de tutorial é o estado final observado. A disponibilidade de um prêmio depende da ação efetiva.

O saldo soma os quatro materiais da cidade. Pacotes contabilizam recursos de valor fixo, inclusive nos baús. As horas de produção guardadas são adicionais. A última coluna mede a entrada bruta pelas metas, antes dos gastos. Não equivale ao saldo. Os tempos são de simulação, sem espera humana para ler ou escolher.

| Minutos | Motor | Rota | Tutorial | Castelo | Tropas | Saldo | Reserva | Pacotes | Carga (h) | Metas |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|""")
motores=[('0.74',Path(sys.argv[1]).read_bytes()),('0.75',Path('core.js').read_bytes())]
for m in (15,60,180):
    for modo in ('normal','pular'):
        for versao,motor in motores:
            amostra=[executa(motor,m,modo,k) for k in (1,23,71)]
            medidas=[(a['castelo'],a['exercito'],sum(a['recursos']),a['reserva'],a['mochila']['recursos'],a['mochila']['horas'],a['fluxo'].get('Meta do reino',[0])[0]) for a in amostra]
            linha=[str(m),versao,modo,', '.join(sorted({a['tutorial'] for a in amostra}))]
            print('| '+' | '.join(linha+[n(statistics.median(x)) for x in zip(*medidas)])+' |',flush=True)
print("""
## Reprodução

```sh
git show c5be7d79e2566a9bcc86e504fbd8d16b832c06f9:core.js > /tmp/coroas074.js
python3 ferramentas/primeiras-horas.py /tmp/coroas074.js
```""")
