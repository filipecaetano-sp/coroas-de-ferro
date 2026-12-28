param(
  [switch]$BuildApk,
  [switch]$Push,
  [switch]$Pack,
  [switch]$SkipBuild,
  [switch]$Publish,
  [string]$CommitMessage = ""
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

if ($SkipBuild) {
  if ($Pack) { throw "-SkipBuild e -Pack nao combinam." }
  Write-Host "`n[build] Pulado (-SkipBuild): empacota o Coroas-de-Ferro.html ja montado." -ForegroundColor Yellow
} else {
  Write-Host "`n[build] Compilando core.js, gerando HTML e executando testes de dominio..." -ForegroundColor Cyan
  $nodeArgs = @("build-win.cjs")
  if ($Pack) { $nodeArgs += "--pack" }
  & $nodeExe @nodeArgs
  if ($LASTEXITCODE -ne 0) {
    throw "build-win.cjs falhou com codigo $LASTEXITCODE."
  }
}

if ($SkipBuild) {
  & $nodeExe pacote.cjs --unico
  if ($LASTEXITCODE -ne 0) { throw "Falha ao recompor as texturas." }
}
$htmlPath = Join-Path $Root "out/Coroas-de-Ferro.html"
$deliveryDir = Join-Path $env:USERPROFILE "Downloads\Coroas de Ferro"
$historyDir = Join-Path $deliveryDir "Histórico"
$deliveredApkPath = $null
$apkGenerated = $false

$defaultKeyDir = Join-Path $env:LOCALAPPDATA "Coroas-de-Ferro-Signing"
$keyFile = if (-not [string]::IsNullOrWhiteSpace($env:KEY)) { $env:KEY } else { Join-Path $defaultKeyDir "Coroas-de-Ferro-Assinatura.p12" }
$passFile = if (-not [string]::IsNullOrWhiteSpace($env:KEY_PASSWORD_FILE)) { $env:KEY_PASSWORD_FILE } else { Join-Path $defaultKeyDir "Coroas-de-Ferro-Senha-Assinatura.txt" }
$hasKeyFiles = (Test-Path $keyFile) -and (Test-Path $passFile)

# Certificado atual desde 2026-12-25 (docs/BUILD.md). APK assinado com outra chave e descartado.
$CertSha256 = "048df8173fb96d08755f9a04212b0bffb1778ea2d8c77cfd9a69e072e04a430b"

if ($BuildApk) {
  Write-Host "`n[apk] Verificando credenciais e manifesto Android..." -ForegroundColor Cyan
  if (-not $hasKeyFiles) {
    Write-Host "[aviso] Chave de assinatura nao encontrada em '$keyFile' ou senha ausente em '$passFile'. Nenhuma chave nova foi gerada." -ForegroundColor Yellow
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

    $apkFileName = "Coroas-de-Ferro-v$version.apk"
    $outDir = Join-Path $Root "out"
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
    $tempApkPath = Join-Path $outDir $apkFileName
    if (Test-Path $tempApkPath) { Remove-Item -Force $tempApkPath }

    Write-Host "[apk] Gerando APK temporario package=$pkg version=$version code=$code..."
    $pyArgs = @("android/repack.py", "build", "android/wrapper.zip", $htmlPath, $keyFile, $passFile, $tempApkPath, "--code", $code, "--version", $version)
    if ((Split-Path -Leaf $pythonExe) -eq "py.exe") {
      & $pythonExe -3 @pyArgs
    } else {
      & $pythonExe @pyArgs
    }
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $tempApkPath)) {
      if (Test-Path $tempApkPath) { Remove-Item -Force $tempApkPath }
      throw "android/repack.py build falhou com codigo $LASTEXITCODE. Nenhum APK foi disponibilizado."
    }

    Write-Host "[apk] Validando assinatura v2 e integridade ZIP..." -ForegroundColor Cyan
    $verifyArgs = @("android/repack.py", "verify", $tempApkPath)
    $verifyOut = if ((Split-Path -Leaf $pythonExe) -eq "py.exe") {
      & $pythonExe -3 @verifyArgs
    } else {
      & $pythonExe @verifyArgs
    }
    if ($LASTEXITCODE -ne 0) {
      Remove-Item -Force $tempApkPath
      throw "Verificacao criptografica do APK falhou. Arquivo temporario descartado."
    }
    if (-not ("$verifyOut" -match $CertSha256)) {
      Remove-Item -Force $tempApkPath
      throw "APK assinado com outra chave ($verifyOut). Ele nao atualizaria o app instalado; arquivo descartado. Veja docs/BUILD.md."
    }

    New-Item -ItemType Directory -Force -Path $deliveryDir | Out-Null
    New-Item -ItemType Directory -Force -Path $historyDir | Out-Null
    Get-ChildItem -Path $deliveryDir -File -Filter "Coroas-de-Ferro*.apk" | ForEach-Object {
      $dest = Join-Path $historyDir $_.Name
      if (Test-Path $dest) {
        $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
        $dest = Join-Path $historyDir ("{0}-{1}{2}" -f $_.BaseName, $stamp, $_.Extension)
      }
      Move-Item -Path $_.FullName -Destination $dest
      Write-Host "[apk] Versao anterior movida para Historico: $dest"
    }

    $deliveredApkPath = Join-Path $deliveryDir $apkFileName
    Move-Item -Path $tempApkPath -Destination $deliveredApkPath -Force

    $regFolder = $null
    $oneDriveAccounts = Get-ChildItem "HKCU:\Software\Microsoft\OneDrive\Accounts" -ErrorAction SilentlyContinue
    if ($oneDriveAccounts) {
      foreach ($acc in $oneDriveAccounts) {
        $props = Get-ItemProperty $acc.PSPath -ErrorAction SilentlyContinue
        if ($props -and $props.UserFolder -and (Test-Path $props.UserFolder)) {
          $regFolder = $props.UserFolder
          break
        }
      }
    }
    $oneDriveRunning = [bool](Get-Process OneDrive -ErrorAction SilentlyContinue)
    $oneDriveSynced = $oneDriveRunning -and ($null -ne $regFolder)

    $oneDriveRoot = if ($regFolder) {
      $regFolder
    } elseif (-not [string]::IsNullOrWhiteSpace($env:OneDriveConsumer)) {
      $env:OneDriveConsumer
    } elseif (-not [string]::IsNullOrWhiteSpace($env:OneDrive)) {
      $env:OneDrive
    } else {
      Join-Path $env:USERPROFILE "OneDrive"
    }
    $oneDriveDir = Join-Path $oneDriveRoot "Coroas de Ferro"
    New-Item -ItemType Directory -Force -Path $oneDriveDir | Out-Null
    $latestApkPath = Join-Path $oneDriveDir "Coroas-de-Ferro-Latest.apk"
    Copy-Item -Path $deliveredApkPath -Destination $latestApkPath -Force
    $apkGenerated = (Test-Path $deliveredApkPath) -and (Test-Path $latestApkPath)
  }
}

