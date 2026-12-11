# Gestor de Rateio — v1.5.0 | Administração do WhatsApp

Atualização incremental sobre o pacote v1.4.0. Implementa os dez itens aprovados: CON01–CON05, GRP01–GRP04 e GRP06. Nenhum módulo financeiro foi reescrito. O ZIP contém 24 arquivos GS, 13 HTML e auxiliares; não contém `.clasp.json` nem `appsscript.json`.

## Atualização

Faça backup da planilha e do projeto local. Não atualize enquanto uma sequência estiver em processamento. Se desejar uma janela de manutenção sem envios automáticos, desative o motor antes da publicação (isso cancela filas abertas); depois reative-o conscientemente. Feche o editor web antigo.

```powershell
cd $env:USERPROFILE\Documents\GestorRateio\Projeto
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\gestor-rateio-v1.5.0.zip" -DestinationPath "$env:USERPROFILE\Documents\GestorRateio\Projeto" -Force
node testes.js
clasp show-file-status
clasp push
```

Esperado: 175 testes aprovados e 38 arquivos rastreados (24 GS, 13 HTML e 1 manifesto). Preserve o ID e o manifesto existentes. Execute `instalarAplicacao` para criar a guia Auditoria WhatsApp, depois `diagnosticarFormularios` (12/12). Recarregue o Sheets. O instalador não conecta, desconecta, altera grupos ou envia mensagens.

## Operação — Conexão WhatsApp

Menu Gestor de Rateio → WhatsApp → Conexão WhatsApp (também acessível em Configurações). Trabalha exclusivamente com a instância configurada. Consulte estado, número, nome e foto quando a API fornecer os campos. O QR pode ser PNG retornado pela API ou gerado localmente a partir do código textual (QRCode for JavaScript, licença no pacote). Atualize o estado após escanear; se expirar, gere outro. Não compartilhe QR nem convite.

Desconectar realiza logout da sessão, **não exclusão da instância**. Pode exigir novo pareamento. Reiniciar usa POST nas versões atuais; o PUT legado é tentado apenas se o servidor rejeitar explicitamente a rota/método (405 ou 404 com Cannot POST). Não há repetição em timeout ou erro 5xx.

O motor automático consulta a conexão em suas verificações existentes de cinco minutos. O disparo manual e cada etapa do motor também validam o estado antes de enviar. Logout, reinício, pareamento solicitado, desconexão detectada ou impossibilidade de verificar a conexão gravam uma pausa persistente dos agendamentos. Os cadastros e o acionador permanecem intactos. O motor ativo continua monitorando, mas não envia. Após reconectar, confira a conta e clique em Retomar disparos: a conexão deve estar aberta; as filas antigas são canceladas e o corte temporal atualizado. Se o motor estava desligado, a retomada não o liga. Envios manuais podem ser feitos com conexão aberta mesmo enquanto o automático está pausado. Não é monitoramento instantâneo: uma operação em andamento pode já ter sido aceita pela API. A pausa não apaga o histórico.

## Operação — Administrar grupos

Menu Gestor de Rateio → WhatsApp → Administrar grupos. Busque e carregue o grupo; o padrão aparece selecionado quando disponível. Salve nome, descrição ou foto separadamente. Cada operação exige confirmação e validação do JID. Nome e descrição são conferidos novamente via API; se a leitura não confirmar, confira antes de repetir. Se a edição do nome padrão for confirmada, sua descrição local (GRUPO_NOME) é atualizada, sem modificar o ID. Se a alteração remota tiver ocorrido mas não for confirmada no momento, atualize o grupo e redefina-o como padrão na tela de busca, se necessário.

A foto aceita JPG/PNG de até 8 MB no navegador, redimensiona para até 512 px e converte em JPEG base64 para a API. A miniatura pode demorar a atualizar; confira diretamente no WhatsApp. Suporte a base64 e permissões precisam ser validados na instância instalada. Não há upload para Drive ou serviços de terceiros. As imagens de perfil retornadas pela Evolution são exibidas por URL HTTPS quando disponíveis.

