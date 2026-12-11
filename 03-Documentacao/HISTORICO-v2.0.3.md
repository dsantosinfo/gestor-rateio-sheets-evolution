# Histórico — Gestor de Rateio v2.0.3

## Instalador portátil e distribuição pública

Esta versão corrige a dependência de caminhos locais do ambiente de desenvolvimento identificada durante a homologação da instalação nova.

### Alterações

- A origem dos arquivos é resolvida a partir de `$PSScriptRoot` e da estrutura do pacote, sem caminhos absolutos fixos.
- O BAT localiza o PowerShell pela variável `%~dp0`, sem depender do diretório de trabalho atual.
- O destino padrão de uma nova instalação é gerado na pasta `LocalApplicationData` do usuário atual, com identificação derivada do ID da planilha.
- O usuário pode aceitar o destino padrão, escolher uma pasta pelo Explorador ou informar um caminho personalizado.
- O instalador rejeita a pasta `01-Aplicacao`, a raiz do pacote e qualquer destino que se sobreponha à pasta de distribuição.
- A atualização de projetos existentes não sugere mais caminhos de uma máquina específica; o usuário informa ou seleciona a pasta que contém `.clasp.json` e `appsscript.json`.
- A documentação e os exemplos históricos foram sanitizados para remover caminhos pessoais do ambiente de desenvolvimento.
- O pacote não contém IDs de planilhas/projetos, e-mail, tokens CLASP ou credenciais da Evolution pertencentes ao desenvolvedor.

### Fluxo de instalação nova

1. Extrair o ZIP em qualquer diretório.
2. Executar `02-Instalador/Instalar-GestorRateio.bat`.
3. Informar o link ou ID da planilha Google Sheets.
4. Pressionar ENTER para aceitar o destino local padrão ou escolher outro destino fora do pacote.
5. Autenticar o CLASP, criar o projeto vinculado, executar testes e confirmar a publicação digitando `PUSH`.
6. Inicializar manualmente a estrutura pelo menu da planilha e autorizar as permissões.

### Preservação funcional

- Nenhuma regra financeira foi alterada.
- Nenhuma guia, coluna, fórmula ou acionador foi alterado.
- O backup e o diagnóstico da v2.0.2 foram preservados.
- A versão exibida pela aplicação e usada nos próximos backups passa a ser `2.0.3`.

### Homologação

Os testes automatizados validam a resolução relativa da origem, o destino padrão por usuário, a rejeição de destinos sobrepostos ao pacote, a ausência de caminhos pessoais e a chamada do instalador a partir de qualquer diretório. Foram aprovados **261 testes automatizados**. O fluxo de autenticação e publicação ainda deve ser executado em um Windows real com uma conta Google de teste.
