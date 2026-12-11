# Como contribuir

Obrigado pelo interesse em contribuir com o Gestor de Rateio.

## Antes de começar

- Leia o `README.md`, o manual e o guia de instalação.
- Verifique se a alteração já foi proposta em uma issue.
- Não inclua credenciais, tokens, dados reais de participantes ou planilhas de produção.
- Preserve a separação dos arquivos por responsabilidade: lógica Apps Script em arquivos `.gs` específicos e interfaces em arquivos HTML próprios.

## Fluxo sugerido

1. Faça um fork do repositório.
2. Crie uma branch descritiva a partir de `main`.
3. Implemente a alteração com o menor escopo possível.
4. Atualize a documentação e o histórico quando houver mudança funcional.
5. Execute os testes antes de abrir o pull request:

```powershell
cd 01-Aplicacao
node testes.js
```

6. Abra um pull request descrevendo o problema, a solução, os impactos e os testes executados.

## Critérios para pull requests

- Não alterar regras financeiras sem testes de regressão.
- Preservar a precisão monetária em centavos.
- Não alterar o comportamento do instalador sem cobrir os fluxos de nova planilha, planilha existente e atualização.
- Não adicionar dependências sem justificar a necessidade.
- Não executar `clasp push` para contas ou planilhas de terceiros durante testes automatizados.
- Para alterações de interface, incluir evidências com dados fictícios e sem informações pessoais.

## Testes de interface

Os scripts adicionais estão em `01-Aplicacao/Testes-Interface`. Eles requerem Python, Playwright e Chromium configurado no ambiente. Informe no pull request quais testes foram executados e quais dependências foram utilizadas.