Gerar/consultar convite recupera o link do grupo, e Copiar permite copiá-lo (Ctrl+C como alternativa no iframe). Revogar invalida o convite anterior e consulta o novo. A troca precisa ser confirmada por comparação; não remove integrantes atuais. Não há envio de convite individual nesta versão.

A guia Auditoria WhatsApp registra data, usuário quando disponível, instância, operação, alvo, situação e detalhe de erro. Não registra chave, QR, convite ou imagem. Operações de resultado incerto não são repetidas automaticamente. A proteção da guia é por aviso, como nas demais guias. A auditoria não equivale a registro imutável.

## Homologação v1.5.0

HF01 — Atualização sem perda de dados e agendamentos; HF02 — Diagnóstico 12/12; HF03 — Estado e perfil; HF04 — QR e reconexão; HF05 — Logout sem excluir instância; HF06 — Reinício; HF07 — Pausa ao desconectar; HF08 — Retomada explícita sem retroativos; HF09 — Edição do nome e manutenção do JID; HF10 — Edição/limpeza de descrição; HF11 — Atualização de imagem; HF12 — Gerar/copiar convite; HF13 — Revogar convite e conferir novo link; HF14 — Auditoria e bloqueio de ações sem confirmação; HF15 — Regressão financeira, disparos e importação.

Use uma instância e grupo de teste para logout, reinício e revogação. Os testes locais usam mocks, sem chamar Evolution ou Google reais. O perfil e QR dependem dos dados retornados; versão e permissões da Evolution ainda devem ser homologadas. Os testes de interface (Python/Playwright/Chromium) são opcionais e não são enviados ao Apps Script.

## Referências técnicas

- OpenAPI v2: https://github.com/evolution-foundation/docs-evolution/blob/main/openapi/openapi-v2.json
- Roteador de instâncias: https://github.com/evolution-foundation/evolution-api/blob/main/src/api/routes/instance.router.ts
- Roteador de grupos: https://github.com/evolution-foundation/evolution-api/blob/main/src/api/routes/group.router.ts

## Roadmap aprovado

- v1.6.0: CTT01–CTT05 (validar número, adicionar/remover participantes mediante confirmação, convite individual e sincronização).
- v1.7.0: MSG02–MSG03 (enquetes de renovação e menções). PDF, comprovantes e monitoramento de leitura não foram selecionados.

---

## Documentação histórica da v1.4.0 e anteriores

As instruções de instalação das versões anteriores abaixo são históricas. Para esta entrega, use exclusivamente os passos da v1.5.0 acima.

# Gestor de Rateio — v1.4.0 | Dashboard Financeiro

Atualização incremental sobre a v1.3.0 homologada. Nenhum dado financeiro, credencial, cadastro ou acionador existente é modificado pelo dashboard. O pacote contém 20 scripts `.gs`, 11 arquivos `.html` e os arquivos auxiliares. Não contém `.clasp.json` nem `appsscript.json`.

## Atualização no Windows

Faça backup da planilha e do projeto Apps Script antes de publicar. Feche o editor web antigo para evitar salvar uma versão desatualizada.

```powershell
cd $env:USERPROFILE\Documents\GestorRateio\Projeto
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\gestor-rateio-v1.4.0.zip" -DestinationPath "$env:USERPROFILE\Documents\GestorRateio\Projeto" -Force
node testes.js
clasp show-file-status
clasp push
```

São esperados 141 testes aprovados no Node e 32 arquivos rastreados (20 GS, 11 HTML e manifesto). Não envie `testes.js` ou outros arquivos auxiliares ao Apps Script. Preserve o manifesto e o ID do script existentes. Execute `instalarAplicacao` e `diagnosticarFormularios` no editor vinculado à planilha (10/10 formulários). Atualize a página e acesse **Gestor de Rateio → Dashboard**. Não é necessário reativar o motor nem cadastrar novamente as credenciais.

## Operação

