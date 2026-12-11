// Um único acionador autorizado por projeto. Gatilhos antigos não autorizados são inertes.
const GR_MOTOR={uid:'GR_AG_UID',ss:'GR_AG_SS',desde:'GR_AG_DESDE',ultimo:'GR_AG_ULTIMO',erro:'GR_AG_ERRO'};
function motorEstadoAg_(){const p=PropertiesService.getScriptProperties(),uid=p.getProperty(GR_MOTOR.uid),id=p.getProperty(GR_MOTOR.ss);const ativo=!!uid&&id===ss_().getId();return {ativo,pausa:pausaWA_(),desde:ativo?p.getProperty(GR_MOTOR.desde)||'':'',ultimo:p.getProperty(GR_MOTOR.ultimo)||'',erro:p.getProperty(GR_MOTOR.erro)||''};}
function removerGatilhosAg_(){for(const t of ScriptApp.getProjectTriggers())if(t.getHandlerFunction()==='processarAgendamentos')ScriptApp.deleteTrigger(t);}
function ativarMotorAgendamentos(){return lock_(()=>{
 agendaRows_();execRowsAg_();evoConfigSemLock_();const p=PropertiesService.getScriptProperties(),id=ss_().getId(),uid=p.getProperty(GR_MOTOR.uid);
 if(uid&&p.getProperty(GR_MOTOR.ss)===id){if(ScriptApp.getProjectTriggers().some(t=>t.getUniqueId()===uid))return 'Motor já ativo. Nenhum acionador duplicado criado.';throw Error('Motor registrado por outra conta ou acionador removido. Desative o motor e ative novamente com a conta responsável.');}
 removerGatilhosAg_();const t=ScriptApp.newTrigger('processarAgendamentos').timeBased().everyMinutes(5).create();
 p.setProperties({[GR_MOTOR.uid]:t.getUniqueId(),[GR_MOTOR.ss]:id,[GR_MOTOR.desde]:agoraAg_(),[GR_MOTOR.ultimo]:'',[GR_MOTOR.erro]:''});return 'Motor ativado. Verificação a cada 5 minutos; somente horários futuros serão considerados.';
});}
function desativarMotorAgendamentos(){return lock_(()=>{
 const p=PropertiesService.getScriptProperties();p.deleteProperty(GR_MOTOR.uid);p.deleteProperty(GR_MOTOR.desde);removerGatilhosAg_();cancelarExecAgenda_('', 'Motor desativado.');return 'Motor desativado. Nenhum novo disparo automático. Cadastros preservados.';
});}
function eventoAgValido_(e,p){return !!e&&!!e.triggerUid&&String(e.triggerUid)===p.getProperty(GR_MOTOR.uid)&&!!p.getProperty(GR_MOTOR.ss);}
