// Diagnóstico somente de leitura: não altera planilhas, credenciais, acionadores ou mensagens.
function itemDiagnostico_(itens, nivel, area, detalhe) {
  itens.push({ nivel, area, detalhe: String(detalhe || '') });
}

function resumoDiagnostico_(itens) {
  const erros = itens.filter(x => x.nivel === 'ERRO').length;
  const avisos = itens.filter(x => x.nivel === 'ATENÇÃO').length;
  const ok = itens.filter(x => x.nivel === 'OK').length;
  return { status: erros ? 'ERRO' : avisos ? 'ATENÇÃO' : 'OK', erros, avisos, ok, total: itens.length };
}

function textoDiagnostico_(itens, resumo) {
  const linhas = [
    'Gestor de Rateio v' + GR.version + ' — Diagnóstico completo',
    'Resultado: ' + resumo.status + ' | OK: ' + resumo.ok + ' | Atenção: ' + resumo.avisos + ' | Erros: ' + resumo.erros,
    ''
  ];
  itens.forEach(x => linhas.push('[' + x.nivel + '] ' + x.area + ' — ' + x.detalhe));
  if (!itens.length) linhas.push('Nenhuma verificação foi executada.');
  if (linhas.join('\n').length > 7500) {
    while (linhas.join('\n').length > 7200 && linhas.length > 5) linhas.splice(linhas.length - 2, 1);
    linhas.push('Relatório resumido para caber na janela. Consulte o registro de execução para detalhes.');
  }
  return linhas.join('\n');
}

function integridadeFinanceiraDiagnostico_(ledger, pagamentos) {
  const itens = [], porComp = new Map(), porLedger = new Map();
  const add = (nivel, detalhe) => itemDiagnostico_(itens, nivel, 'Integridade financeira', detalhe);

  ledger.forEach(l => {
    const comp = text_(l.v[0]);
    if (!comp) { add('ERRO', 'Registro de competência sem identificador na linha ' + l.row + '.'); return; }
    try { comp_(comp); } catch (e) { add('ERRO', 'Competência inválida na linha ' + l.row + '.'); }
    if (porLedger.has(comp)) add('ERRO', 'Competência duplicada: ' + comp + '.');
    else porLedger.set(comp, l);
    if (!validDate_(l.v[2])) add('ERRO', 'Vencimento inválido na competência ' + comp + '.');
    if (!Number.isSafeInteger(Number(l.v[4])) || Number(l.v[4]) <= 0) add('ERRO', 'Quantidade de participantes inválida na competência ' + comp + '.');
    try { if (cents_(l.v[3], 'Total consolidado') <= 0) add('ERRO', 'Valor total não positivo na competência ' + comp + '.'); } catch (e) { add('ERRO', 'Valor total inválido na competência ' + comp + '.'); }
    if (!['Em aberto', 'Encerrado'].includes(text_(l.v[5]))) add('ERRO', 'Situação inválida na competência ' + comp + '.');
  });

  pagamentos.forEach(p => {
    const comp = text_(p.v[0]);
    const temDados = p.v.some(v => v !== '' && v !== null && v !== false);
    if (!comp) {
      if (temDados) add('ERRO', 'Existe pagamento preenchido sem competência na linha ' + p.row + '.');
      return;
    }
    if (!porLedger.has(comp)) { add('ERRO', 'Pagamento sem competência consolidada na linha ' + p.row + '.'); return; }
    if (!porComp.has(comp)) porComp.set(comp, []);
    porComp.get(comp).push(p);
  });

  porLedger.forEach((l, comp) => {
    const p = porComp.get(comp) || [];
    try {
      const r = conferir_(l, p);
      if (l.v[5] === 'Encerrado' && r.pendente > 0) add('ERRO', 'Competência encerrada com saldo pendente: ' + comp + '.');
    } catch (e) {
      add('ERRO', comp + ': ' + String(e.message || e).slice(0, 180));
    }
  });
  if (!itens.length) add('OK', 'Competências e pagamentos conferem; nenhum registro órfão ou duplicado foi identificado.');
  return itens;
}

