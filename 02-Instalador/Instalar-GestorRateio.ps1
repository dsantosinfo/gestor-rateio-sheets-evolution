#requires -Version 5.1
# Gestor de Rateio v2.0.7 — instalador portátil para Windows.
# O instalador nunca executa instalarAplicacao automaticamente.
# A origem dos arquivos é sempre descoberta pela localização deste script.
# Nenhum caminho, conta Google, Script ID ou credencial do desenvolvedor é embutido.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$InstallerRoot = $PSScriptRoot
$PackageRoot = Split-Path -Parent $InstallerRoot
$ApplicationRoot = Join-Path $PackageRoot '01-Aplicacao'
$PackageVersion = '2.0.7'
$script:OperationFailed = $false

if (-not (Test-Path -LiteralPath $ApplicationRoot -PathType Container)) {
    throw 'Pasta 01-Aplicacao não encontrada. Extraia o ZIP completo e mantenha 01-Aplicacao, 02-Instalador e 03-Documentacao no mesmo nível.'
}

function Write-Header {
    Clear-Host
    Write-Host '============================================================' -ForegroundColor DarkCyan
    Write-Host "       GESTOR DE RATEIO — INSTALADOR v$PackageVersion" -ForegroundColor Cyan
    Write-Host '============================================================' -ForegroundColor DarkCyan
    Write-Host ''
}

function Wait-Exit {
    Write-Host ''
    [void](Read-Host 'Pressione ENTER para continuar')
}

function Get-NodeMajorVersion {
    $raw = (& node --version 2>&1 | Out-String).Trim()
    $match = [regex]::Match($raw, '^v?(\d+)\.')
    if ($LASTEXITCODE -ne 0 -or -not $match.Success) {
        throw 'Não foi possível identificar a versão do Node.js.'
    }
    return [int]$match.Groups[1].Value
}

function Ensure-Environment {
    $node = Get-Command node -ErrorAction SilentlyContinue
    if (-not $node) {
        $winget = Get-Command winget -ErrorAction SilentlyContinue
        if ($winget) {
            Write-Host 'Node.js não encontrado. O Windows Package Manager pode instalar a versão LTS.' -ForegroundColor Yellow
            $installNode = Read-Host 'Deseja instalar Node.js LTS pelo winget agora? (S/N)'
            if ($installNode -match '^(S|SIM)$') {
                & winget install --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements
                if ($LASTEXITCODE -ne 0) { throw 'A instalação do Node.js pelo winget falhou. Instale manualmente em https://nodejs.org/.' }
                $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
                $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
                $env:Path = $machinePath + ';' + $userPath + ';' + [Environment]::GetEnvironmentVariable('Path', 'Process')
                $node = Get-Command node -ErrorAction SilentlyContinue
                if (-not $node) { throw 'Node.js foi instalado. Feche e abra o instalador novamente para atualizar o PATH.' }
            }
        }
        if (-not $node) {
            throw 'Node.js não encontrado. Instale Node.js 20 ou superior em https://nodejs.org/ e execute este instalador novamente.'
        }
    }

    $nodeVersion = (& node --version 2>&1 | Out-String).Trim()
    $nodeMajor = Get-NodeMajorVersion
    if ($nodeMajor -lt 20) {
        throw "Node.js $nodeVersion encontrado. O CLASP atual exige Node.js 20 ou superior. Atualize em https://nodejs.org/."
    }
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        throw 'npm não encontrado. Reinstale o Node.js incluindo o npm e execute novamente.'
    }

    if (-not (Get-Command clasp -ErrorAction SilentlyContinue)) {
        Write-Host 'CLASP não encontrado.' -ForegroundColor Yellow
        $install = Read-Host 'Deseja instalar @google/clasp globalmente agora? (S/N)'
        if ($install -notmatch '^(S|SIM)$') {
            throw 'Instalação do CLASP cancelada. Instale com: npm install -g @google/clasp'
        }
        & npm install -g @google/clasp
        if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar @google/clasp.' }
        $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
        $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
        $env:Path = $machinePath + ';' + $userPath + ';' + [Environment]::GetEnvironmentVariable('Path', 'Process')
        if (-not (Get-Command clasp -ErrorAction SilentlyContinue)) {
            throw 'CLASP instalado, mas não foi localizado nesta sessão. Feche e abra o instalador novamente.'
        }
    }

    Write-Host "Node.js: $nodeVersion" -ForegroundColor Green
    $claspVersion = (& clasp --version 2>&1 | Out-String).Trim()
    if ($LASTEXITCODE -ne 0) { throw 'Não foi possível executar clasp --version.' }
    Write-Host "CLASP: $claspVersion" -ForegroundColor Green
}

