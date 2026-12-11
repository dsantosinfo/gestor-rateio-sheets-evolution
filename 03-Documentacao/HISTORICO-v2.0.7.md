# Histórico — Gestor de Rateio v2.0.7

## Instalação em planilha existente: confirmação de salvamento no Google Drive

A homologação da v2.0.6 confirmou que a opção de instalar em uma planilha existente funciona depois que o arquivo é renomeado e o Google Sheets conclui o salvamento. Sem essa etapa, a API do Apps Script pode retornar `Requested entity was not found`.

### Alterações

- A opção 3 agora exibe o link da planilha informada e orienta o usuário a abri-la.
- Quando a planilha é recém-criada ou ainda não teve alterações salvas, o usuário deve renomeá-la para o nome desejado (ou fazer uma alteração simples, se apropriado) e aguardar a indicação de salvamento no Drive.
- O instalador exige a confirmação literal `SALVO` antes de criar a pasta local e executar `clasp create --parentId`.
- Qualquer outra resposta cancela o fluxo sem criar projeto Apps Script e sem executar `clasp push`.
- Se o CLASP retornar `Requested entity was not found`, o instalador apresenta a orientação de recuperação, sem executar `clasp push`.
- O guia público, o README e o histórico registram a mesma orientação.

### Fluxos preservados

- Opção 2: criação de nova planilha e projeto Apps Script vinculado via `clasp create --type sheets`.
- Opção 3: instalação em planilha existente via `clasp create --parentId <ID>`.
- Origem dos fontes em `01-Aplicacao`, descoberta automaticamente.
- Pasta local criada automaticamente em `%LOCALAPPDATA%\\GestorRateio\\Projetos`.
- Testes prévios e confirmação literal `PUSH` continuam obrigatórios.

### Escopo e preservação

- Nenhuma regra financeira foi alterada.
- Nenhuma guia, coluna, fórmula ou dado da aplicação foi alterado.
- Nenhuma credencial ou identificador pessoal foi incluído no pacote.
- O fluxo de criação de nova planilha não foi modificado funcionalmente.

### Homologação

Os testes automatizados cobrem a confirmação `SALVO`, a ordem do pré-requisito antes da criação do projeto e a mensagem específica de recuperação. A execução real do fluxo em planilha existente foi confirmada pelo usuário na v2.0.6; a nova etapa de confirmação deverá ser conferida na primeira execução da v2.0.7.
