# Histórico — Gestor de Rateio v2.0.5

## Correção crítica: vínculo do Apps Script à planilha informada

A homologação da v2.0.4 identificou que o instalador criava uma planilha adicional em vez de vincular o projeto Apps Script à planilha fornecida pelo usuário.

### Causa

O instalador executava `clasp create --type sheets --parentId <ID>`. Nas versões atuais do CLASP, a opção `--type sheets` segue o fluxo de criação de um novo contêiner e ignora `--parentId`. Por isso, o CLASP retornava `Created new document` com outro ID.

### Correção

- O comando passou a ser `clasp create --parentId <ID> --title "Gestor de Rateio"`, sem `--type sheets`.
- O instalador captura a resposta do CLASP e exige a confirmação do endereço da planilha correspondente ao ID informado.
- Se o CLASP indicar a criação de um novo documento ou não confirmar o ID exato, a instalação é interrompida antes de `clasp push`.
- Após publicação bem-sucedida, é criado um marcador local sem credenciais, contendo versão, ID da planilha, Script ID e data da instalação.
- Se existir uma pasta padrão de tentativa anterior sem marcador de conclusão, uma nova pasta local com sufixo temporal é sugerida automaticamente. A pasta anterior não é sobrescrita.

### Preservação

- Nenhuma regra financeira foi alterada.
- Nenhuma guia, coluna, fórmula ou acionador foi alterado.
- Nenhuma credencial ou identificador pessoal do desenvolvedor foi incluído no pacote.
- O instalador continua portátil e independente da pasta de extração.

### Homologação pendente

A correção foi coberta por testes automatizados e inspeção estática do script. É necessário executar uma nova instalação em Windows, conferir que a saída do CLASP confirma o ID exato da planilha informada e confirmar o menu na própria planilha.