function Ensure-Authentication {
    Write-Host ''
    Write-Host 'Verificando autorização Google...' -ForegroundColor Cyan
    $authOutput = & clasp show-authorized-user 2>&1
    $authCode = $LASTEXITCODE
    if ($authOutput) { $authOutput | ForEach-Object { Write-Host $_ } }

    $authText = ($authOutput | Out-String)
    $notAuthenticated = $authText -match '(?i)not logged|no user|no credentials|unauthorized|not authorized|não autenticado'
    if ($authCode -ne 0 -or $notAuthenticated) {
        Write-Host 'É necessário autorizar o CLASP na conta Google que possui a planilha.' -ForegroundColor Yellow
        & clasp login
        if ($LASTEXITCODE -ne 0) { throw 'Não foi possível concluir o login do CLASP.' }
        & clasp show-authorized-user
        if ($LASTEXITCODE -ne 0) { throw 'A autorização do CLASP não foi confirmada.' }
    }
}

function Get-SpreadsheetId([string]$InputValue) {
    $value = $InputValue.Trim()
    if ($value -match '/spreadsheets/d/([a-zA-Z0-9_-]+)') { return $Matches[1] }
    if ($value -match '^[a-zA-Z0-9_-]{20,}$') { return $value }
    throw 'Informe o link completo da planilha Google Sheets ou somente seu ID.'
}

function Confirm-ExistingSpreadsheetSaved([string]$SpreadsheetId) {
    $sheetUrl = "https://docs.google.com/spreadsheets/d/$SpreadsheetId/edit"

    Write-Host ''
    Write-Host 'CONFIRMAÇÃO DE SALVAMENTO DA PLANILHA' -ForegroundColor Cyan
    Write-Host "Planilha informada: $sheetUrl" -ForegroundColor Green
    Write-Host 'Antes de continuar, confirme que o arquivo está salvo no Google Drive.' -ForegroundColor Yellow
    Write-Host 'Se a planilha acabou de ser criada ou ainda não teve uma alteração salva:'
    Write-Host '  1. Abra a planilha no navegador.'
    Write-Host '  2. Renomeie-a para o nome desejado (ou faça uma alteração simples, se apropriado).'
    Write-Host '  3. Aguarde o Google Sheets indicar que todas as alterações foram salvas no Drive.'
    Write-Host 'Essa confirmação evita a falha "Requested entity was not found" ao criar o Apps Script vinculado.'
    Write-Host ''

    $confirmation = Read-Host 'Quando estiver salva, digite SALVO para continuar (qualquer outra resposta cancela)'
    if ($confirmation.Trim() -cne 'SALVO') {
        Write-Host 'Instalação cancelada. Nenhum projeto Apps Script foi criado e nenhum push foi executado.' -ForegroundColor Yellow
        return $false
    }

    return $true
}

