# Histórico — Gestor de Rateio v2.0.4

## Correção do instalador Windows PowerShell

Esta versão corrige o erro de análise sintática identificado durante a execução do instalador v2.0.3 em Windows PowerShell 5.1.

### Correções

- Substituída a interpolação de `"$machinePath;$userPath;$env:Path"` por concatenação explícita de strings nas duas rotinas que atualizam o PATH da sessão.
- O arquivo `Instalar-GestorRateio.ps1` passa a ser salvo em UTF-8 com BOM, compatível com a leitura de arquivos de script pelo Windows PowerShell 5.1.
- Mantida a descoberta da pasta de origem por `$PSScriptRoot`.
- Mantido o destino padrão independente da pasta de extração e do perfil de quem distribuiu o pacote.
- Mantidas as confirmações explícitas antes de `clasp push`.
- Atualizada a identificação da distribuição para v2.0.4.

### Preservação funcional

- Nenhuma regra financeira foi alterada.
- Nenhuma guia, coluna, fórmula ou acionador foi alterado.
- Nenhuma credencial, conta Google ou Script ID foi incluído no pacote.
- A atualização não exige executar `instalarAplicacao`.

### Validação

Foram adicionados testes automatizados para verificar as duas atualizações de PATH e a presença do BOM UTF-8 no PowerShell. Os testes automatizados do projeto foram executados localmente. A execução final do instalador em Windows PowerShell 5.1 continua sendo necessária para homologação real.
