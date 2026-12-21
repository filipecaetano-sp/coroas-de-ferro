param(
  [switch]$BuildApk,
  [switch]$Push,
  [switch]$Pack,
  [string]$CommitMessage = "v0.32.x: camera, muralhas, nevoa, estradas, barras, carrinho e tempos iniciais"
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "=== Coroas de Ferro · Build Windows ===" -ForegroundColor Cyan
Write-Host "Repositorio: $Root"

function Show-Tool($Name, $Cmd, $ArgsList) {
  $found = Get-Command $Cmd -ErrorAction SilentlyContinue
  if ($null -ne $found) {
    try {
      $ver = & $found.Source @ArgsList 2>&1 | Select-Object -First 1
      Write-Host "[ok] $Name`: $($found.Source) ($ver)" -ForegroundColor Green
    } catch {
      Write-Host "[ok] $Name`: $($found.Source)" -ForegroundColor Green
    }
    return $found.Source
  }
  Write-Host "[aviso] $Name nao encontrado no PATH." -ForegroundColor Yellow
  return $null
}

$nodeExe = Show-Tool "Node.js" "node" @("--version")
if (-not $nodeExe) {
  throw "Node.js e obrigatorio para compilar core.js e gerar Coroas-de-Ferro.html."
}
$pythonExe = Show-Tool "Python" "python" @("--version")
if (-not $pythonExe) {
  $pythonExe = Show-Tool "Python (py)" "py" @("-3", "--version")
}
$gitExe = Show-Tool "Git" "git" @("--version")
$null = Show-Tool "Java JDK" "java" @("-version")
if ($env:ANDROID_HOME) {
  Write-Host "[info] ANDROID_HOME: $env:ANDROID_HOME"
}
if ($env:BUILD_TOOLS) {
  Write-Host "[info] BUILD_TOOLS: $env:BUILD_TOOLS"
}

if ($gitExe) {
  Write-Host "`n[git] Auditando arquivos sensiveis versionados..." -ForegroundColor Cyan
  $sensitive = & $gitExe ls-files | Select-String -Pattern '\.(keystore|jks|pem|key|p12|env|secret|credentials)$' -CaseSensitive:$false
  if ($sensitive) {
    Write-Host "[ERRO] Foram encontrados arquivos com extensao sensivel versionados no Git (conteudo omitido):" -ForegroundColor Red
    $sensitive | ForEach-Object { Write-Host "  - $($_.Line)" -ForegroundColor Red }
    throw "Auditoria de seguranca falhou."
  }
  Write-Host "[ok] Nenhum arquivo sensivel encontrado em git ls-files." -ForegroundColor Green
}

Write-Host "`n[build] Compilando core.js, gerando HTML e executando testes de dominio..." -ForegroundColor Cyan
$nodeArgs = @("build-win.cjs")
if ($Pack) { $nodeArgs += "--pack" }
& $nodeExe @nodeArgs
if ($LASTEXITCODE -ne 0) {
  throw "build-win.cjs falhou com codigo $LASTEXITCODE."
}

$htmlPath = Join-Path $Root "Coroas-de-Ferro.html"
$apkPath = Join-Path $Root "Coroas-de-Ferro.apk"
$apkGenerated = $false

$hasKeyVars = (-not [string]::IsNullOrWhiteSpace($env:KEY)) -and (-not [string]::IsNullOrWhiteSpace($env:KEY_PASSWORD_FILE))
if ($BuildApk -or $hasKeyVars) {
  Write-Host "`n[apk] Verificando credenciais e manifesto Android..." -ForegroundColor Cyan
  if ([string]::IsNullOrWhiteSpace($env:KEY) -or [string]::IsNullOrWhiteSpace($env:KEY_PASSWORD_FILE)) {
    Write-Host "[aviso] Para gerar e assinar o APK sem criar nova keystore, defina `$env:KEY e `$env:KEY_PASSWORD_FILE." -ForegroundColor Yellow
  } elseif (-not (Test-Path $env:KEY) -or -not (Test-Path $env:KEY_PASSWORD_FILE)) {
    Write-Host "[aviso] Caminho informado em KEY ou KEY_PASSWORD_FILE nao existe. Nenhuma chave nova foi gerada." -ForegroundColor Yellow
  } elseif (-not $pythonExe) {
    Write-Host "[aviso] Python 3 nao encontrado para executar android/repack.py." -ForegroundColor Yellow
  } else {
    [xml]$manifest = Get-Content (Join-Path $Root "android\AndroidManifest.xml")
    $pkg = $manifest.manifest.package
    $ns = "http://schemas.android.com/apk/res/android"
    $code = $manifest.manifest.GetAttribute("versionCode", $ns)
    $version = $manifest.manifest.GetAttribute("versionName", $ns)
    if ($pkg -ne "br.com.valedouro.coroas.v2") {
      throw "Package Android inesperado: $pkg (esperado: br.com.valedouro.coroas.v2)."
    }
    Write-Host "[apk] Gerando APK package=$pkg version=$version code=$code..."
    $pyArgs = @("android/repack.py", "build", "android/wrapper.zip", "Coroas-de-Ferro.html", $env:KEY, $env:KEY_PASSWORD_FILE, "Coroas-de-Ferro.apk", "--code", $code, "--version", $version)
    if ((Split-Path -Leaf $pythonExe) -eq "py.exe") {
      & $pythonExe -3 @pyArgs
    } else {
      & $pythonExe @pyArgs
    }
    if ($LASTEXITCODE -ne 0) {
      throw "android/repack.py falhou com codigo $LASTEXITCODE."
    }
    $apkGenerated = Test-Path $apkPath
  }
}

Write-Host "`n=== Artefatos ===" -ForegroundColor Cyan
Write-Host "HTML: $htmlPath"
if ($apkGenerated) {
  Write-Host "APK:  $apkPath ($((Get-Item $apkPath).Length) bytes)"
} elseif ($BuildApk) {
  Write-Host "APK:  Nao gerado (ver avisos acima)." -ForegroundColor Yellow
}

if ($Push) {
  if (-not $gitExe) { throw "Git nao encontrado para commit/push." }
  Write-Host "`n[git] Preparando commit e push para origin main..." -ForegroundColor Cyan
  & $gitExe add AGENTS.md docs/ build-win.cjs build-win.ps1 art.js ui.js ambience.js catalog.ts domain.ts pioneer-test.js core.js Coroas-de-Ferro.html
  if ($LASTEXITCODE -ne 0) { throw "git add falhou." }
  & $gitExe diff --cached --stat
  & $gitExe commit -m $CommitMessage
  if ($LASTEXITCODE -ne 0) { throw "git commit falhou." }
  & $gitExe push origin main
  if ($LASTEXITCODE -ne 0) { throw "git push falhou." }
  Write-Host "[ok] Alteracoes enviadas para origin/main." -ForegroundColor Green
}
