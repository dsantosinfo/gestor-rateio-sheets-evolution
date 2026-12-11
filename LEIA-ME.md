# Gestor de Rateio — v2.0.7

Pacote portátil organizado em três áreas. Pode ser extraído em qualquer pasta do computador; o instalador localiza os fontes automaticamente em `01-Aplicacao` e cria a pasta local de trabalho sem solicitar um diretório.

## Estrutura do pacote

```text
Gestor-Rateio-v2.0.7/
├── 01-Aplicacao/       # fontes Apps Script, formulários e testes locais
├── 02-Instalador/      # BAT e PowerShell para instalar/atualizar
├── 03-Documentacao/    # manual, guia, históricos, imagens e resultados
└── LEIA-ME.md
```

## Instalação rápida

1. Extraia o ZIP completo em qualquer pasta.
2. Abra `02-Instalador` e execute `Instalar-GestorRateio.bat`.
3. Escolha uma modalidade:
   - **2 — Criar nova planilha Google Sheets e instalar:** cria uma nova planilha com o Apps Script vinculado.
   - **3 — Instalar em uma planilha Google Sheets existente:** solicita o link ou ID e vincula o Apps Script à planilha informada.
4. Na criação de nova planilha, informe um nome ou pressione ENTER para usar `Gestor de Rateio`.
5. Na instalação em planilha existente, abra o arquivo e confirme que está salvo no Google Drive. Se for recém-criado ou ainda não tiver sido alterado, renomeie-o e aguarde a indicação de salvamento; digite `SALVO` no instalador para continuar.
6. O instalador cria a pasta local de trabalho automaticamente em `%LOCALAPPDATA%\GestorRateio\Projetos`; não é necessário escolher diretório.
7. Autorize o CLASP quando solicitado, confira o Script ID e digite `PUSH` para publicar.
8. Abra/recarregue a planilha e execute **Gestor de Rateio → Instalar / atualizar estrutura**.

## Atualização

Execute o mesmo BAT, escolha a opção 1 e informe a pasta local que contém `.clasp.json` e `appsscript.json`. O instalador cria um backup local, copia os fontes de `01-Aplicacao`, executa os testes e exige confirmação `PUSH` antes da publicação.

## Documentação

- Manual do usuário: `03-Documentacao/MANUAL-USUARIO.md`.
- Guia de instalação: `03-Documentacao/GUIA-INSTALACAO.md`.
- Histórico v2.0.7: `03-Documentacao/HISTORICO-v2.0.7.md`.
- Demais históricos e relatórios: `03-Documentacao/`.

## Portabilidade e privacidade

- A origem dos arquivos é resolvida com `$PSScriptRoot`; o BAT usa `%~dp0`.
- Os fontes são sempre copiados de `01-Aplicacao`.
- O destino local é criado automaticamente no perfil do usuário atual, sem caminho fixo do desenvolvedor e sem solicitar escolha de pasta.
- O pacote não inclui Script ID, ID de planilha, e-mail, token CLASP ou API Key da Evolution do desenvolvedor.
- `.clasp.json` e `appsscript.json` são gerados individualmente pelo CLASP na instalação.


Para a apresentação do repositório no GitHub, consulte também o `README.md` na raiz.