function Get-LocalProjectsRoot {
    # Diretório local de trabalho do usuário. Não depende da pasta de extração.
    $basePath = [Environment]::GetFolderPath('LocalApplicationData')
    if ([string]::IsNullOrWhiteSpace($basePath)) {
        $basePath = [Environment]::GetFolderPath('MyDocuments')
    }
    if ([string]::IsNullOrWhiteSpace($basePath)) {
        $basePath = $env:TEMP
    }
    if ([string]::IsNullOrWhiteSpace($basePath)) {
        throw 'Não foi possível identificar uma pasta local para o projeto.'
    }

    $projectsRoot = Join-Path $basePath 'GestorRateio\Projetos'
    if (-not (Test-Path -LiteralPath $projectsRoot -PathType Container)) {
        New-Item -ItemType Directory -Path $projectsRoot -Force | Out-Null
    }
    return $projectsRoot
}

function Get-NewLocalProjectPath([string]$Prefix) {
    # A pasta é criada automaticamente. O usuário não precisa escolher diretório.
    $projectsRoot = Get-LocalProjectsRoot
    $safePrefix = [regex]::Replace($Prefix, '[^a-zA-Z0-9_-]', '-')
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $candidate = Join-Path $projectsRoot ($safePrefix + '-' + $stamp)
    $suffix = 1

    while (Test-Path -LiteralPath $candidate) {
        $candidate = Join-Path $projectsRoot ($safePrefix + '-' + $stamp + '-' + $suffix)
        $suffix++
    }

    return (Assert-TargetOutsidePackage $candidate)
}

function Get-ExistingSheetLocalProjectPath([string]$SpreadsheetId) {
    $projectsRoot = Get-LocalProjectsRoot
    $searchPattern = 'Planilha-' + $SpreadsheetId + '*'
    $previousProjects = @(Get-ChildItem -LiteralPath $projectsRoot -Directory -Filter $searchPattern -ErrorAction SilentlyContinue)

    foreach ($previousProject in $previousProjects) {
        $markerPath = Join-Path $previousProject.FullName '.gestor-rateio-installation.json'
        if (Test-Path -LiteralPath $markerPath -PathType Leaf) {
            throw "Esta planilha já possui uma instalação concluída nesta máquina. Para atualizar, use a opção 1 e selecione: $($previousProject.FullName)"
        }

        $claspPath = Join-Path $previousProject.FullName '.clasp.json'
        if (Test-Path -LiteralPath $claspPath -PathType Leaf) {
            throw "Foi encontrada uma tentativa anterior que criou um projeto CLASP, mas não registrou a conclusão: $($previousProject.FullName). Para evitar criar um segundo projeto vinculado, confira o Script ID e use a opção 1 para retomar a publicação."
        }
    }

    $baseProjectPath = Join-Path $projectsRoot ('Planilha-' + $SpreadsheetId)
    if (Test-Path -LiteralPath $baseProjectPath -PathType Container) {
        $existing = Get-ChildItem -LiteralPath $baseProjectPath -Force | Select-Object -First 1
        if ($existing) {
            return (Get-NewLocalProjectPath ('Planilha-' + $SpreadsheetId + '-NovaInstalacao'))
        }
    }

    return (Assert-TargetOutsidePackage $baseProjectPath)
}

function Get-NormalizedPath([string]$PathValue) {
    $full = [System.IO.Path]::GetFullPath($PathValue)
    $root = [System.IO.Path]::GetPathRoot($full)
    if ($full.Length -gt $root.Length) {
        $full = $full.TrimEnd([char[]]@([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar))
    }
    return $full
}

function Test-PathSameOrInside([string]$Candidate, [string]$Parent) {
    $candidateFull = Get-NormalizedPath $Candidate
    $parentFull = Get-NormalizedPath $Parent
    if ($candidateFull.Equals($parentFull, [System.StringComparison]::OrdinalIgnoreCase)) { return $true }
    $prefix = $parentFull
    if (-not $prefix.EndsWith([string][System.IO.Path]::DirectorySeparatorChar) -and -not $prefix.EndsWith([string][System.IO.Path]::AltDirectorySeparatorChar)) {
        $prefix += [System.IO.Path]::DirectorySeparatorChar
    }
    return $candidateFull.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)
}

