/** Gestor de Rateio 2.0.7 — script vinculado ao Google Sheets. */
const GR = Object.freeze({version:'2.0.7', tz:'America/Sao_Paulo', rateio:'Rateio', contatos:'Contatos', pagamentos:'Pagamentos', ledger:19, money:'"R$" #,##0.00'});
const HEAD = {
  Contatos:['ID','Nome','Telefone','Ativo','Rateio','Cobrar','Observação'],
  Pagamentos:['Competência','ID do contato','Participante','Telefone','Valor da cota','Valor pago','Pago','Data do pagamento','Saldo devedor','Última cobrança','Quantidade de cobranças','Cobrar'],
  'Configurações':['Configuração','Valor','Descrição'],
  'Mensagens e agendamentos':['ID','Ativo','Destino','Modelo','Periodicidade','Data inicial','Hora','Próxima execução','Última execução','Situação'],
  'Modelos de mensagens':['ID','Nome','Destino','Ordem','Mensagem'],
  'Modelos de enquetes':['ID','Nome','Pergunta','Opções','Máximo de escolhas','Ativo'],
  'Execuções automáticas':['ID','Agendamento','Nome','Horário programado','Competência','Situação','Início','Atualização','Destinatários','Processados','Mensagens aceitas','Ignoradas','Detalhe','Controle'],
  'Auditoria WhatsApp':['Data/Hora','Usuário','Instância','Operação','Alvo','Situação','Detalhe'],
  'Histórico':['Data/Hora','Competência','Destino','Identificador','Tipo','Origem','Situação','ID da mensagem','Conteúdo','Erro']
};
const LEDGER=['Competência','Conta','Vencimento','Valor total','Participantes','Situação','Gerado em','Encerrado em'];
const FORM=['Descrição da conta','Competência (AAAA-MM)','Vencimento','Valor da conta','Valor adicional','Desconto'];
const SUMMARY=['Valor total','Participantes','Cota base','Cotas com + R$ 0,01','Valor recebido','Valor pendente','Pagamentos concluídos','Situação'];

