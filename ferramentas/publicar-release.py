#!/usr/bin/env python
"""Publica no GitHub Releases o APK da versão do manifesto, depois de conferi-lo.

Não usa a chave de assinatura: só lê o APK pronto (gerado por build-win.ps1 -BuildApk). A credencial
do GitHub vem do Git Credential Manager, sem janela de login e sem ser impressa. Nunca substitui um
arquivo já publicado: conteúdo novo exige versão nova.

Uso: python ferramentas/publicar-release.py [--simular]
"""
import hashlib
import importlib.util
import io
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CERTIFICADO = '048df8173fb96d08755f9a04212b0bffb1778ea2d8c77cfd9a69e072e04a430b'
SEM_JANELA = dict(os.environ, GCM_INTERACTIVE='never', GIT_TERMINAL_PROMPT='0')


def git(*args, entrada=None, checar=True):
    r = subprocess.run(['git', *args], cwd=RAIZ, input=entrada, capture_output=True, text=True,
                       encoding='utf-8', errors='replace', env=SEM_JANELA)
    if checar and r.returncode:
        sys.exit(f'git {args[0]} falhou: {r.stderr.strip()}')
    return r


def conferir():
    """Devolve (versão, código, APK em bytes) só se assinatura, identidade e conteúdo baterem."""
    spec = importlib.util.spec_from_file_location('repack', RAIZ / 'android' / 'repack.py')
    repack = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(repack)
    manifesto = (RAIZ / 'android' / 'AndroidManifest.xml').read_text(encoding='utf-8')
    codigo = int(re.search(r'versionCode="(\d+)"', manifesto).group(1))
    versao = re.search(r'versionName="([^"]+)"', manifesto).group(1)
    apk = Path.home() / 'Downloads' / 'Coroas de Ferro' / f'Coroas-de-Ferro-v{versao}.apk'
    if not apk.is_file():
        sys.exit(f'APK não encontrado: {apk}. Rode build-win.ps1 -BuildApk.')
    dados = apk.read_bytes()
    certificado = repack.verify(dados)[0]
    if certificado != CERTIFICADO:
        sys.exit(f'APK assinado com outro certificado ({certificado}). Não publicado.')
    with zipfile.ZipFile(io.BytesIO(dados)) as z:
        if z.testzip():
            sys.exit('APK corrompido.')
        info = repack.manifest_info(z.read('AndroidManifest.xml'))['manifest']
        html = z.read('assets/index.html')
    if (info['package'], info['versionCode'], info['versionName']) != (repack.PACKAGE, codigo, versao):
        sys.exit(f'Identidade do APK difere do manifesto: {info}')
    if html != (RAIZ / 'Coroas-de-Ferro.html').read_bytes():
        sys.exit('O APK não contém o Coroas-de-Ferro.html atual. Gere o APK de novo.')
    print(f'APK conferido: {repack.PACKAGE} {versao} (versionCode {codigo}), certificado {certificado}')
    return versao, codigo, dados


def main():
    simular = '--simular' in sys.argv[1:]
    versao, codigo, dados = conferir()
    soma = hashlib.sha256(dados).hexdigest()
    print(f'Tamanho: {len(dados)} bytes | sha256 {soma}')
    if git('status', '--porcelain', '--', 'Coroas-de-Ferro.html', 'android').stdout.strip():
        sys.exit('HTML ou android/ com alteração sem commit: o Release não corresponderia ao repositório.')
    git('fetch', '--quiet', 'origin')
    commit = git('rev-parse', 'HEAD').stdout.strip()
    if git('merge-base', '--is-ancestor', commit, 'origin/main', checar=False).returncode:
        sys.exit('O commit atual ainda não está na main do GitHub. Envie antes de publicar.')
    if simular:
        print('Simulação: nada publicado.')
        return

    origem = git('remote', 'get-url', 'origin').stdout.strip()
    repo = re.search(r'github\.com[:/](.+?)(?:\.git)?$', origem).group(1)
    conta = git('config', '--get', 'credential.https://github.com.username', checar=False).stdout.strip()
    pedido = 'protocol=https\nhost=github.com\n' + (f'username={conta}\n' if conta else '') + '\n'
    resposta = git('credential', 'fill', entrada=pedido, checar=False)
    credencial = dict(l.split('=', 1) for l in resposta.stdout.splitlines() if '=' in l)
    if 'password' not in credencial:
        sys.exit('Credencial do GitHub indisponível. Entre uma vez com "git push" e rode de novo.')

    def api(url, corpo=None, tipo='application/json'):
        q = urllib.request.Request(url, data=corpo, headers={
            'Authorization': 'Bearer ' + credencial['password'], 'Accept': 'application/vnd.github+json',
            'Content-Type': tipo, 'User-Agent': 'build-client'})
        try:
            with urllib.request.urlopen(q, timeout=600) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404 and corpo is None:
                return None
            sys.exit(f'GitHub respondeu {e.code}: {e.read().decode(errors="replace")[:400]}')

    base = f'https://api.github.com/repos/{repo}'
    etiqueta, nome = f'v{versao}', f'Coroas-de-Ferro-v{versao}.apk'
    release = api(f'{base}/releases/tags/{etiqueta}') or api(f'{base}/releases', json.dumps({
        'tag_name': etiqueta, 'target_commitish': commit, 'name': f'Coroas de Ferro {versao}',
        'body': f'APK para Android (versionCode {codigo}). Certificado 048df817: instalação com o certificado anterior (f7e4d9e9) precisa ser removida antes; exporte a partida em Ajustes.\n\n'
                f'sha256: `{soma}`'}).encode())
    publicado = next((a for a in release['assets'] if a['name'] == nome), None)
    if not publicado:
        envio = release['upload_url'].split('{')[0] + f'?name={nome}'
        publicado = api(envio, dados, 'application/vnd.android.package-archive')

    link = publicado['browser_download_url']
    with urllib.request.urlopen(urllib.request.Request(link, headers={'User-Agent': 'build-client'}), timeout=600) as r:
        baixado = r.read()
    if hashlib.sha256(baixado).hexdigest() != soma:
        sys.exit(f'O arquivo publicado em {link} difere do APK local. Versão já publicada não é substituída.')
    print(f'Download sem login conferido: {link}')


if __name__ == '__main__':
    main()