function Assert-TargetOutsidePackage([string]$TargetPath) {
    $targetFull = Get-NormalizedPath $TargetPath
    $packageFull = Get-NormalizedPath $PackageRoot
    $targetInsidePackage = Test-PathSameOrInside $targetFull $packageFull
    $packageInsideTarget = Test-PathSameOrInside $packageFull $targetFull
    if ($targetInsidePackage -or $packageInsideTarget) {
        throw 'A pasta escolhida faz parte do pacote de distribuição ou contém o próprio pacote. Os arquivos-fonte são lidos automaticamente de 01-Aplicacao. Escolha uma pasta de destino separada, fora da pasta extraída.'
    }
    return $targetFull
}

function Get-ExistingProjectPath {
    Write-Host 'Informe a pasta local que já contém .clasp.json e appsscript.json.' -ForegroundColor Cyan
    Write-Host 'Digite B para selecionar a pasta pelo Explorador de Arquivos.'
    $inputPath = Read-Host 'Pasta do projeto existente'
    if ([string]::IsNullOrWhiteSpace($inputPath)) {
        throw 'Nenhuma pasta foi informada. Para atualizar, selecione a pasta local vinculada ao projeto CLASP.'
    }
    if ($inputPath.Trim() -match '^(?i:B)$') {
        $selected = Select-Folder 'Selecione a pasta local do projeto CLASP existente'
        if ([string]::IsNullOrWhiteSpace($selected)) { throw 'Seleção da pasta cancelada.' }
        $inputPath = $selected
    }
    $path = Assert-TargetOutsidePackage ($inputPath.Trim().Trim('"'))
    if (-not (Test-Path -LiteralPath $path -PathType Container)) {
        throw 'A pasta do projeto não foi encontrada.'
    }
    return $path
}

function Select-Folder([string]$Description) {
    $dialog = $null
    try {
        Add-Type -AssemblyName System.Windows.Forms -ErrorAction Stop
        $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
        $dialog.Description = $Description
        $dialog.ShowNewFolderButton = $true
        if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
            return $dialog.SelectedPath
        }
        return $null
    }
    catch {
        Write-Host 'Não foi possível abrir o seletor de pastas. Informe o caminho manualmente.' -ForegroundColor Yellow
        return $null
    }
    finally {
        if ($null -ne $dialog) { $dialog.Dispose() }
    }
}

function Get-PackageFiles {
    if (-not (Test-Path -LiteralPath $ApplicationRoot -PathType Container)) {
        throw 'A pasta 01-Aplicacao não foi encontrada ao lado de 02-Instalador.'
    }
    $files = @(Get-ChildItem -LiteralPath $ApplicationRoot -File -Force | Where-Object {
        $_.Extension -in @('.gs', '.html') -or $_.Name -in @('.claspignore', 'testes.js')
    })
    if ($files.Count -eq 0) { throw 'Nenhum arquivo de aplicação foi encontrado em 01-Aplicacao.' }
    return $files
}

function Copy-PackageFiles([string]$TargetPath) {
    $files = @(Get-PackageFiles)
    foreach ($file in $files) {
        Copy-Item -LiteralPath $file.FullName -Destination (Join-Path $TargetPath $file.Name) -Force
    }
    Write-Host "$($files.Count) arquivos da aplicação copiados da pasta 01-Aplicacao." -ForegroundColor Green
}

function New-LocalBackup([string]$TargetPath) {
    $parent = Split-Path -Parent $TargetPath
    $leaf = Split-Path -Leaf $TargetPath
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $backupPath = Join-Path $parent ($leaf + '-backup-local-' + $stamp)
    Copy-Item -LiteralPath $TargetPath -Destination $backupPath -Recurse -Force
    return $backupPath
}

