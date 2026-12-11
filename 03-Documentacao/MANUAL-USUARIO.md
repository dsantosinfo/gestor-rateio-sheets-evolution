# Manual do Usuário — Gestor de Rateio

**Versão:** 2.0.7  
**Plataforma:** Google Sheets + Google Apps Script + Evolution API  
**Idioma e formato:** português do Brasil, valores em reais e fuso `America/Sao_Paulo`.

---

## 1. Para que serve

O Gestor de Rateio organiza a divisão de uma conta compartilhada entre participantes e apoia o controle dos pagamentos e das cobranças pelo WhatsApp.

A aplicação foi pensada para **uma conta compartilhada por planilha**. Para administrar outra conta compartilhada de forma independente, utilize outra planilha e outro projeto Apps Script vinculado a ela.

O Google Sheets armazena os cadastros e históricos. As operações de inclusão, edição, consolidação e envio devem ser feitas preferencialmente pelos formulários do menu **Gestor de Rateio**, evitando alterações manuais nas áreas controladas pela aplicação.

## 2. Primeiro acesso

Depois que a instalação técnica estiver concluída:

1. Abra a planilha Google Sheets.
2. Recarregue a página para carregar o menu **Gestor de Rateio**.
3. Se for uma instalação nova, execute **Gestor de Rateio → Instalar / atualizar estrutura** e autorize as permissões solicitadas pelo Google.
4. Abra **Configurações → Dados da conta e Evolution API**.
5. Informe a URL HTTPS da Evolution API, o nome da instância e a API Key. A API Key é armazenada nas propriedades do Apps Script; não a escreva em células da planilha.
6. Informe os dados da conta compartilhada e os dados PIX utilizados nas cobranças.
7. Salve as configurações e utilize **Testar conexão salva**.
8. Abra **WhatsApp → Conexão WhatsApp**, consulte o status e conecte pelo QR Code, se necessário.
9. Abra **WhatsApp → Buscar grupos / importar integrantes**, atualize a lista, selecione o grupo correto e defina-o como grupo padrão.
10. Importe somente os integrantes que devem constar no cadastro do rateio. A importação não os torna automaticamente elegíveis para rateio ou cobrança.

> A instalação/atualização da estrutura deve ser executada na planilha vinculada correta. Não execute essa operação em um projeto autônomo ou em outra planilha por engano.

## 3. Menu principal

| Menu | Para que serve |
|---|---|
| Dashboard | Consultar indicadores financeiros e operacionais e acessar ações frequentes. |
| Financeiro | Gerar/consultar rateios e registrar pagamentos. |
| Gerenciar contatos | Cadastrar, editar, ativar e definir a participação de cada contato. |
| WhatsApp | Conectar a instância, localizar grupos, administrar grupos e participantes e enviar mensagens. |
| Agendamentos | Cadastrar, ativar e acompanhar mensagens automáticas. |
| Configurações | Configurar conta, Evolution API e modelos de mensagens/enquetes. |
| Criar backup completo da planilha | Criar uma cópia das guias no Google Drive. |
| Diagnóstico completo | Verificar estrutura e integridade sem alterar dados nem enviar mensagens. |
| Instalar / atualizar estrutura | Criar ou completar as guias e estruturas necessárias. Use somente quando a instalação ou uma atualização exigir isso. |

## 4. Configurar contatos

Acesse **Gestor de Rateio → Gerenciar contatos**.

Para cada participante, informe:

- **Nome:** identificação do participante.
- **WhatsApp:** DDD e número. Exemplo de formato: `(21) 99999-9999`.
- **Ativo:** indica se o contato permanece ativo no cadastro.
- **Rateio:** indica se participa dos próximos rateios.
- **Cobrar:** indica se pode receber cobranças pelo WhatsApp.
- **Observação:** informação complementar opcional.

Use **Validar WhatsApp** para consultar se o número está registrado no WhatsApp. Essa consulta não envia mensagem.

