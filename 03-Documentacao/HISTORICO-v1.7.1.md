# Histórico — v1.7.1

## Solicitação
O envio de enquetes deve oferecer um modelo editável e a possibilidade de criar enquetes por texto livre, permitindo pesquisas além do modelo de renovação predefinido.

## Implementação

1. Criada a guia `Modelos de enquetes`, com ID, nome, pergunta, opções, máximo de escolhas e estado ativo.
2. O instalador cria o modelo `RENOVACAO` somente quando a nova guia ainda não possui registros.
3. Criado `ModelosEnquetes.gs` para validar, listar, criar, editar e desativar modelos.
4. Criado `FormModelosEnquetes.html`, acessível em `Configurações > Modelos de enquetes`.
5. A Central de Mensagens agora oferece duas origens:
   - `Modelo salvo (editável)`: carrega os campos do modelo e permite ajustes exclusivos para o envio atual.
   - `Texto livre`: inicia com os campos vazios e aceita pergunta/opções personalizadas.
6. O servidor exige que o modelo selecionado exista e esteja ativo; ambos os modos passam pela validação original de pergunta, opções e limite.
7. O plano registra o ID do modelo utilizado, e a assinatura da prévia considera esse identificador. A deduplicação do envio continua baseada no conteúdo efetivo da enquete.
8. As menções, cobranças, agendamentos, histórico e demais fluxos permanecem preservados.

## Migração
A v1.7.1 adiciona uma guia e um formulário. Após `clasp push`, executar `instalarAplicacao` uma vez e depois `diagnosticarFormularios` (14/14).

## Testes
- 222 testes automatizados Node.js aprovados.
- 6 verificações de interface da Central de Mensagens no Chromium.
- 2 verificações do formulário de modelos de enquetes no Chromium.
- Todos os testes usam serviços simulados; não enviam mensagens reais.