function Write-InstallationMarker([string]$TargetPath, [string]$SpreadsheetId, [string]$ScriptId) {
    $marker = [ordered]@{
        product = 'Gestor de Rateio'
        packageVersion = $PackageVersion
        spreadsheetId = $SpreadsheetId
        scriptId = $ScriptId
        installedAt = (Get-Date).ToString('o')
    }
    $markerPath = Join-Path $TargetPath '.gestor-rateio-installation.json'
    $marker | ConvertTo-Json -Depth 3 | Set-Content -LiteralPath $markerPath -Encoding UTF8
}

function Invoke-ProjectTests([string]$TargetPath) {
    $testFile = Join-Path $TargetPath 'testes.js'
    if (-not (Test-Path -LiteralPath $testFile)) {
        throw 'Arquivo testes.js não encontrado na pasta local do projeto.'
    }
    Write-Host ''
    Write-Host 'Executando testes automatizados...' -ForegroundColor Cyan
    Push-Location $TargetPath
    $previousPackageRoot = $env:GESTOR_RATEIO_PACKAGE_ROOT
    try {
        $env:GESTOR_RATEIO_PACKAGE_ROOT = $PackageRoot
        & node .\testes.js
        $testExitCode = $LASTEXITCODE
    }
    finally {
        if ($null -eq $previousPackageRoot) {
            Remove-Item Env:\GESTOR_RATEIO_PACKAGE_ROOT -ErrorAction SilentlyContinue
        }
        else {
            $env:GESTOR_RATEIO_PACKAGE_ROOT = $previousPackageRoot
        }
        Pop-Location
    }
    if ($testExitCode -ne 0) { throw 'Os testes automatizados falharam. O push foi cancelado.' }
}

function Ensure-EmptyTarget([string]$TargetPath) {
    if (-not (Test-Path -LiteralPath $TargetPath)) {
        New-Item -ItemType Directory -Path $TargetPath -Force | Out-Null
        return
    }
    $existing = Get-ChildItem -LiteralPath $TargetPath -Force | Select-Object -First 1
    if ($existing) {
        throw 'A pasta de destino não está vazia. Para evitar sobrescrever arquivos, escolha uma pasta nova. Se já for um projeto CLASP, use a opção 1 (Atualizar).'
    }
}

function Confirm-Push([string]$ScriptId) {
    Write-Host ''
    Write-Host 'ATENÇÃO: o próximo passo enviará os arquivos GS/HTML ao projeto Apps Script remoto.' -ForegroundColor Yellow
    Write-Host "Script ID de destino: $ScriptId" -ForegroundColor Yellow
    $answer = Read-Host 'Para confirmar, digite PUSH (qualquer outra resposta cancela)'
    if ($answer -cne 'PUSH') { throw 'Publicação cancelada pelo usuário. Nenhum clasp push foi executado.' }
}