Write-Host "`n=== Entrega ===" -ForegroundColor Cyan
if ($apkGenerated) {
  Write-Host "APK:      $deliveredApkPath ($((Get-Item $deliveredApkPath).Length) bytes)"
  if ($oneDriveSynced) {
    Write-Host "OneDrive: $latestApkPath (sincronizacao ativa)" -ForegroundColor Green
  } else {
    Write-Host "[AVISO] OneDrive desktop nao esta instalado/em execucao/autenticado. A copia em '$latestApkPath' e apenas local e NAO foi enviada a nuvem." -ForegroundColor Yellow
  }
} elseif ($BuildApk) {
  Write-Host "APK:  Nao gerado (ver avisos acima)." -ForegroundColor Yellow
} else {
  Write-Host "HTML interno gerado: $htmlPath"
}

if ($Push) {
  if (-not $gitExe) { throw "Git nao encontrado para commit/push." }
  Write-Host "`n[git] Preparando commit e push do ramo atual (arquivos novos exigem git add antes)..." -ForegroundColor Cyan
  if ([string]::IsNullOrWhiteSpace($CommitMessage)) { throw "Informe -CommitMessage." }
  $branch = (& $gitExe rev-parse --abbrev-ref HEAD).Trim()
  & $gitExe add -u
  if ($LASTEXITCODE -ne 0) { throw "git add falhou." }
  & $gitExe diff --cached --stat
  & $gitExe commit -m $CommitMessage
  if ($LASTEXITCODE -ne 0) { throw "git commit falhou." }
  & $gitExe push origin $branch
  if ($LASTEXITCODE -ne 0) { throw "git push falhou." }
  Write-Host "[ok] Alteracoes enviadas para origin/$branch." -ForegroundColor Green
}

if ($Publish) {
  if (-not $apkGenerated) { throw "-Publish exige o APK gerado nesta execucao (use -BuildApk)." }
  & $pythonExe ferramentas/publicar-release.py
  if ($LASTEXITCODE -ne 0) { throw "Publicacao no GitHub Releases falhou." }
}
