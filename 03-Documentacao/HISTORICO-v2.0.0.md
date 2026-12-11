# Histórico — v2.0.0

## Objetivo

Consolidar a v1.7.1 homologada como primeira versão estável, com foco em segurança operacional, integridade de dados, diagnóstico e recuperação. Nenhuma funcionalidade financeira ou de WhatsApp foi adicionada ou removida.

## Implementação

1. Atualizado `GR.version` para `2.0.0`.
2. Criado `Backup.gs`:
   - Cria um novo Google Sheets no Meu Drive.
   - Copia todas as guias da origem, preservando ordem, nome, conteúdo e formatação da guia.
   - Preserva localidade e fuso horário da planilha.
   - Não altera a planilha original.
   - Identifica uma cópia parcial como `INCOMPLETO` se houver falha durante a cópia.
   - Não copia código Apps Script, Script Properties, API Key ou propriedade dos acionadores.
3. Criado `Diagnostico.gs`:
   - Diagnóstico somente de leitura.
   - Verifica guias e cabeçalhos obrigatórios, formulário Rateio, Dashboard e colunas estendidas.
   - Confere integridade do ledger e pagamentos, incluindo duplicidades, órfãos, linhas sem competência, totais e participantes inválidos.
   - Verifica IDs e telefones de contatos, modelos de mensagens, modelos de enquetes, agendamentos, execuções e histórico.
   - Sinaliza ocorrências e mensagens antigas ainda em processamento.
   - Verifica presença de configuração da Evolution API, grupo padrão e visibilidade do acionador.
   - Executa o diagnóstico de renderização dos 14 formulários.
   - Não faz chamadas HTTP, gravações, envios ou alterações em acionadores/propriedades.
4. Atualizado `Menu.gs` com os comandos `Criar backup completo da planilha` e `Diagnóstico completo`.
5. Atualizado `LEIA-ME.md` com procedimentos de backup, recuperação manual, atualização e limitações conhecidas.
6. Nenhuma guia, coluna, fórmula, regra financeira, credencial, acionador ou modelo foi migrado ou sobrescrito.

## Auditoria — decisões e limitações preservadas

- As guias continuam com proteção por aviso, não bloqueio efetivo. A alteração de permissões foi evitada para não remover editores ou mudar a ACL existente.
- A API Key permanece em Script Properties. Ela não é exposta nos formulários ou relatórios, mas editores do projeto Apps Script devem ser considerados confiáveis.
- O backup cobre a planilha e suas guias, não o projeto Apps Script, propriedades ou acionadores. A cópia do código continua sob responsabilidade do CLASP.
- A restauração automática não foi implementada para evitar substituição acidental de dados financeiros recentes.
- O diagnóstico não consulta a Evolution API e não garante a disponibilidade do serviço externo.
- A visibilidade de acionadores é limitada pela conta que os criou.

## Testes

- 238 testes automatizados Node.js aprovados.
- 26 verificações de interface no Chromium aprovadas.
- Os testes usam mocks; não alteram uma planilha real nem enviam mensagens reais.

## Migração

Atualização somente de código, sem alteração de esquema. Fazer backup, atualizar arquivos pela sobreposição do ZIP, executar `node testes.js` e `clasp push`. Não é necessário executar `instalarAplicacao`.
