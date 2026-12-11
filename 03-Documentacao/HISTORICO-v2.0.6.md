# Histórico — Gestor de Rateio v2.0.6

## Revisão do instalador: criação de nova planilha e instalação em planilha existente

A revisão preserva o recurso de criação automática de uma nova planilha introduzido no fluxo da v2.0.4 e mantém, como modalidade separada, a instalação em uma planilha Google Sheets existente.

### Modalidades de instalação

- **Criar nova planilha:** utiliza `clasp create --type sheets --title "<nome>"`. O CLASP cria o arquivo Google Sheets e o projeto Apps Script vinculado.
- **Usar planilha existente:** solicita o link ou ID e utiliza `clasp create --parentId "<ID>" --title "Gestor de Rateio"`. O instalador exige que o CLASP confirme o vínculo com o ID exato informado.

Os dois comandos têm comportamentos diferentes e agora são apresentados como opções separadas no menu.

### Diretórios e portabilidade

- A origem dos fontes continua sendo descoberta automaticamente por `$PSScriptRoot`, sempre em `01-Aplicacao`.
- A cópia local de trabalho é criada automaticamente em `%LOCALAPPDATA%\GestorRateio\Projetos`.
- A instalação nova não pergunta ao usuário onde deseja guardar o projeto local.
- Para novas planilhas, a pasta usa um identificador temporal.
- Para planilhas existentes, a pasta usa o ID da planilha; uma instalação concluída já registrada direciona o usuário para a opção de atualização.
- O diretório local permanece separado do pacote distribuído, preservando os arquivos individuais de vínculo e manifesto.

### Menu atualizado

1. Atualizar projeto Apps Script existente.
2. Criar nova planilha Google Sheets e instalar.
3. Instalar em uma planilha Google Sheets existente.
4. Verificar ambiente.

### Preservação

- Nenhuma regra financeira foi alterada.
- Nenhuma guia, coluna, fórmula ou dado da aplicação foi alterado.
- Nenhuma credencial ou identificador pessoal foi incluído no pacote.
- O instalador continua sem executar `instalarAplicacao` automaticamente.
- A confirmação literal `PUSH` e os testes prévios continuam obrigatórios.

### Homologação pendente

Os testes automatizados cobrem os dois comandos e a descoberta automática dos diretórios. A execução real em Windows, a criação da nova planilha, o vínculo com uma planilha existente, a publicação e a exibição do menu precisam ser confirmados na homologação.