- O painel HTML é a primeira opção do menu, sem abrir automaticamente uma janela a cada carregamento da planilha.
- A competência padrão é a mais recente consolidada até o mês atual; se todas forem futuras, é usada a mais recente existente. Selecione outra competência no filtro.
- Valor total, recebido, pendente e participantes vêm das cotas consolidadas; recebimentos parciais são incluídos. Taxa de recebimento = recebido / total. Vencido = há saldo e a data de vencimento já passou no fuso da aplicação.
- O gráfico HTML mostra os 12 meses terminando na competência escolhida. Meses sem consolidação aparecem com traço, não zero. Abra os valores do gráfico para consultar os números exatos.
- A lista de pendências inclui todas as cotas com saldo, mesmo de contatos posteriormente inativados. Não é uma lista de destinatários de cobrança.
- Mensagens são contabilizadas por etapa do histórico vinculada à competência, e não por destinatário ou entrega confirmada. Mensagens livres sem competência não entram nesses indicadores. Contatos ativos e agendamentos são indicadores globais; são mostradas até 10 próximas datas calculadas, uma por cadastro ativo, com aviso quando o motor está desativado.
- **Atualizar indicadores** relembra os dados no formulário sem gravar nas guias. **Atualizar guia Dashboard** gera uma fotografia atualizada da competência selecionada; a guia registra o horário e permanece estática até a próxima atualização. O instalador cria a guia se ainda não existir, sem modificar um painel anteriormente gerado. O painel da guia é tabular; gráficos interativos ficam no HTML.
- A guia Dashboard é gerada e protegida por aviso. Não insira dados próprios na área A:I, pois será regenerada a cada sincronização. Se já existir uma guia Dashboard de outra origem com conteúdo, a instalação é bloqueada antes de qualquer alteração; renomeie a guia preexistente e execute novamente.
- Se houver divergência entre o razão de competências e os pagamentos, o painel não apresenta números parciais como válidos. Revise os dados da origem, não o painel.
- Os atalhos abrem os formulários anteriores. O dashboard não efetua cobranças, baixas ou ativa agendamentos.

## Homologação

HF01 — atualização preserva dados e motor; HF02 — diagnóstico 10/10; HF03 — competência padrão e filtro histórico; HF04 — indicadores conferem com Pagamentos; HF05 — recebimento parcial e quitação; HF06 — evolução de 12 meses e lacunas; HF07 — lista de saldos; HF08 — mensagens manuais e agendadas por competência; HF09 — situação e próximas datas do motor; HF10 — sincronização e proteção da guia; HF11 — atalhos; HF12 — painel vazio ou inconsistência sem números enganosos; HF13 — nenhuma notificação ou alteração financeira causada pelo dashboard.

Validação local: `node testes.js` (141 testes); `python testes-interface.py` (2 verificações de regressão no Chromium) e `python testes-dashboard-interface.py` (3 verificações no Chromium). Os testes Python são opcionais no Windows e exigem Playwright e navegador configurado (o script local usa `/usr/bin/chromium`). O Google Sheets, HtmlService real e permissões ainda precisam ser homologados.

---

## Referência histórica — documentação da v1.3.0

As instruções abaixo são preservadas como referência dos módulos anteriores; para atualizar a v1.4.0 use somente o procedimento acima.

# Gestor de Rateio v1.3.0 — Central de agendamentos

## Atualização sobre a v1.2.0 homologada

Faça backup da planilha e da pasta local. Extraia o ZIP em uma pasta separada e informe a pasta local vinculada ao CLASP no instalador, preservando `.clasp.json` e `appsscript.json` (não incluídos). Não execute `clasp pull` sobre os arquivos recém-extraídos. O pacote contém todos os GS/HTML, sem credenciais.

```powershell
cd $env:USERPROFILE\Documents\GestorRateio\Projeto
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\gestor-rateio-v1.3.0.zip" -DestinationPath "$env:USERPROFILE\Documents\GestorRateio\Projeto" -Force
node testes.js
clasp show-file-status
clasp push
```

