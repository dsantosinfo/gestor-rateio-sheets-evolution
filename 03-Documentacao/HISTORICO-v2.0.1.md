# Histórico — v2.0.1

## Correção do backup completo

- Corrigida a ordenação das guias durante a criação do backup.
- Removida a chamada inexistente `Sheet.setIndex()`.
- A cópia agora ativa cada guia copiada por `Spreadsheet.setActiveSheet()` e move a guia com `Spreadsheet.moveActiveSheet(pos)`, conforme a API oficial do Google Apps Script.
- Mantidos o fluxo não destrutivo, a cópia de todas as guias, a preservação de localidade/fuso horário e a identificação `INCOMPLETO` em caso de falha.
- Nenhuma guia, coluna, fórmula, registro financeiro, credencial ou acionador da planilha original foi alterado.
- Versão atualizada para `2.0.1`.

## Testes

- Teste de cópia e ordenação com simulação da API `Spreadsheet`.
- Teste explícito de que `Sheet.setIndex()` não é utilizado.
- Regressão completa das funcionalidades anteriores.
