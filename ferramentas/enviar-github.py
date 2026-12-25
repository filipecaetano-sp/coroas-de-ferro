#!/usr/bin/env python
"""Envia um branch ao GitHub em lotes, sem reescrever histórico e sem forçar.

Envios grandes por HTTPS estouram o tempo do servidor (HTTP 408). Aqui os blobs novos sobem antes,
em lotes, por um branch temporário; depois o branch real sobe só com commits e árvores, e o
temporário é apagado. Pode ser rodado de novo se cair no meio.

Nunca abre janela de login: se a credencial faltar, para logo com a instrução. Com mais de uma conta
no Git Credential Manager, fixe a do repositório para o seletor não aparecer:
  git config --local credential.https://github.com.username <conta>

Uso: python ferramentas/enviar-github.py [branch] [--destino main] [--lote 12] [--simular]
"""
import argparse
import os
import subprocess
import sys
import time


SEM_JANELA = dict(os.environ, GCM_INTERACTIVE='never', GIT_TERMINAL_PROMPT='0')
MAX_FALHAS = 6  # somando todos os envios de uma execução
ERROS_DE_ACESSO = ('authentication failed', 'could not read username', 'could not read password',
                   'user interactivity has been disabled', 'error: 403', 'permission to')
falhas = 0


def git(*args, entrada=None, checar=True):
    r = subprocess.run(['git', *args], input=entrada, capture_output=True, text=True, encoding='utf-8',
                       errors='replace', env=SEM_JANELA)
    if checar and r.returncode:
        sys.exit(f'git {" ".join(args)} falhou: {r.stderr.strip()}')
    return r


def saida(*args, **kw):
    return git(*args, **kw).stdout.strip()


def empurrar(remoto, refspec, tentativas=3):
    """Push simples (nunca forçado), com poucas tentativas e só para falha de rede."""
    global falhas
    for n in range(1, tentativas + 1):
        t = time.time()
        r = git('push', remoto, refspec, checar=False)
        if r.returncode == 0:
            print(f'  enviado em {time.time() - t:.0f}s', flush=True)
            return
        erro = r.stderr.strip()
        falhas += 1
        parar_se_sem_acesso(erro)
        print(f'  tentativa {n} falhou: {erro.splitlines()[-1] if erro else r.returncode}', flush=True)
        if 'rejected' in erro:
            sys.exit('O remoto recusou o envio (há commits lá que não estão aqui). Integre antes; não force.')
        if falhas >= MAX_FALHAS:
            break
        time.sleep(5 * n)
    sys.exit('Envio interrompido. Rode o mesmo comando de novo (retoma de onde parou) ou use --lote menor.')


def parar_se_sem_acesso(erro):
    """Falha de credencial não se resolve repetindo: para na primeira."""
    if any(t in erro.lower() for t in ERROS_DE_ACESSO):
        sys.exit('Sem acesso de escrita ao remoto. Confira a conta (git credential-manager github list) e '
                 'entre uma vez com um push manual.\n' + erro.splitlines()[-1])


def validar_acesso(remoto, topo, destino):
    """push --dry-run exige a mesma permissão do envio real e não transfere nada."""
    r = git('push', '--dry-run', remoto, f'{topo}:refs/heads/{destino}', checar=False)
    if r.returncode:
        parar_se_sem_acesso(r.stderr)
        sys.exit(f'Teste de envio falhou: {r.stderr.strip()}')


def ref_remota(remoto, branch):
    linha = saida('ls-remote', remoto, f'refs/heads/{branch}')
    return linha.split()[0] if linha else None


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('branch', nargs='?', help='branch local (padrão: o atual)')
    p.add_argument('--destino', help='branch remoto (padrão: mesmo nome)')
    p.add_argument('--remoto', default='origin')
    p.add_argument('--lote', type=float, default=12, help='MiB por lote')
    p.add_argument('--simular', action='store_true', help='só mostra o que seria enviado')
    a = p.parse_args()
    branch = a.branch or saida('rev-parse', '--abbrev-ref', 'HEAD')
    destino = a.destino or branch
    topo = saida('rev-parse', '--verify', f'{branch}^{{commit}}')
    git('fetch', '--prune', a.remoto)

    atual = ref_remota(a.remoto, destino)
    if atual == topo:
        print(f'{destino} já está em {topo[:7]} no remoto.')
        return
    if atual and git('merge-base', '--is-ancestor', atual, topo, checar=False).returncode:
        sys.exit(f'{a.remoto}/{destino} tem commits que não estão em {branch}. Integre antes; não force.')

    # Blobs que o remoto ainda não tem.
    lista = saida('rev-list', '--objects', topo, '--not', f'--remotes={a.remoto}')
    info = git('cat-file', '--batch-check=%(objecttype) %(objectname) %(objectsize:disk)',
               entrada=''.join(linha.split()[0] + '\n' for linha in lista.splitlines())).stdout
    blobs = {s: int(t) for tipo, s, t in (linha.split() for linha in info.splitlines()) if tipo == 'blob'}

    temp = f'tmp/envio-{destino.replace("/", "-")}'
    ponta = ref_remota(a.remoto, temp)
    if ponta:  # retomada: o que já subiu não volta a subir
        for linha in saida('ls-tree', ponta).splitlines():
            blobs.pop(linha.split()[2], None)

    total = sum(blobs.values()) / 1048576
    print(f'{branch} -> {a.remoto}/{destino}: {len(blobs)} blobs novos, {total:.1f} MiB', flush=True)
    if a.simular:
        return
    validar_acesso(a.remoto, topo, destino)

    limite = a.lote * 1048576
    if total * 1048576 > limite or ponta:
        lotes, lote, peso = [], [], 0
        for sha, tam in sorted(blobs.items(), key=lambda kv: -kv[1]):
            if lote and peso + tam > limite:
                lotes.append(lote)
                lote, peso = [], 0
            lote.append(sha)
            peso += tam
        if lote:
            lotes.append(lote)
        acumulado = {}
        if ponta:
            acumulado = {linha.split()[2]: linha for linha in saida('ls-tree', ponta).splitlines()}
        for n, lote in enumerate(lotes, 1):
            for sha in lote:
                acumulado[sha] = f'100644 blob {sha}\t{sha}'
            arvore = saida('mktree', entrada=''.join(v + '\n' for _, v in sorted(acumulado.items())))
            pai = ['-p', ponta] if ponta else []
            ponta = saida('commit-tree', arvore, *pai, '-m', f'envio temporario {n}')
            print(f'lote {n}/{len(lotes)}: {sum(blobs[s] for s in lote) / 1048576:.1f} MiB', flush=True)
            empurrar(a.remoto, f'{ponta}:refs/heads/{temp}')
        # Sem bitmap o git ignora o que só o branch temporário (sem parentesco) já levou e reenvia tudo.
        print('preparando o envio final (índice bitmap)', flush=True)
        git('update-ref', f'refs/remotes/{a.remoto}/{temp}', ponta)
        git('repack', '-a', '-d', '-b', '-q')

    print(f'enviando {destino}', flush=True)
    empurrar(a.remoto, f'{topo}:refs/heads/{destino}')
    if ref_remota(a.remoto, destino) != topo:
        sys.exit('O remoto não confirmou o commit. O branch temporário foi mantido.')
    if ref_remota(a.remoto, temp):
        git('push', a.remoto, '--delete', temp)
        print(f'branch temporário {temp} apagado')
    git('fetch', '--prune', a.remoto)
    print(f'confirmado: {a.remoto}/{destino} = {topo}')


if __name__ == '__main__':
    main()