Esperado: 123 testes aprovados; 18 GS, 10 HTML, manifesto existente = 29 arquivos rastreados. Não publique se aparecerem cópias antigas/duplicadas dos arquivos. Após o push, abra o Apps Script pela planilha e execute `instalarAplicacao`, depois `diagnosticarFormularios` (9/9). Recarregue a planilha. Instalação não envia mensagens e não cria acionador. O instalador cria a guia Execuções automáticas e acrescenta nove colunas à guia Mensagens e agendamentos, preservando os dez cabeçalhos e registros anteriores. Em caso de estrutura incompatível, interrompe com orientação de revisão. O restante da estrutura financeira e do histórico é mantido. As proteções por aviso continuam vigentes.

Caso o manifesto tenha `oauthScopes` explícitos, inclua `https://www.googleapis.com/auth/script.scriptapp` (acionadores) e `https://www.googleapis.com/auth/spreadsheets` (abertura por ID); mantenha os escopos necessários anteriormente, inclusive `https://www.googleapis.com/auth/script.external_request`. O Google poderá solicitar autorização. Se os escopos forem inferidos automaticamente, não é necessário editar o manifesto. Não publique como app web.

## Operação

Gestor de Rateio > Agendamentos > Central de agendamentos. Novo cadastro inicia desabilitado. O motor global também começa desativado na primeira instalação. É necessário habilitar o cadastro e, separadamente, ativar o motor por uma conta autorizada. Não ative antes de confirmar destinatários e textos. Use somente contatos que concordaram com o recebimento. As credenciais permanecem no projeto, sem exposição no formulário.

Modos:
- Cobrança dos pendentes: utiliza modelos individuais, competência consolidada aberta e saldo devedor atualizado. Participantes quitados, inativos, sem telefone ou sem autorização de cobrança não recebem. Se não houver competência aberta ou destinatários, registra Sem destinatários, sem enviar.
- Individual livre: contato ativo específico; texto livre, sem expansão de variáveis.
- Grupo livre: texto livre para o grupo padrão.
- Modelo no grupo: utiliza os dados consolidados e modelo coletivo. Competência obrigatória no momento da execução; se não existir, registra falha de preparação. Não usa variáveis individuais.

Periodicidades:
- Único: data/hora futuras; desabilita após conclusão, falha ou expiração.
- Diário, semanal, mensal, anual: a data inicial serve de âncora. O dia 31 será ajustado ao último dia de meses curtos, sem mudar a âncora original. 29/02 usa 28/02 em anos comuns.
- Vencimento: apenas modelos financeiros, deslocamento de -30 a +30 dias; -2 = dois dias antes, 0 = no vencimento, +1 = um dia depois. Sem competência fixa, considera as competências abertas, inclusive se o deslocamento cair em outro mês. A data inicial é o primeiro dia elegível.
- Para os modelos nos demais calendários, competência automática é o mês da data programada; opcionalmente, escolha uma competência fixa.

Datas e horários são interpretados em America/Sao_Paulo. O acionador verifica a cada 5 minutos, mas o Google pode atrasar a execução. Não há garantia de envio no minuto exato. Horários anteriores ou iguais ao minuto de habilitação do cadastro ou do motor global não são disparados. Não há recuperação automática de ocorrências de dias anteriores. Se uma execução não chegar a iniciar no dia, não será criada uma cobrança retroativa; agendamentos únicos expiram. Fila existente que atravessar o dia expira antes de iniciar um novo destinatário. Uma sequência já iniciada pode terminar depois da virada do dia.

## Fila e segurança