### Diferença entre Ativo, Rateio e Cobrar

- Um contato **inativo** não participa das operações que exigem contato ativo.
- Um contato **ativo e com Rateio marcado** entra no cálculo das próximas competências.
- A opção **Cobrar** controla a elegibilidade para cobranças. Um participante pode fazer parte do rateio sem receber cobranças automáticas.

A importação de integrantes do grupo cria contatos sem habilitar automaticamente Rateio ou Cobrar. Revise essas opções antes de consolidar uma competência.

## 5. Gerar um rateio

Acesse **Financeiro → Configurar / gerar rateio**.

1. Informe a descrição da conta compartilhada.
2. Informe a competência no formato `AAAA-MM`, por exemplo `2026-12`.
3. Informe a data de vencimento.
4. Informe o valor da conta.
5. Se necessário, informe adicional e desconto.
6. Utilize **Salvar rascunho** para guardar os dados sem criar cotas.
7. Confira a prévia e a quantidade de participantes elegíveis.
8. Utilize **Consolidar rateio** somente depois de conferir os dados e os participantes.

O total considerado é: valor da conta + adicional − desconto. O sistema divide o total igualmente, em centavos, entre os contatos ativos com a opção Rateio habilitada. Eventuais centavos restantes são distribuídos para que a soma das cotas corresponda exatamente ao total.

### Atenção à consolidação

A consolidação cria os registros de pagamento da competência e grava o resumo financeiro no ledger da guia Rateio. Depois de consolidada, a competência não deve ser alterada manualmente. Consulte a competência pelo próprio formulário.

Uma competência já consolidada não pode ser consolidada novamente. Confira descrição, vencimento, valores e participantes antes de confirmar.

## 6. Registrar pagamentos

Acesse **Financeiro → Registrar pagamento**.

1. Selecione uma competência em aberto.
2. Selecione o participante.
3. Informe o valor recebido.
4. Confirme o registro.

É possível registrar pagamentos parciais. O valor recebido não pode ser maior que o saldo devedor. O sistema atualiza o total pago, o saldo e a situação do participante.

Uma competência só pode ser encerrada quando todos os participantes estiverem quitados. Utilize a consulta da competência para conferir os valores antes de encerrar.

## 7. WhatsApp e grupos

### 7.1 Conexão

Acesse **WhatsApp → Conexão WhatsApp**.

- **Atualizar status:** consulta a conexão atual.
- **Gerar QR Code / Parear WhatsApp:** inicia o pareamento.
- **Reiniciar instância:** solicita o reinício da instância na Evolution API.
- **Desconectar WhatsApp:** encerra a sessão, sem excluir a instância.
- **Retomar disparos:** libera os disparos depois que a conexão estiver restabelecida.

Se a conexão cair, os disparos automáticos são pausados. Reconectar o WhatsApp não libera os envios automaticamente: confira o status e utilize **Retomar disparos** quando estiver pronto. Mensagens antigas não são disparadas retroativamente.

### 7.2 Localizar grupo e importar integrantes

Acesse **WhatsApp → Buscar grupos / importar integrantes**.

1. Atualize a lista de grupos.
2. Pesquise pelo nome ou identificador.
3. Selecione o grupo que representa a conta compartilhada.
4. Defina-o como grupo padrão.
5. Liste os integrantes.
6. Marque somente os contatos desejados e importe.

O grupo padrão é utilizado pelas operações de mensagens coletivas. Antes de enviar, confira se o grupo selecionado corresponde à conta compartilhada desta planilha.

### 7.3 Administrar grupo

Acesse **WhatsApp → Administrar grupos** para alterar nome, descrição e imagem, consultar/copiar o link de convite ou revogar o link anterior. Essas operações alteram o grupo real no WhatsApp.

### 7.4 Gestão de participantes

Acesse **WhatsApp → Gerenciar participantes do rateio** para comparar contatos cadastrados com integrantes do grupo, validar números, adicionar ou remover integrantes e enviar convite individual.

