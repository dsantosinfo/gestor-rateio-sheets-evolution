// Carregamento e diagnóstico dos formulários, sem acesso aos dados da planilha.
const GR_FORMULARIOS = Object.freeze([
  'FormRateio', 'FormContatos', 'FormPagamentos', 'FormConfiguracoes', 'FormModelos', 'FormModelosEnquetes', 'FormGrupos', 'FormMensagens', 'FormAgendamentos', 'FormExecucoes', 'FormDashboard', 'FormConexaoWhatsApp', 'FormAdministracaoGrupos', 'FormParticipantes'
]);
const GR_MARCADOR = '<!-- GR_COMPONENTES -->';

function lerHtmlBruto_(nome) {
  try {
    return HtmlService.createTemplateFromFile(nome).getRawContent();
  } catch (e) {
    // Evita reproduzir o código-fonte inteiro no alerta do usuário.
    throw Error('Não foi possível ler '+nome+'.html. Confira o conteúdo e o tipo do arquivo no projeto Apps Script.');
  }
}

function montarHtmlFormulario_(nome) {
  if (!GR_FORMULARIOS.includes(nome)) throw Error('Formulário desconhecido: '+nome);
  const pagina = lerHtmlBruto_(nome);
  if (typeof pagina !== 'string' || !/^\s*<!doctype\s+html\s*>/i.test(pagina) ||
      !/<head\b[^>]*>/i.test(pagina) || !/<body\b[^>]*>/i.test(pagina) ||
      !/<\/html>\s*$/i.test(pagina) || pagina.split(GR_MARCADOR).length !== 2 ||
      /<\?/.test(pagina)) {
    throw Error('Conteúdo incorreto em '+nome+'.html: esperado um documento HTML com o marcador GR_COMPONENTES. Confira a sincronização.');
  }
  const base = lerHtmlBruto_('GRComponentes');
  if (typeof base !== 'string' || !/^\s*<!-- GR_COMPONENTES_V1 -->\s*<style>/i.test(base) ||
      !/<\/style>\s*<script>/i.test(base) || !/<\/script>\s*$/i.test(base) || /<\?/.test(base)) {
    throw Error('Conteúdo incorreto em GRComponentes.html: esperado o componente CSS/JavaScript compartilhado. Confira a sincronização.');
  }
  // Apenas fontes locais confiáveis, sem interpolar dados de usuários.
  return pagina.replace(GR_MARCADOR, () => base);
}

function renderizarFormulario_(nome) {
  const html = montarHtmlFormulario_(nome);
  try {
    return HtmlService.createHtmlOutput(html);
  } catch(e) {
    throw Error('O serviço HTML rejeitou a página montada: '+nome+'.html. Execute diagnosticarFormularios e confira os arquivos remotos.');
  }
}

function diagnosticarFormularios() {
  const falhas = [];
  const linhas = ['Gestor de Rateio '+GR.version+' — diagnóstico HTML'];
  for (const nome of GR_FORMULARIOS) {
    try {
      const output = renderizarFormulario_(nome);
      if (!output.getContent()) throw Error('Resultado HTML vazio.');
      linhas.push('OK — '+nome+'.html');
    } catch(e) {
      falhas.push(nome);
      linhas.push('ERRO — '+nome+': '+e.message);
    }
  }
  linhas.push((GR_FORMULARIOS.length-falhas.length)+'/'+GR_FORMULARIOS.length+' formulários renderizados.');
  const relatorio = linhas.join('\n');
  console.log(relatorio);
  if (falhas.length) throw Error('Diagnóstico com falhas: '+falhas.join(', ')+'. Consulte o registro de execução.');
  return relatorio;
}