function Invoke-ExistingUpdate {
    Write-Header
    Write-Host 'ATUALIZAR PROJETO EXISTENTE' -ForegroundColor Cyan
    Write-Host 'Os fontes serão lidos de 01-Aplicacao. Os arquivos .clasp.json e appsscript.json do projeto escolhido serão preservados.'
    Write-Host ''

    $targetPath = Get-ExistingProjectPath
    $claspConfigPath = Join-Path $targetPath '.clasp.json'
    $manifestPath = Join-Path $targetPath 'appsscript.json'
    if (-not (Test-Path -LiteralPath $claspConfigPath)) { throw 'A pasta selecionada não possui .clasp.json. Ela não está vinculada a um projeto CLASP.' }
    if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'appsscript.json não encontrado. O manifesto local será preservado e é necessário para publicar.' }

    $claspConfig = Get-Content -LiteralPath $claspConfigPath -Raw | ConvertFrom-Json
    if ([string]::IsNullOrWhiteSpace([string]$claspConfig.scriptId)) { throw '.clasp.json não contém scriptId válido.' }
    $scriptId = [string]$claspConfig.scriptId

    Write-Host "Projeto local selecionado: $targetPath"
    Write-Host "Script ID: $scriptId"
    $backupPath = New-LocalBackup $targetPath
    Write-Host "Backup local criado: $backupPath" -ForegroundColor Green

    Copy-PackageFiles $targetPath
    Write-Host 'Arquivos da aplicação atualizados. .clasp.json e appsscript.json foram preservados.' -ForegroundColor Green

    Invoke-ProjectTests $targetPath
    Ensure-Authentication

    Push-Location $targetPath
    try {
        Write-Host ''
        Write-Host 'Arquivos reconhecidos pelo CLASP:' -ForegroundColor Cyan
        & clasp show-file-status
        if ($LASTEXITCODE -ne 0) { throw 'Não foi possível consultar o status dos arquivos CLASP.' }
        Confirm-Push $scriptId
        & clasp push
        if ($LASTEXITCODE -ne 0) { throw 'clasp push falhou. O backup local foi preservado; consulte a mensagem do CLASP.' }
    }
    finally { Pop-Location }

    Write-Host ''
    Write-Host 'ATUALIZAÇÃO CONCLUÍDA.' -ForegroundColor Green
    Write-Host 'A v2.0.7 não altera guias ou colunas. Não execute instalarAplicacao nesta atualização.'
    Write-Host 'Recarregue a planilha e confira o menu Gestor de Rateio → Diagnóstico completo.'
}

function Get-CreatedScriptId([string]$TargetPath, [string]$CreateText) {
    $claspConfigPath = Join-Path $TargetPath '.clasp.json'
    $manifestPath = Join-Path $TargetPath 'appsscript.json'
    if (-not (Test-Path -LiteralPath $claspConfigPath)) { throw 'O CLASP não criou .clasp.json. A instalação foi interrompida.' }
    if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'O CLASP não criou appsscript.json. A instalação foi interrompida.' }

    $claspConfig = Get-Content -LiteralPath $claspConfigPath -Raw | ConvertFrom-Json
    $scriptId = [string]$claspConfig.scriptId
    if ([string]::IsNullOrWhiteSpace($scriptId)) { throw 'O projeto foi criado, mas não foi possível ler o scriptId.' }

    $scriptUrlMatch = [regex]::Match($CreateText, 'https://script\.google\.com/d/([a-zA-Z0-9_-]+)/edit')
    if ($scriptUrlMatch.Success -and $scriptUrlMatch.Groups[1].Value -ne $scriptId) {
        throw 'O Script ID informado pelo CLASP diverge do .clasp.json local. Nenhum push foi executado.'
    }
    return $scriptId
}

function Publish-NewProject([string]$TargetPath, [string]$SpreadsheetId, [string]$CreateText) {
    $scriptId = Get-CreatedScriptId $TargetPath $CreateText
    Write-Host "Projeto criado. Script ID: $scriptId" -ForegroundColor Green
    Confirm-Push $scriptId

    Push-Location $TargetPath
    try {
        & clasp push
        if ($LASTEXITCODE -ne 0) { throw 'clasp push falhou. O projeto local foi mantido para nova tentativa.' }
        Write-InstallationMarker $TargetPath $SpreadsheetId $scriptId
    }
    finally { Pop-Location }

    return $scriptId
}

function Prepare-NewLocalProject([string]$TargetPath) {
    Ensure-EmptyTarget $TargetPath
    Copy-PackageFiles $TargetPath
    Invoke-ProjectTests $TargetPath
    Ensure-Authentication
}

