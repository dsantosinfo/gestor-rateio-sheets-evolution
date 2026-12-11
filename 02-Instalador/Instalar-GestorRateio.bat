@echo off
setlocal
chcp 65001 >nul

echo ============================================================
echo        GESTOR DE RATEIO - INSTALADOR v2.0.7
echo ============================================================
echo.

set "INSTALLER=%~dp0Instalar-GestorRateio.ps1"
if not exist "%INSTALLER%" (
    echo ERRO: Instalar-GestorRateio.ps1 nao foi encontrado.
    echo Extraia o ZIP completo mantendo as pastas 01-Aplicacao, 02-Instalador e 03-Documentacao.
    pause
    endlocal & exit /b 1
)

powershell.exe -NoLogo -NoProfile -STA -ExecutionPolicy Bypass -File "%INSTALLER%"
set "EXITCODE=%ERRORLEVEL%"

if not "%EXITCODE%"=="0" (
    echo.
    echo O instalador foi encerrado com codigo %EXITCODE%.
    pause
)

endlocal & exit /b %EXITCODE%
