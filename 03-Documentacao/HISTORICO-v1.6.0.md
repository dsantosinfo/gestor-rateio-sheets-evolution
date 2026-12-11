# Gestor de Rateio — v1.6.0 | Gestão de participantes

Base: v1.5.0 aprovada. Escopo: CTT01–CTT05. Pacote completo de 25 arquivos GS, 14 HTML e auxiliares; preserva .clasp.json e appsscript.json. Não altera guias nem cálculos, não cria acionadores.

## Atualização
Faça backup do projeto e da planilha. Evite atualizar durante disparos em andamento. Em uma janela de manutenção, execute:

```powershell
cd $env:USERPROFILE\Documents\GestorRateio\Projeto
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\gestor-rateio-v1.6.0.zip" -DestinationPath "$env:USERPROFILE\Documents\GestorRateio\Projeto" -Force
node testes.js
clasp show-file-status
clasp push
```
Esperado: 195 testes aprovados, 40 arquivos rastreados (25 GS, 14 HTML e o manifesto existente). O instalador não precisa ser executado novamente se a v1.5.0 estiver instalada; a guia Auditoria WhatsApp é necessária. Execute `diagnosticarFormularios` (13/13), recarregue a planilha.

## Operação
Menu Gestor de Rateio → WhatsApp → Gerenciar participantes do rateio. Utiliza exclusivamente o grupo padrão. Compare integrantes e contatos, pesquise por nome ou telefone, filtre itens para revisão. O botão Importar integrantes abre o formulário existente de importação seletiva (confirme o grupo antes de importar); Editar cadastro abre o formulário de contatos. A sincronização é comparativa e não grava dados financeiros. 

- CTT01: Validar WhatsApp no formulário Contatos ou na central de participantes. É uma consulta explícita, não uma exigência para salvar o cadastro. Apenas números brasileiros com correspondência exata; se a API retornar JID diferente ou não verificável, a validação não é conclusiva.
- CTT02: selecione um contato ativo com telefone, que não tenha correspondência confirmada no grupo. Confirme a inclusão. O servidor verifica o número e relê a lista após o POST. As restrições de privacidade e permissões do WhatsApp continuam valendo.
- CTT03: selecione um integrante identificável na lista do grupo e confirme a remoção. A própria conta e administradores são protegidos; se não for possível identificar a própria conta, a remoção é bloqueada. A lista é relida depois da operação. Identidades não confirmadas podem impedir a confirmação do resultado. Não inativa o contato nem altera a cota.
- CTT04: selecione um contato ativo que não tenha correspondência confirmada no grupo. Confirme o envio. É utilizada uma mensagem individual com o link atual obtido da API, pelo transporte de texto existente. A aceitação da API não confirma entrega, leitura ou ingresso no grupo. Não há convite automático após falha de inclusão. A auditoria não grava o link. Convite aceito no mesmo dia ou resultado incerto anterior bloqueia novo envio. A resolução de um registro incerto não possui interface nesta versão: confira o WhatsApp e trate o convite manualmente se necessário.
- CTT05: correspondência por telefone brasileiro confirmado. Identificadores LID sem número correspondente são exibidos separadamente; a ausência do contato não é considerada confirmada quando existem identidades não resolvidas. Revise no WhatsApp antes de adicionar ou convidar. Nenhuma remoção/inativação automática.

Operações administrativas são auditadas na guia existente Auditoria WhatsApp; sem links de convite, chaves ou QR Codes. O motor automático, a pausa de conexão e os registros financeiros não foram alterados. As operações manuais exigem conexão aberta e não retomam o motor automático.

## Contratos da API
- POST /chat/whatsappNumbers/{instance}: {numbers:[telefone]}
- POST /group/updateParticipant/{instance}?groupJid=...: {action:"add"|"remove",participants:[telefone]}
- GET /group/inviteCode/{instance}?groupJid=...: consulta o link
- POST /message/sendText/{instance}: envia o convite individual com o link

Referências: https://github.com/evolution-foundation/evolution-api/blob/main/src/api/routes/group.router.ts ; https://github.com/evolution-foundation/evolution-api/blob/main/src/api/routes/chat.router.ts ; https://github.com/evolution-foundation/evolution-api/blob/main/src/api/dto/group.dto.ts . A versão instalada no servidor ainda precisa ser homologada.

## Homologação
HF01 atualização sem perda de dados; HF02 13 formulários; HF03 validação de número existente/inexistente; HF04 comparação de grupo e contatos; HF05 tratamento de LID; HF06 inclusão; HF07 bloqueio de inclusão duplicada; HF08 remoção confirmada e proteção de administradores/própria conta; HF09 convite; HF10 bloqueio de reenvio; HF11 auditoria e preservação financeira; HF12 regressão de mensagens e agendamentos.

Os testes JavaScript são executados com serviços simulados. O teste de interface usa Chromium com dados fictícios (`python testes-participantes-interface.py`). Nenhuma alteração real foi efetuada no WhatsApp. Consulte o arquivo resultado-testes.txt e resultado-interface-participantes.txt. O próximo escopo aprovado é v1.7.0 — enquetes de renovação e menções.