function diagnosticarAplicacaoSemLock_() {
  const itens = [], s = ss_();
  const add = (nivel, area, detalhe) => itemDiagnostico_(itens, nivel, area, detalhe);
  add('OK', 'Ambiente', 'Planilha ativa identificada: ' + s.getName() + '.');

  let estruturaCompleta = true;
  Object.entries(HEAD).forEach(([nome, cabecalho]) => {
    const a = s.getSheetByName(nome);
    if (!a) { estruturaCompleta = false; add('ERRO', 'Estrutura', 'Guia obrigatória ausente: ' + nome + '.'); }
    else if (!header_(a, 1, cabecalho)) { estruturaCompleta = false; add('ERRO', 'Estrutura', 'Cabeçalho incompatível na guia ' + nome + '.'); }
    else add('OK', 'Estrutura', 'Guia ' + nome + ' encontrada.');
  });

  const rateio = s.getSheetByName(GR.rateio);
  if (!rateio) { estruturaCompleta = false; add('ERRO', 'Estrutura', 'Guia Rateio ausente.'); }
  else {
    const ok = rateio.getRange('A1').getDisplayValue() === 'GESTOR DE RATEIO' &&
      same_(rateio.getRange('A2:A7').getDisplayValues().flat(), FORM) &&
      same_(rateio.getRange('A9:A16').getDisplayValues().flat(), SUMMARY) &&
      header_(rateio, GR.ledger, LEDGER);
    if (ok) add('OK', 'Estrutura', 'Formulário e ledger da guia Rateio conferem.');
    else { estruturaCompleta = false; add('ERRO', 'Estrutura', 'Marcadores, campos ou cabeçalho do ledger incompatíveis na guia Rateio.'); }
  }

  const dash = s.getSheetByName(GR_DASH);
  if (!dash) add('ATENÇÃO', 'Dashboard', 'Guia Dashboard ausente. Execute instalarAplicacao para recriá-la.');
  else if (dash.getRange('A1').getDisplayValue() !== GR_DASH_MARK) add('ERRO', 'Dashboard', 'A guia Dashboard existe, mas não possui o marcador esperado.');
  else add('OK', 'Dashboard', 'Guia Dashboard identificada.');

  const agenda = s.getSheetByName(GR_AGENDA), hist = s.getSheetByName('Histórico');
  if (agenda && header_(agenda, 1, HEAD[GR_AGENDA]) && same_(agenda.getRange(1, 11, 1, GR_AG_EXT.length).getDisplayValues()[0], GR_AG_EXT)) add('OK', 'Estrutura', 'Colunas adicionais de agendamentos conferem.');
  else add('ERRO', 'Estrutura', 'Colunas adicionais de agendamentos ausentes ou incompatíveis.');
  if (hist && header_(hist, 1, HEAD['Histórico']) && same_(hist.getRange(1, 11, 1, GR_HIST_EXT.length).getDisplayValues()[0], GR_HIST_EXT)) add('OK', 'Estrutura', 'Colunas adicionais do histórico conferem.');
  else add('ERRO', 'Estrutura', 'Colunas adicionais do histórico ausentes ou incompatíveis.');

  if (estruturaCompleta && rateio) {
    try {
      const l = ledger_(), p = rows_(aba_('Pagamentos'), 2, 12).map((v, i) => ({ v, row: i + 2 }));
      const ledgerBruto = rows_(aba_(GR.rateio), GR.ledger + 1, 8);
      ledgerBruto.forEach((v, i) => { if (!text_(v[0]) && v.some(x => x !== '' && x !== null && x !== false)) add('ERRO', 'Integridade financeira', 'Registro de ledger sem competência na linha ' + (GR.ledger + 1 + i) + '.'); });
      integridadeFinanceiraDiagnostico_(l, p).forEach(x => itens.push(x));
    } catch (e) { add('ERRO', 'Integridade financeira', String(e.message || e).slice(0, 250)); }

    try {
      const c = rows_(aba_('Contatos'), 2, 7), ids = new Set();
      c.forEach((v, i) => {
        const id = text_(v[0]), nome = text_(v[1]);
        if (id && ids.has(id)) add('ERRO', 'Contatos', 'ID duplicado na linha ' + (i + 2) + '.');
        if (id) ids.add(id);
        if (nome && !id) add('ATENÇÃO', 'Contatos', 'Contato sem ID na linha ' + (i + 2) + '; o ID será atribuído ao abrir o cadastro.');
      });
      contatos_(false);
      contatosMsg_();
      add('OK', 'Contatos', 'IDs, telefones ativos, elegibilidade e duplicidades conferidos.');
    } catch (e) { add('ERRO', 'Contatos', String(e.message || e).slice(0, 250)); }

    try {
      const modelos = modelosMsg_(), grupos = new Map();
      modelos.forEach(m => { if (!grupos.has(m.id)) grupos.set(m.id, m.destino); });
      grupos.forEach((destino, id) => etapasMsg_(id, destino).forEach(m => textoMsg_(m.mensagem)));
      add('OK', 'Modelos de mensagens', 'Modelos, conteúdo e ordem das etapas conferidos.');
    } catch (e) { add('ERRO', 'Modelos de mensagens', String(e.message || e).slice(0, 250)); }

    try {
      const modelos = modelosEnquete_();
      modelos.forEach(m => validarModeloEnquete_(m));
      add('OK', 'Modelos de enquetes', modelos.length + ' modelo(s) válido(s), incluindo os inativos.');
    } catch (e) { add('ERRO', 'Modelos de enquetes', String(e.message || e).slice(0, 250)); }

    try {
      const agendas = agendaRows_(), execucoes = execRowsAg_();
      const idsAgenda = agendas.map(x => x.id), idsExec = execucoes.map(x => x.id);
      if (new Set(idsAgenda).size !== idsAgenda.length) add('ERRO', 'Agendamentos', 'Existem IDs de agendamento duplicados.');
      else add('OK', 'Agendamentos', agendas.length + ' agendamento(s) identificado(s).');
      if (new Set(idsExec).size !== idsExec.length) add('ERRO', 'Execuções', 'Existem IDs de execução duplicados.');
      else add('OK', 'Execuções', execucoes.length + ' ocorrência(s) identificada(s).');
      agendas.filter(a => a.ativo).forEach(a => {
        try { if (!a.nome || !GR_AG_MODOS.includes(a.modo) || !GR_AG_PERIODOS.includes(a.periodo)) throw Error('Cadastro incompleto.'); diaAg_(a.inicio); horaAg_(a.hora); }
        catch (e) { add('ERRO', 'Agendamentos', 'Agendamento ativo inválido na linha ' + a.row + ': ' + String(e.message || e).slice(0, 100)); }
      });
      const agora = Date.now();
      const antigas = execucoes.filter(x => GR_EXEC_ABERTAS.includes(x.estado) && validDate_(x.v[6]) && agora - x.v[6].getTime() > 30 * 60 * 1000);
      if (antigas.length) add('ATENÇÃO', 'Execuções', antigas.length + ' ocorrência(s) em aberto há mais de 30 minutos; revise o histórico antes de qualquer reprocessamento.');
    } catch (e) { add('ERRO', 'Agendamentos', String(e.message || e).slice(0, 250)); }

    try {
      const h = historicoMsg_(), antigas = h.filter(x => x.v[6] === 'Em processamento' && validDate_(x.v[0]) && Date.now() - x.v[0].getTime() > 30 * 60 * 1000);
      if (antigas.length) add('ATENÇÃO', 'Histórico', antigas.length + ' mensagem(ns) permanecem em processamento há mais de 30 minutos. Confira no WhatsApp antes de qualquer reenvio.');
      else add('OK', 'Histórico', 'Estrutura e estados transacionais conferidos.');
    } catch (e) { add('ERRO', 'Histórico', String(e.message || e).slice(0, 250)); }
  }

  try {
    const conf = new Map(rows_(aba_('Configurações'), 2, 3).map(r => [text_(r[0]), text_(r[1])]));
    const url = (conf.get('EVOLUTION_API_URL') || '').replace(/\/+$/, '');
    const instancia = conf.get('EVOLUTION_INSTANCE') || '';
    const chave = !!PropertiesService.getScriptProperties().getProperty('EVOLUTION_API_KEY');
    if (!url && !instancia && !chave) add('ATENÇÃO', 'Evolution API', 'Integração ainda não configurada.');
    else {
      if (!/^https:\/\/[^\s?#@]+$/i.test(url)) add('ERRO', 'Evolution API', 'URL base ausente ou inválida; informe HTTPS sem parâmetros.');
      if (!instancia) add('ERRO', 'Evolution API', 'Nome da instância não configurado.');
      if (!chave) add('ERRO', 'Evolution API', 'API Key não encontrada nas propriedades do projeto.');
      if (/^https:\/\/[^\s?#@]+$/i.test(url) && instancia && chave) add('OK', 'Evolution API', 'URL, instância e presença da credencial conferidas; nenhuma chamada externa foi realizada.');
    }
    const grupo = conf.get('GRUPO_ID') || '';
    if (grupo && !/^[\d-]+@g\.us$/.test(grupo)) add('ERRO', 'Evolution API', 'Identificador do grupo padrão inválido.');
    else if (!grupo) add('ATENÇÃO', 'Evolution API', 'Grupo padrão ainda não selecionado.');
  } catch (e) { add('ERRO', 'Configurações', String(e.message || e).slice(0, 250)); }

  try {
    const props = PropertiesService.getScriptProperties(), uid = props.getProperty(GR_MOTOR.uid), id = props.getProperty(GR_MOTOR.ss);
    const triggers = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'processarAgendamentos');
    if (uid && id === s.getId()) {
      if (triggers.some(t => t.getUniqueId() === uid)) add('OK', 'Acionador', 'Motor registrado e acionador visível para a conta atual.');
      else add('ATENÇÃO', 'Acionador', 'Motor registrado, mas o acionador não está visível para esta conta. Pode pertencer a outro usuário ou ter sido removido.');
    } else if (triggers.length) add('ATENÇÃO', 'Acionador', 'Existe acionador de processamento sem vínculo válido; ele será inerte por segurança.');
    else add('OK', 'Acionador', 'Nenhum acionador de processamento ativo.');
  } catch (e) { add('ATENÇÃO', 'Acionador', 'Não foi possível verificar os acionadores com a conta atual.'); }

  try {
    const resultado = diagnosticarFormularios();
    add('OK', 'Formulários', resultado.match(/(\d+\/\d+ formulários renderizados)/)?.[1] || 'Todos os formulários renderizados.');
  } catch (e) { add('ERRO', 'Formulários', String(e.message || e).slice(0, 250)); }

  const resumo = resumoDiagnostico_(itens);
  return { ...resumo, itens, texto: textoDiagnostico_(itens, resumo) };
}

function diagnosticarAplicacao() {
  return uiExec_(() => {
    const resultado = lock_(() => diagnosticarAplicacaoSemLock_());
    const ui = SpreadsheetApp.getUi();
    ui.alert('Diagnóstico completo — ' + GR.version, resultado.texto, ui.ButtonSet.OK);
    return resultado;
  });
}
