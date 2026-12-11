# Gestor de Rateio — v2.0.2

## Objetivo

Complementar a consolidação da v2.0.1 com documentação de uso e automação do processo de instalação/atualização em Windows. Não foram adicionadas funcionalidades financeiras nem alteradas regras de rateio, pagamentos, mensagens, Evolution API ou acionadores.

## Novos materiais

- `MANUAL-USUARIO.md` — orientação operacional para uso diário do Gestor de Rateio.
- `GUIA-INSTALACAO.md` — pré-requisitos, instalação inicial, atualização e solução de problemas.
- `Instalar-GestorRateio.bat` — iniciador de duplo clique para o instalador PowerShell.
- `Instalar-GestorRateio.ps1` — menu interativo para verificar o ambiente, atualizar projeto CLASP existente ou criar novo projeto vinculado a uma planilha Google Sheets.

## Comportamento do instalador

- Verifica Node.js 20 ou superior, npm e CLASP.
- Instala `@google/clasp` globalmente quando ausente, mediante confirmação.
- Verifica a autenticação Google e oferece executar `clasp login` quando necessário.
- Na atualização, exige `.clasp.json` e `appsscript.json`, preserva ambos e cria backup local da pasta antes de copiar os arquivos do pacote.
- Executa `node testes.js` antes de permitir o `clasp push`.
- Exibe o Script ID de destino e exige digitação explícita de `PUSH` antes de publicar.
- Na instalação inicial, solicita o link/ID da planilha, cria um projeto vinculado com `clasp create --type sheets --parentId`, publica o código e abre a planilha.
- Não executa `instalarAplicacao` automaticamente. A inicialização das guias deve ser autorizada pelo usuário na planilha correta.
- Não inclui `.clasp.json`, `appsscript.json` nem credenciais no pacote de distribuição.

## Atualização da aplicação

- `GR.version` atualizado para `2.0.2` para identificar a distribuição e os backups futuros.
- Nenhuma guia ou coluna foi adicionada ou removida.
- Nenhuma migração de dados é necessária.
- Para atualizar uma instalação existente, usar o instalador ou seguir o `GUIA-INSTALACAO.md`.

## Testes

`node testes.js` inclui verificações estáticas do manual, guia de instalação, iniciador BAT, fluxo PowerShell, preservação dos arquivos locais do CLASP, validação antes do push e criação de projeto vinculado.

A automação depende de Windows PowerShell 5.1 ou superior, Node.js 20 ou superior, npm, CLASP e autorização Google. O processo de autorização e a execução inicial de `instalarAplicacao` permanecem interativos por segurança.

## Resultado da validação local

- `node testes.js`: **255 testes aprovados** na validação do pacote organizado.
- Testes de interface no Chromium: **26 verificações aprovadas**.
- A validação confirma que o instalador lê os fontes de `01-Aplicacao`, preserva os arquivos de vínculo/manifesto, exige testes aprovados e confirmação explícita antes do push. O teste de cópia simulada para uma pasta CLASP também passou.
- O PowerShell/BAT ainda precisa ser executado em Windows 10/11 para homologar o fluxo real de instalação, login e publicação na conta Google do usuário.


## Reorganização do pacote de distribuição

O ZIP foi reorganizado em três diretórios para facilitar localização e manutenção:

- `01-Aplicacao`: fontes Apps Script, formulários HTML, configuração CLASP de publicação (`.claspignore`) e testes locais.
- `02-Instalador`: iniciador BAT e automação PowerShell.
- `03-Documentacao`: manual do usuário, guia de instalação, históricos, relatórios e resultados de testes.

O instalador foi ajustado para ler os fontes exclusivamente de `01-Aplicacao`. A atualização continua preservando `.clasp.json` e `appsscript.json` do projeto local. A versão funcional da aplicação permanece **2.0.2**; esta alteração reorganiza somente o pacote de distribuição. Na validação da estrutura reorganizada, foram aprovados **255 testes automatizados** e **26 verificações de interface**. O BAT/PowerShell ainda depende de homologação em Windows real.
