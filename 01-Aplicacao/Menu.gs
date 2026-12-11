function onOpen(){
 const ui=SpreadsheetApp.getUi();
 ui.createMenu('Gestor de Rateio')
 .addItem('Dashboard','abrirDashboard')
 .addItem('Consultar guia Dashboard','abrirGuiaDashboard')
 .addSeparator()
 .addSubMenu(ui.createMenu('Financeiro').addItem('Configurar / gerar rateio','abrirRateio').addItem('Registrar pagamento','abrirPagamentos').addItem('Atualizar resumo','atualizarRateio'))
 .addItem('Gerenciar contatos','abrirContatos')
 .addSubMenu(ui.createMenu('WhatsApp').addItem('Conexão WhatsApp','abrirConexaoWhatsApp').addItem('Buscar grupos / importar integrantes','abrirGrupos').addItem('Administrar grupos','abrirAdministracaoGrupos').addItem('Gerenciar participantes do rateio','abrirParticipantes').addItem('Central de mensagens','abrirMensagens'))
 .addSubMenu(ui.createMenu('Agendamentos').addItem('Central de agendamentos','abrirAgendamentos').addItem('Histórico de execuções','abrirExecucoes'))
 .addSubMenu(ui.createMenu('Configurações').addItem('Dados da conta e Evolution API','abrirConfiguracoes').addItem('Modelos de mensagens','abrirModelos').addItem('Modelos de enquetes','abrirModelosEnquetes').addItem('Reaplicar proteção das guias','reaplicarProtecao'))
 .addSeparator()
 .addItem('Criar backup completo da planilha','criarBackupSeguranca')
 .addItem('Diagnóstico completo','diagnosticarAplicacao')
 .addItem('Instalar / atualizar estrutura','instalarAplicacao')
 .addItem('Sobre','sobreAplicacao').addToUi();
}
function sobreAplicacao(){SpreadsheetApp.getUi().alert('Gestor de Rateio '+GR.version+' — controle financeiro, WhatsApp, automações, backup e diagnóstico.');}
function abrirRateio(){dialogo_('FormRateio','Rateio',680,650);}
function abrirContatos(){dialogo_('FormContatos','Contatos',720,620);}
function abrirPagamentos(){dialogo_('FormPagamentos','Pagamentos',680,590);}
function abrirConfiguracoes(){dialogo_('FormConfiguracoes','Configurações',650,650);}
function abrirModelos(){dialogo_('FormModelos','Modelos de mensagens',700,620);}
function abrirModelosEnquetes(){dialogo_('FormModelosEnquetes','Modelos de enquetes',760,740);}
function dialogo_(arquivo,titulo,w,h){
 const output=renderizarFormulario_(arquivo).setWidth(w).setHeight(h);
 SpreadsheetApp.getUi().showModalDialog(output,titulo);
}

function abrirGrupos(){dialogo_('FormGrupos','Grupos do WhatsApp',850,680);}

function abrirMensagens(){dialogo_('FormMensagens','Central de mensagens',880,720);}

function abrirAgendamentos(){dialogo_('FormAgendamentos','Central de agendamentos',880,720);}
function abrirExecucoes(){dialogo_('FormExecucoes','Execuções automáticas',880,680);}

function abrirDashboard(){dialogo_('FormDashboard','Dashboard financeiro',960,740);}

function abrirConexaoWhatsApp(){dialogo_('FormConexaoWhatsApp','Conexão WhatsApp',650,680);}
function abrirAdministracaoGrupos(){dialogo_('FormAdministracaoGrupos','Administrar grupos',850,720);}

function abrirParticipantes(){dialogo_('FormParticipantes','Gestão de participantes',920,720);}
