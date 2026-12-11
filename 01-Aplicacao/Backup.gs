// Backup não destrutivo da planilha. Não copia propriedades do projeto nem credenciais.
function nomeBackup_(nome, data) {
  const stamp = Utilities.formatDate(data || new Date(), GR.tz, 'yyyyMMdd-HHmmss');
  return String(nome || 'Gestor de Rateio') + ' - Backup v' + GR.version + ' - ' + stamp;
}

function criarBackupArquivo_() {
  const origem = ss_();
  const abasOrigem = origem.getSheets();
  if (!abasOrigem.length) throw Error('A planilha não possui guias para copiar.');

  SpreadsheetApp.flush();
  const nome = nomeBackup_(origem.getName(), new Date());
  const backup = SpreadsheetApp.create(nome);
  const temporaria = backup.getSheets()[0];
  const nomeTemporario = '__GR_BACKUP_TMP_' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);

  try {
    temporaria.setName(nomeTemporario);
    abasOrigem.forEach((aba, i) => {
      const copia = aba.copyTo(backup);
      copia.setName(aba.getName());
      // A posição é controlada pelo objeto Spreadsheet, não pelo objeto Sheet.
      backup.setActiveSheet(copia);
      backup.moveActiveSheet(i + 1);
    });
    backup.deleteSheet(temporaria);
    backup.setSpreadsheetLocale(origem.getSpreadsheetLocale());
    backup.setSpreadsheetTimeZone(origem.getSpreadsheetTimeZone());
    SpreadsheetApp.flush();
    return {
      id: backup.getId(),
      nome: backup.getName(),
      url: backup.getUrl(),
      guias: abasOrigem.length,
      criadoEm: Utilities.formatDate(new Date(), GR.tz, 'dd/MM/yyyy HH:mm:ss')
    };
  } catch (e) {
    // Uma cópia parcial nunca deve parecer um backup válido.
    try { backup.rename('INCOMPLETO - ' + nome); } catch (ignorado) {}
    throw Error('Não foi possível concluir o backup. Uma cópia parcial foi identificada como INCOMPLETO; confira o Google Drive antes de tentar novamente. Detalhe: ' + String(e.message || e).slice(0, 250));
  }
}

function criarBackupSeguranca() {
  return uiExec_(() => {
    const backup = lock_(() => criarBackupArquivo_());
    const ui = SpreadsheetApp.getUi();
    ui.alert(
      'Backup concluído',
      'Foi criada uma cópia da planilha no Google Drive.\n\nNome: ' + backup.nome + '\nGuias copiadas: ' + backup.guias + '\nData: ' + backup.criadoEm + '\n\nAbra o backup por este endereço:\n' + backup.url + '\n\nA cópia não inclui as propriedades do projeto Apps Script, como a API Key da Evolution.',
      ui.ButtonSet.OK
    );
    return backup;
  });
}
