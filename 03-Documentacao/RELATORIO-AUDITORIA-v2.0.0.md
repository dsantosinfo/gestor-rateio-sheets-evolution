# Relatório de auditoria técnica — Gestor de Rateio v2.0.0

## Escopo revisado

Revisão estática da base v1.7.1, incluindo módulos GS, formulários HTML, motor de mensagens, agendamentos, administração da Evolution API, participantes, modelos de enquetes e testes existentes.

## Controles confirmados na base

- Operações concorrentes de servidor usam `LockService` por projeto.
- O transporte da Evolution usa HTTPS, validação de certificado, `followRedirects: false` e não inclui corpos/credenciais em mensagens de erro.
- Rotas administrativas são permitidas por lista explícita; a aplicação não oferece exclusão da instância.
- Operações de envio com resultado incerto não são repetidas automaticamente.
- O histórico transacional é gravado antes do POST e impede repetição automática de etapas incertas ou já aceitas.
- A prévia de mensagens é assinada e revalidada no servidor antes do envio.
- O motor automático valida conexão, identidade da instância, grupo e elegibilidade do destinatário antes de cada etapa.
- A fila automática persiste ocorrências e não retoma automaticamente janelas vencidas.
- Os formulários usam construção de elementos DOM e `textContent` para dados dinâmicos; não foi identificado uso de `innerHTML`, `eval` ou carregamento de scripts remotos nos arquivos revisados.
- A validação de dados monetários usa centavos inteiros para os cálculos de rateio e saldo.

## Melhorias entregues na v2.0.0

### Backup

- Criação manual de uma cópia da planilha em novo arquivo Google Sheets no Meu Drive.
- Cópia das guias sem escrita na origem.
- Preservação da localidade e do fuso horário.
- Cópia parcial recebe identificação explícita `INCOMPLETO`.
- Não requer `DriveApp`; utiliza o serviço Spreadsheet do Apps Script.
- A cópia não replica compartilhamentos, projeto Apps Script, Script Properties, API Key ou acionadores.

### Diagnóstico

- Verificação de esquema e cabeçalhos.
- Integridade financeira do ledger e dos pagamentos.
- Integridade básica de contatos e modelos.
- Duplicidade de IDs em agendamentos e execuções.
- Sinalização de ocorrências e mensagens antigas em processamento.
- Configuração da Evolution e acionadores.
- Renderização dos 14 formulários.
- Execução somente de leitura, sem chamadas externas.

## Limitações que permanecem explícitas

1. **Proteção de planilhas:** as guias usam `warningOnly`; isso alerta, mas não impede edição manual. A política foi preservada para não alterar permissões existentes. A proteção efetiva depende da configuração de compartilhamento do Google Sheets.
2. **Segredo da Evolution:** a API Key fica em Script Properties e não é exibida na planilha. Entretanto, qualquer editor do projeto Apps Script deve ser tratado como pessoa com potencial acesso à credencial.
3. **Escopo do backup:** a cópia contém a planilha e suas guias; não contém o código Apps Script, Script Properties, API Key ou acionadores. O projeto local deve continuar sendo versionado/duplicado via CLASP.
4. **Restauração:** não há restauração automática. A recuperação é manual e exige conferência para evitar apagar pagamentos mais recentes.
5. **Serviços externos:** os testes automatizados usam mocks. A versão instalada da Evolution API, o pareamento e os envios reais precisam continuar sendo homologados no ambiente do usuário.
6. **Acionadores:** a consulta de acionadores do Apps Script é limitada à conta que os criou; a ausência na lista da conta atual não prova que nenhum outro usuário tenha um acionador.
7. **Quotas:** o Apps Script e a Evolution API mantêm limites de execução e requisições dependentes do tipo de conta, plano e versão instalada. O diagnóstico não consegue medir a quota diária consumida nem prever disponibilidade futura.

## Alterações deliberadamente não realizadas

- Nenhuma alteração nas fórmulas, cotas, pagamentos, consolidação histórica ou regras de encerramento.
- Nenhuma alteração nos modelos ou no conteúdo de mensagens existentes.
- Nenhuma alteração no endpoint ou na semântica dos disparos já homologados.
- Nenhuma criação, remoção ou reconfiguração de acionadores.
- Nenhuma mudança de permissões/ACL das guias.
- Nenhuma chamada real à Evolution durante o diagnóstico.

## Evidências de teste

- `node testes.js`: 238 testes aprovados.
- 26 verificações de interface Chromium aprovadas.
- Testes de serviço externos simulados; não representam homologação real de Google Sheets ou Evolution API.