A sincronização é comparativa. Ela não altera automaticamente o cadastro financeiro. Remover alguém do grupo não apaga pagamentos, dívidas ou competências anteriores. A inclusão ou remoção no WhatsApp não habilita nem desabilita automaticamente as opções Rateio e Cobrar.

## 8. Central de mensagens

Acesse **WhatsApp → Central de mensagens**.

Os tipos disponíveis incluem cobranças individuais, mensagens individuais, mensagens no grupo, mensagens baseadas em modelos, enquetes e mensagens com menções.

### 8.1 Envio seguro

1. Escolha o tipo de envio.
2. Informe a competência, o modelo, o grupo ou os destinatários solicitados pelo formulário.
3. Gere a prévia.
4. Confira destinatários, conteúdo, etapas e grupo.
5. Confirme o envio.
6. Consulte o resultado e o histórico.

A prévia não envia mensagens. O envio só acontece depois da confirmação.

### 8.2 Cobranças

As cobranças consideram a competência consolidada, os saldos pendentes e as opções de elegibilidade do contato. Confira se o contato está ativo, habilitado para cobrança e se a linha de pagamento está marcada para cobrar.

### 8.3 Modelos de mensagens

Acesse **Configurações → Modelos de mensagens**. Um modelo pode ter etapas ordenadas. A ordem determina a sequência de envio.

Variáveis disponíveis nos modelos:

| Variável | Conteúdo |
|---|---|
| `{{nome}}` | Nome do participante (em mensagem individual/cobrança). |
| `{{conta}}` | Descrição da conta compartilhada. |
| `{{competencia}}` | Competência do rateio. |
| `{{valor_total}}` | Valor total consolidado. |
| `{{valor_cota}}` | Valor da cota ou faixa de cotas. |
| `{{vencimento}}` | Data de vencimento. |
| `{{pix}}` | Chave PIX configurada. |
| `{{beneficiario}}` | Beneficiário PIX configurado. |
| `{{participantes}}` | Quantidade de participantes da competência. |
| `{{valor_recebido}}` | Total recebido. |
| `{{valor_pendente}}` | Total pendente. |
| `{{quantidade_pendentes}}` | Quantidade de participantes ainda não quitados. |
| `{{saldo_devedor}}` | Saldo individual do destinatário. |

Uma variável sem valor configurado impede a geração da prévia. Complete as configurações ou ajuste o modelo.

### 8.4 Enquetes

A Central de Mensagens permite duas origens:

- **Modelo salvo:** selecione um modelo cadastrado e ajuste a pergunta/opções para aquele envio, sem alterar o modelo original.
- **Texto livre:** escreva uma pergunta e informe as opções sem precisar cadastrar um modelo.

Confira pergunta, opções e quantidade máxima de escolhas antes de gerar a prévia e enviar ao grupo padrão.

Os votos são respondidos no WhatsApp. A aplicação envia a enquete, mas não transforma votos em alterações automáticas do rateio.

### 8.5 Menções

Na modalidade de mensagem com menções, consulte os integrantes do grupo, pesquise e selecione explicitamente quem será mencionado. Identidades não confirmadas não devem ser selecionadas. Confira a prévia antes do envio.

## 9. Agendamentos automáticos

Acesse **Agendamentos → Central de agendamentos**.

1. Cadastre um agendamento com nome, tipo de envio, periodicidade, data e horário.
2. Preencha os campos específicos do tipo escolhido, como competência, contato, modelo ou texto.
3. Salve e confira o agendamento na lista.
4. Ative o motor automático quando estiver pronto para permitir os disparos.

O motor verifica os agendamentos a cada cinco minutos. Os horários programados devem ser futuros. O histórico de execuções permite acompanhar o resultado de cada ocorrência.

Desative o motor para interromper novos disparos automáticos sem apagar os cadastros. Se o WhatsApp ficar desconectado, a aplicação pausa os disparos. Após reconectar, revise a situação e retome manualmente.