function Show-InstallationNextSteps([string]$SpreadsheetId, [string]$TargetPath, [string]$ModeLabel) {
    $sheetUrl = "https://docs.google.com/spreadsheets/d/$SpreadsheetId/edit"
    Write-Host ''
    Write-Host "CÓDIGO PUBLICADO. PLANILHA CRIADA/VINCULADA: $ModeLabel" -ForegroundColor Green
    Write-Host "Planilha: $sheetUrl" -ForegroundColor Green
    Write-Host "Pasta local do projeto: $TargetPath"
    Write-Host '1. Abra/recarregue a planilha.'
    Write-Host '2. Aguarde o menu Gestor de Rateio aparecer.'
    Write-Host '3. Selecione Gestor de Rateio → Instalar / atualizar estrutura.'
    Write-Host '4. Autorize as permissões solicitadas pelo Google.'
    Write-Host '5. Configure a Evolution API e os dados da conta no formulário Configurações.'
    Write-Host 'O instalador não executa essa função automaticamente para que a autorização seja feita na planilha correta.'
    Start-Process $sheetUrl
}

function Invoke-NewSpreadsheetInstallation {
    Write-Header
    Write-Host 'CRIAR UMA NOVA PLANILHA E INSTALAR O GESTOR DE RATEIO' -ForegroundColor Cyan
    Write-Host 'O CLASP criará uma nova planilha Google Sheets já vinculada ao projeto Apps Script.'
    Write-Host 'Os arquivos serão copiados automaticamente de 01-Aplicacao. Nenhuma pasta local precisa ser escolhida.'
    Write-Host ''

    $sheetTitleInput = Read-Host 'Nome da nova planilha (ENTER para Gestor de Rateio)'
    $sheetTitle = if ([string]::IsNullOrWhiteSpace($sheetTitleInput)) { 'Gestor de Rateio' } else { $sheetTitleInput.Trim() }
    if ($sheetTitle.Length -gt 100) { throw 'O nome da planilha deve ter no máximo 100 caracteres.' }

    $targetPath = Get-NewLocalProjectPath 'NovaPlanilha'
    Write-Host "Pasta local automática: $targetPath" -ForegroundColor DarkGray
    Prepare-NewLocalProject $targetPath

    Push-Location $targetPath
    try {
        Write-Host ''
        Write-Host 'Criando uma nova planilha Google Sheets com Apps Script vinculado...' -ForegroundColor Cyan
        $createOutput = & clasp create --type sheets --title $sheetTitle 2>&1
        $createExitCode = $LASTEXITCODE
        $createText = ($createOutput | Out-String)
        if ($createOutput) { $createOutput | ForEach-Object { Write-Host $_ } }
    }
    finally { Pop-Location }

    if ($createExitCode -ne 0) {
        throw 'clasp create não conseguiu criar a nova planilha. Verifique a autorização e as permissões da conta Google.'
    }

    $documentMatch = [regex]::Match($createText, 'https://drive\.google\.com/open\?id=([a-zA-Z0-9_-]+)')
    if ($createText -notmatch '(?im)^\s*Created new document:' -or -not $documentMatch.Success) {
        throw 'O CLASP não confirmou a criação da nova planilha. Nenhum push foi executado.'
    }

    $spreadsheetId = $documentMatch.Groups[1].Value
    if ($createText -notmatch '(?im)^\s*Created new script:') {
        throw 'A planilha foi criada, mas o CLASP não confirmou o projeto Apps Script. Nenhum push foi executado.'
    }

    $scriptId = Publish-NewProject $targetPath $spreadsheetId $createText
    Show-InstallationNextSteps $spreadsheetId $targetPath 'nova planilha'
}

