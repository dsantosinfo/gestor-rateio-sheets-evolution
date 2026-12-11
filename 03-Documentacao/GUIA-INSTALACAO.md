# Guia de Instalação e Atualização — Gestor de Rateio

**Versão do pacote:** 2.0.7  
**Sistema operacional do instalador:** Windows 10/11  
**Ferramenta de publicação:** Google CLASP.

## 1. Objetivo

O instalador é portátil. O ZIP pode ser extraído em qualquer pasta; não há caminhos do computador do desenvolvedor incorporados ao pacote.

A origem dos arquivos é sempre localizada automaticamente a partir de `Instalar-GestorRateio.ps1`, na pasta `02-Instalador`. O instalador encontra `01-Aplicacao`, copia os fontes para uma pasta local de trabalho criada automaticamente e publica no Apps Script.

Não é necessário escolher ou digitar a pasta local do projeto durante uma instalação nova.

## 2. Estrutura do pacote

```text
Gestor-Rateio-v2.0.7/
├── 01-Aplicacao/
│   ├── Arquivos .gs e .html
│   ├── .claspignore
│   └── testes.js
├── 02-Instalador/
│   ├── Instalar-GestorRateio.bat
│   └── Instalar-GestorRateio.ps1
├── 03-Documentacao/
│   ├── MANUAL-USUARIO.md
│   ├── GUIA-INSTALACAO.md
│   ├── históricos, relatórios e resultados de testes
│   └── Imagens/
└── LEIA-ME.md
```

Mantenha as três pastas no mesmo nível. Não mova o BAT ou o PS1 isoladamente.

## 3. Pré-requisitos

- Windows 10 ou Windows 11.
- Windows PowerShell 5.1 ou superior (incluído no Windows).
- Node.js 20 ou superior e npm.
- `@google/clasp` instalado globalmente (o instalador oferece a instalação se não encontrar o comando).
- Conta Google com acesso de edição ao Drive e à planilha, quando optar por usar uma existente.
- Google Apps Script API habilitada nas configurações do usuário Apps Script.

Referências oficiais:

- [Documentação Google — usar o CLASP](https://developers.google.com/apps-script/guides/clasp?hl=pt-BR)
- [Repositório oficial google/clasp](https://github.com/google/clasp)
- [Node.js](https://nodejs.org/)

## 4. Criar uma nova planilha e instalar

Esta é a modalidade **Instalar em uma nova planilha** e é a opção recomendada para quem está começando uma nova conta compartilhada. Ela preserva o comportamento de criação automática da versão 2.0.4.

1. Baixe o ZIP de distribuição.
2. Extraia o ZIP completo em qualquer pasta local.
3. Abra `02-Instalador` e execute `Instalar-GestorRateio.bat`.
4. Escolha **2 — Criar nova planilha Google Sheets e instalar**.
5. Informe o nome da nova planilha ou pressione ENTER para usar `Gestor de Rateio`.
6. O instalador cria automaticamente uma pasta local em `%LOCALAPPDATA%\GestorRateio\Projetos`, sem solicitar que o usuário escolha um diretório.
7. Os arquivos `.gs` e `.html` são copiados automaticamente de `01-Aplicacao` para essa pasta local.
8. O instalador executa os testes e verifica a autenticação Google.
9. O CLASP cria uma nova planilha Google Sheets e um projeto Apps Script vinculado a ela, usando `clasp create --type sheets`.
10. O instalador identifica o ID da planilha e o Script ID retornados pelo CLASP, valida os arquivos locais e solicita a confirmação `PUSH`.
11. Após a publicação, a nova planilha é aberta no navegador.
12. Recarregue a planilha, aguarde o menu **Gestor de Rateio** e execute **Gestor de Rateio → Instalar / atualizar estrutura**.
13. Autorize as permissões solicitadas pelo Google e configure os dados da conta e da Evolution API.

## 5. Instalar em uma planilha existente

Use esta opção quando quiser instalar o Gestor de Rateio em uma planilha Google Sheets que já existe.

1. Execute `02-Instalador\Instalar-GestorRateio.bat`.
2. Escolha **3 — Instalar em uma planilha Google Sheets existente**.
3. Cole o link da planilha ou informe somente o ID.
4. O instalador exibe o endereço da planilha e solicita a confirmação `SALVO`.
5. Antes de confirmar, abra a planilha. Se ela acabou de ser criada ou ainda não teve uma alteração salva, renomeie-a para o nome desejado (ou faça uma alteração simples, se apropriado) e aguarde o Google Sheets indicar que as alterações foram salvas no Drive.
6. Digite `SALVO` no instalador. Qualquer outra resposta cancela o fluxo antes de criar a pasta local ou o projeto Apps Script.
7. O instalador cria automaticamente uma pasta local identificada pelo ID da planilha, dentro de `%LOCALAPPDATA%\GestorRateio\Projetos`.
8. Os fontes são copiados automaticamente de `01-Aplicacao`; os testes são executados e a autenticação Google é verificada.
9. O CLASP cria um projeto Apps Script vinculado à planilha existente, usando `clasp create --parentId <ID>`. Nesta modalidade, não se usa `--type sheets`.
10. O instalador confirma que a resposta do CLASP contém exatamente o ID da planilha informada.
11. Confira o Script ID e digite `PUSH` para publicar.
12. Recarregue a planilha e execute **Gestor de Rateio → Instalar / atualizar estrutura**. Autorize as permissões e configure a aplicação.

Se já houver uma instalação concluída nessa planilha e nesse perfil do Windows, o instalador orientará a utilizar a opção 1 para atualizar o projeto existente, evitando criar vínculos duplicados.

## 6. Atualizar um projeto já existente

Use esta opção quando a planilha já possui um projeto Apps Script vinculado e existe uma pasta local contendo `.clasp.json` e `appsscript.json`.

1. Extraia a nova distribuição em qualquer pasta separada da pasta do projeto existente.
2. Execute `02-Instalador\Instalar-GestorRateio.bat`.
3. Escolha **1 — Atualizar projeto Apps Script existente**.
4. Informe o caminho da pasta local do projeto CLASP ou digite **B** para selecioná-la pelo Explorador de Arquivos.
5. O instalador valida `.clasp.json` e `appsscript.json`, identifica o Script ID e cria um backup local da pasta atual.
6. Copia os arquivos atualizados de `01-Aplicacao`, preservando `.clasp.json` e `appsscript.json`.
7. Executa `node testes.js`.
8. Exibe o status dos arquivos reconhecidos pelo CLASP.
9. Digite `PUSH` somente depois de conferir o Script ID.
10. O instalador executa `clasp push`.
11. Recarregue a planilha e execute **Diagnóstico completo** pelo menu.

A atualização da aplicação não modifica guias, colunas, fórmulas, dados ou regras financeiras, salvo quando uma versão documentar expressamente uma migração. Não execute `instalarAplicacao` em uma atualização comum.

## 7. Verificar o ambiente

Escolha **4 — Verificar ambiente** para conferir Node.js, npm, CLASP e autenticação Google.

Se o CLASP não estiver instalado, o instalador oferece executar:

```powershell
npm install -g @google/clasp
```

Se o Node.js não estiver instalado, o instalador oferece a instalação da versão LTS pelo `winget`, quando disponível. Caso contrário, instale Node.js 20 ou superior em [nodejs.org](https://nodejs.org/) e execute novamente.

## 8. Portabilidade e caminhos

- O BAT referencia o PS1 usando `%~dp0`, relativo à localização do próprio BAT.
- O PS1 usa `$PSScriptRoot` para localizar `02-Instalador` e, a partir dela, encontra `01-Aplicacao`.
- A pasta `01-Aplicacao` é sempre a origem oficial dos arquivos distribuídos.
- O diretório local de trabalho é criado automaticamente em `%LOCALAPPDATA%\GestorRateio\Projetos`.
- O usuário não precisa escolher a pasta local durante uma instalação nova.
- A pasta de trabalho local é separada da pasta de distribuição; isso mantém `.clasp.json`, `appsscript.json` e os arquivos de autenticação fora do ZIP público.
- O pacote não inclui `.clasp.json`, tokens CLASP, API Key da Evolution, e-mail ou Script ID do desenvolvedor.

## 9. Publicação e testes

O instalador copia para a pasta local os arquivos `.gs`, `.html`, `.claspignore` e `testes.js`. O `testes.js` é usado somente para validação local e permanece excluído do push pelo `.claspignore`.

O `clasp push` só é executado depois que os testes passam e o usuário digita `PUSH`. O Script ID é exibido antes da confirmação.

Há duas formas distintas de criação:

- **Nova planilha:** `clasp create --type sheets --title "<nome>"` cria um novo arquivo Google Sheets e o projeto Apps Script vinculado.
- **Planilha existente:** `clasp create --parentId "<ID_DA_PLANILHA>" --title "Gestor de Rateio"` vincula um novo projeto Apps Script ao arquivo informado.

Esses fluxos não devem ser misturados. O primeiro cria um contêiner novo; o segundo utiliza um contêiner existente.

## 10. Recuperação em caso de falha

### Falha antes do push

Se os testes falharem ou o usuário cancelar, nenhum `clasp push` será executado. Corrija a causa antes de tentar novamente.

### Falha durante o push

A pasta local, o `.clasp.json` e o Script ID são preservados para permitir diagnóstico e nova tentativa. Anote o caminho e o Script ID exibidos pelo instalador. Para retomar, use a opção 1 e selecione essa pasta local.

### Erro de permissão ao criar projeto

Confirme que a conta Google usada no `clasp login` possui as permissões necessárias e que a Google Apps Script API está habilitada nas configurações do usuário Apps Script.

### Erro `Requested entity was not found` ao instalar em planilha existente

Esse erro pode ocorrer quando o arquivo ainda não foi efetivamente salvo ou disponibilizado para a API do Apps Script. Abra a planilha pelo link exibido no instalador; se ela acabou de ser criada ou ainda não teve alterações salvas, renomeie-a para o nome desejado e aguarde o Google Sheets indicar que o salvamento terminou. Execute novamente a opção 3 e confirme `SALVO` quando solicitado. O instalador interrompe a operação antes de `clasp push` se a criação do projeto falhar.

## 11. Comandos manuais equivalentes

Criar uma nova planilha com projeto vinculado:

```powershell
clasp create --type sheets --title "Gestor de Rateio"
```

Vincular um projeto a uma planilha existente:

```powershell
clasp create --parentId "ID_DA_PLANILHA" --title "Gestor de Rateio"
```

Atualizar projeto existente (substitua o caminho pelo diretório que contém `.clasp.json`):

```powershell
Set-Location "CAMINHO_DA_PASTA_DO_PROJETO"
node testes.js
clasp show-file-status
clasp push
```

O instalador automatiza os passos, valida os pré-requisitos, executa testes e exige confirmação antes da publicação.