## 10. Dashboard e histórico

O Dashboard apresenta indicadores da competência consolidada, recebimentos, pendências, mensagens e próximos agendamentos. Utilize **Atualizar indicadores** para atualizar os dados exibidos.

Acesse **Agendamentos → Histórico de execuções** para pesquisar ocorrências automáticas, verificar situações e consultar detalhes de processamento.

O histórico de mensagens registra as tentativas e resultados dos envios. Não apague ou edite manualmente esses registros: eles ajudam a evitar duplicidades e a entender o que aconteceu em cada operação.

## 11. Backup e diagnóstico

### Backup completo da planilha

Acesse **Gestor de Rateio → Criar backup completo da planilha**. A aplicação cria um novo arquivo Google Sheets no Google Drive e apresenta o link da cópia.

O backup copia as guias e seus dados/estrutura. Não copia o projeto Apps Script, as propriedades do projeto, a API Key, os acionadores nem a autenticação CLASP. Mantenha também uma cópia local da pasta do projeto.

Não restaure uma cópia antiga por cima da planilha atual sem comparar os dados: isso pode eliminar pagamentos ou competências mais recentes. Para recuperar informação, faça primeiro um backup do estado atual e restaure somente o que for necessário.

### Diagnóstico completo

Acesse **Gestor de Rateio → Diagnóstico completo**. O diagnóstico é somente de leitura e não envia mensagens nem altera a planilha. Ele verifica estrutura, integridade financeira, contatos, modelos, agendamentos, histórico, configuração da Evolution, acionador e formulários.

- **OK:** verificação concluída sem inconsistência identificada.
- **ATENÇÃO:** item que exige conferência ou configuração.
- **ERRO:** inconsistência que deve ser corrigida antes de utilizar a área afetada.

## 12. Boas práticas

- Utilize uma planilha por conta compartilhada.
- Faça backup antes de atualizações e após mudanças importantes.
- Utilize os formulários para alterar cadastros e configurações.
- Não altere manualmente o ledger, as linhas consolidadas de pagamentos, os históricos ou as colunas técnicas.
- Confira competência, grupo padrão, destinatários e prévia antes de enviar mensagens.
- Não habilite Cobrar para um contato sem confirmar o número e a autorização para receber cobranças.
- Não confunda integrante do grupo com participante elegível para o rateio.
- Não considere um comprovante recebido como confirmação bancária de pagamento sem conferência.
- Mantenha o acesso de edição à planilha e ao projeto Apps Script restrito a pessoas responsáveis.

## 13. Solução de problemas

| Problema | O que conferir |
|---|---|
| Menu Gestor de Rateio não aparece | Recarregue a planilha e confirme que o Apps Script está vinculado a ela. |
| Formulário não abre | Execute **Diagnóstico completo** e confira a seção Formulários. |
| Configuração Evolution falha | Confira URL HTTPS, instância, API Key e conectividade do servidor. |
| Nenhum grupo aparece | Atualize a lista e confirme que a instância está conectada. |
| Contato não entra no rateio | Confira Ativo e Rateio no cadastro antes de consolidar a competência. |
| Contato não recebe cobrança | Confira Ativo, Cobrar, elegibilidade na competência e a opção de cobrança da linha de pagamento. |
| Envio está pausado | Confira a conexão e autorize **Retomar disparos** depois de reconectar. |
| Agendamento não executa | Confira se o motor está ativo, a data/hora programada é futura e o acionador está ativo para a conta responsável. |
| Backup aparece como INCOMPLETO | Não use essa cópia. Confira o Google Drive e execute novo backup somente após identificar a falha. |
| CLASP não publica | Confira login, Script ID, manifesto `appsscript.json` e o resultado de `node testes.js`. |

Em caso de erro, registre a mensagem completa, a versão do Gestor de Rateio e a operação executada. Nunca compartilhe API Key, QR Code ou códigos de pareamento.