- Um acionador temporal autorizado por projeto, executado com as permissões da conta que o criou. O ID da planilha é registrado na ativação; o acionador abre a planilha por ID, sem depender de interface. Desativar invalida o UID do acionador, cancela filas abertas e mantém os cadastros. A remoção física dos acionadores é limitada aos visíveis para a conta atual; acionadores antigos sem UID autorizado são inertes. Se o acionador for removido externamente, desative e reative com a conta responsável.
- A planilha utiliza o mesmo ScriptLock para operações manuais e automáticas. Não edite células manualmente enquanto os scripts estiverem trabalhando. Usuários editores do script têm capacidade de modificar dados e código; não é um mecanismo de segurança multiusuário rígido.
- Cada ocorrência tem uma chave derivada de agendamento, data/hora e competência. É persistida antes da preparação de destinatários. A fila conserva a lista de destinatários e progresso, em até 100 destinatários por ocorrência; a execução trabalha com até cinco ciclos por verificação e inicia novos ciclos somente enquanto o limite interno de 65 segundos não for ultrapassado. Chamadas já iniciadas podem durar mais, conforme latência da API. Retoma filas no mesmo dia, não faz recuperação de envios interrompidos/incertos. Cancelamento é efetivo após a sequência em andamento liberar o bloqueio.
- A identidade da URL/instância e o grupo são vinculados ao cadastro; mudanças exigem revisão. Mensagem individual livre vincula também o telefone. Cobranças revalidam o telefone e a elegibilidade a cada destinatário; quem quitar depois da criação da fila não receberá. Contatos adicionados depois da criação da fila não entram nela. Os modelos, PIX e valores atuais são lidos na execução, portanto revise o conteúdo dos modelos antes de habilitar. Alterar, desativar ou cancelar um cadastro interrompe sua fila aberta.
- Usa o motor v1.2.0 e a mesma chave diária de deduplicação dos disparos manuais. Sequências já aceitas no mesmo dia são ignoradas. Falha conclusiva ou incerta interrompe a ocorrência, sem repetir automaticamente. O próximo ciclo recorrente é uma nova ocorrência; resultados incertos de uma chave lógica continuam bloqueando também nos próximos dias. Confira o WhatsApp antes de qualquer intervenção. Não há formulário de resolução de incerteza nesta versão.
- Histórico de execuções: consulte as últimas 100 ocorrências pelo formulário; a nova guia conserva todas as ocorrências criadas. A guia Histórico registra cada mensagem com Origem = Agendado. Enviado significa aceitação pela Evolution API, não confirmação de entrega/leitura. Os contadores de execução são agregados por destinatário; em uma interrupção abrupta consulte o Histórico por etapa para saber o resultado, pois a fila pode ainda não ter atualizado os contadores.
- A planilha e o histórico contêm informações pessoais. Compartilhe somente com pessoas autorizadas. Limites de tempo e cotas diárias do Apps Script e da API podem afetar a execução. O status do motor mostra a última verificação e eventual erro, não certifica por si só que o acionador continua instalado.

## Homologação sugerida

HF01 Atualizar sem perda de dados e reexecutar instalador; HF02 9 formulários; HF03 motor global e cadastro desabilitados por padrão; HF04 cadastrar, editar, desativar, cancelar; HF05 ativar um único acionador; HF06 envio único individual com número próprio, fechando a planilha; HF07 envio único no grupo de homologação; HF08 recorrência diária/semanal/mensal/anual; HF09 aviso antes/no/após vencimento; HF10 somente pendentes e saldo parcial atualizado; HF11 pagamento registrado antes do disparo; HF12 deduplicação manual/automática; HF13 histórico com origem Agendado; HF14 interrupção segura e bloqueio de falhas (ambiente de teste); HF15 desativação global e preservação dos cadastros; HF16 mudança de grupo/telefone bloqueia envio.

Primeiro teste com mensagem livre para seu próprio número ou grupo de teste: data de hoje, horário futuro com margem de pelo menos 10 minutos; habilite o cadastro, ative o motor, feche a planilha e confira a execução depois do horário. A execução depende do acionador real do Google e pode atrasar. Não é necessário rodar `processarAgendamentos` manualmente; chamadas sem evento autorizado são inertes. Em seguida, teste uma cobrança de competência de homologação. Não provoque falhas intencionalmente na instância de produção.

## Validação local

`node testes.js`: 123 verificações aprovadas, incluindo 84 verificações herdadas, 2 novas montagens HTML e 37 testes adicionais de calendário, fila, integração e acionador. Os 4.950 cenários de arredondamento permanecem incluídos. Os dois formulários novos também foram exercitados no Chromium com uma ponte google.script.run simulada (cadastro/ativação, campos condicionais, listagem/pesquisa/filtro de execuções). Não foram enviados POSTs reais nem instalados acionadores no ambiente Google do usuário. A homologação real é necessária.