function Invoke-ExistingSpreadsheetInstallation {
    Write-Header
    Write-Host 'INSTALAR EM UMA PLANILHA GOOGLE SHEETS EXISTENTE' -ForegroundColor Cyan
    Write-Host 'O projeto Apps Script será vinculado à planilha informada. Os fontes serão lidos automaticamente de 01-Aplicacao.'
    Write-Host ''

    $sheetInput = Read-Host 'Cole o link da planilha Google Sheets ou informe o ID'
    $spreadsheetId = Get-SpreadsheetId $sheetInput

    if (-not (Confirm-ExistingSpreadsheetSaved $spreadsheetId)) { return }

    $targetPath = Get-ExistingSheetLocalProjectPath $spreadsheetId
    Write-Host "Pasta local automática: $targetPath" -ForegroundColor DarkGray
    Prepare-NewLocalProject $targetPath

    Push-Location $targetPath
    try {
        Write-Host ''
        Write-Host 'Criando projeto Apps Script vinculado à planilha informada...' -ForegroundColor Cyan
        $createOutput = & clasp create --parentId $spreadsheetId --title 'Gestor de Rateio' 2>&1
        $createExitCode = $LASTEXITCODE
        $createText = ($createOutput | Out-String)
        if ($createOutput) { $createOutput | ForEach-Object { Write-Host $_ } }
    }
    finally { Pop-Location }

    if ($createExitCode -ne 0) {
        if ($createText -match '(?i)Requested entity was not found') {
            throw 'O Google ainda não localizou a planilha pela API do Apps Script. Abra a planilha, renomeie-a (se ainda não tiver sido alterada), aguarde a indicação de salvamento no Drive e execute novamente a opção 3. Nenhum clasp push foi executado.'
        }
        throw 'clasp create falhou. Verifique se a conta Google autenticada tem acesso de edição à planilha e se a Apps Script API está habilitada. Nenhum clasp push foi executado.'
    }

    $expectedParentUrl = 'https://drive.google.com/open?id=' + $spreadsheetId
    if ($createText -match '(?im)^\s*Created new document:') {
        throw 'O CLASP informou a criação de um novo documento, quando deveria vincular o script à planilha existente. Nenhum push foi executado.'
    }
    if ($createText -notmatch [regex]::Escape($expectedParentUrl) -or $createText -notmatch '(?im)^\s*Bound to document:') {
        throw 'O CLASP não confirmou o vínculo com o ID exato da planilha informada. Nenhum push foi executado.'
    }

    $scriptId = Publish-NewProject $targetPath $spreadsheetId $createText
    Show-InstallationNextSteps $spreadsheetId $targetPath 'planilha existente'
}

function Show-Menu {
    while ($true) {
        Write-Header
        Write-Host '1. Atualizar projeto Apps Script existente'
        Write-Host '2. Criar nova planilha Google Sheets e instalar'
        Write-Host '3. Instalar em uma planilha Google Sheets existente'
        Write-Host '4. Verificar ambiente (Node.js, CLASP e login)'
        Write-Host '0. Sair'
        Write-Host ''
        $choice = Read-Host 'Escolha uma opção'
        try {
            switch ($choice) {
                '1' {
                    Ensure-Environment
                    Invoke-ExistingUpdate
                    $script:OperationFailed = $false
                    Wait-Exit
                }
                '2' {
                    Ensure-Environment
                    Invoke-NewSpreadsheetInstallation
                    $script:OperationFailed = $false
                    Wait-Exit
                }
                '3' {
                    Ensure-Environment
                    Invoke-ExistingSpreadsheetInstallation
                    $script:OperationFailed = $false
                    Wait-Exit
                }
                '4' {
                    Ensure-Environment
                    Ensure-Authentication
                    Write-Host 'Ambiente pronto para uso.' -ForegroundColor Green
                    $script:OperationFailed = $false
                    Wait-Exit
                }
                '0' { return }
                default { Write-Host 'Opção inválida.' -ForegroundColor Yellow; Start-Sleep -Seconds 1 }
            }
        }
        catch {
            $script:OperationFailed = $true
            Write-Host ''
            Write-Host ('ERRO: ' + $_.Exception.Message) -ForegroundColor Red
            Write-Host 'Nenhum clasp push será executado após falha nos pré-requisitos ou nos testes.' -ForegroundColor Yellow
            Wait-Exit
        }
    }
}

try {
    Show-Menu
    if ($script:OperationFailed) { exit 1 }
    exit 0
}
catch {
    Write-Host ('ERRO: ' + $_.Exception.Message) -ForegroundColor Red
    Wait-Exit
    exit 1
}
