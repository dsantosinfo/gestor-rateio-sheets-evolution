// Fila persistente. Sem UI, sem reenvio automático de falhas ou resultados incertos.
const GR_EXEC_ABERTAS=['Na fila','Em andamento','Processando destinatário'];
function execRowsAg_(){const a=aba_(GR_EXEC);if(!header_(a,1,HEAD[GR_EXEC]))throw Error('Execute instalarAplicacao para criar o histórico de execuções.');return rows_(a,2,14).map((v,i)=>({v,row:i+2,id:text_(v[0]),agenda:text_(v[1]),slot:diaHoraAg_(v[3]),comp:text_(v[4]),estado:text_(v[5])})).filter(x=>x.id);}
function statusAgendaAg_(a,s,ultima,prox){const b=aba_(GR_AGENDA);if(prox!==undefined)b.getRange(a.row,8).setValue(prox);if(ultima)b.getRange(a.row,9).setValue(new Date());b.getRange(a.row,10).setValue(s);}
function atualizarExecAg_(j,estado,detalhe){j.v[2]=cellText_(j.v[2]);j.v[5]=estado;j.v[7]=new Date();j.v[12]=cellText_(String(detalhe||'').slice(0,1000));aba_(GR_EXEC).getRange(j.row,1,1,14).setValues([j.v]);SpreadsheetApp.flush();j.estado=estado;}
function cancelarExecAgenda_(id,motivo){for(const j of execRowsAg_())if((!id||j.agenda===id)&&GR_EXEC_ABERTAS.includes(j.estado))atualizarExecAg_(j,j.estado==='Processando destinatário'?'Interrompido — conferir':'Cancelado',motivo);}
function encerrarExecAg_(j,a,estado,detalhe){atualizarExecAg_(j,estado,detalhe);if(a){const b=aba_(GR_AGENDA);if(a.periodo==='UNICO')b.getRange(a.row,2).setValue(false);statusAgendaAg_(a,estado,true,a.periodo==='UNICO'?'':undefined);}}
function destinatariosAg_(a,slot,c){
 if(apiIdentAg_(c)!==a.api)throw Error('URL ou instância mudou. Revise o agendamento.');
 if(a.destino==='GRUPO'){if(grupoId_(c.grupo)!==a.alvo)throw Error('Grupo padrão mudou. Revise o agendamento.');if(a.modo==='GRUPO_MODELO')dadosCompetenciaMsg_(slot.comp);return [{id:a.alvo,numero:a.alvo}];}
 const contatos=contatosMsg_();if(a.modo==='INDIVIDUAL'){const [id,numero]=a.alvo.split('|'),p=contatos.find(x=>x.id===id&&x.ativo&&x.telefone);if(!p||telefone_(p.telefone)!==numero)throw Error('Contato indisponível ou telefone alterado. Revise o agendamento.');return [{id,numero}];}
 const l=ledger_().find(x=>text_(x.v[0])===slot.comp);if(!l)return [];const d=dadosCompetenciaMsg_(slot.comp);if(d.l.v[5]!=='Em aberto')return [];
 const ids=cobraveisMsg_(d.p,contatos).map(x=>({id:x.id,numero:x.numero}));if(ids.length>100)throw Error('Limite de 100 destinatários por execução automática.');return ids;
}
function criarExecAg_(a,slot){
 const id=slotIdAg_(a,slot.slot,slot.comp),s=aba_(GR_EXEC),row=Math.max(2,s.getLastRow()+1);ensureSize_(s,row,14);
 // Grava a ocorrência ANTES de preparar os destinatários. Se houver interrupção, não recria.
 const j={row,id,agenda:a.id,slot:slot.slot,comp:slot.comp,estado:'Processando destinatário',v:[id,a.id,cellText_(a.nome),slot.slot,slot.comp,'Processando destinatário',new Date(),new Date(),0,0,0,0,'Preparando ocorrência','']};
 atualizarExecAg_(j,'Processando destinatário','Preparando ocorrência');
 try{
  const c=evoConfigSemLock_(),ids=destinatariosAg_(a,slot,c);
  j.v[8]=ids.length;j.v[13]=JSON.stringify({rev:a.rev,ids});
  if(!ids.length){encerrarExecAg_(j,a,'Sem destinatários','Nenhuma competência aberta ou participante elegível.');return;}
  atualizarExecAg_(j,'Na fila','Ocorrência preparada.');statusAgendaAg_(a,'Na fila',false);
 }catch(e){encerrarExecAg_(j,a,'Falha de preparação',e.message);}
}
function processarDestAg_(j,a,agora){
 if(j.estado==='Processando destinatário'){encerrarExecAg_(j,a,'Interrompido — conferir','Uma execução anterior não concluiu o registro. Confira o histórico de mensagens; não haverá reenvio automático.');return;}
 if(!a||!a.ativo){encerrarExecAg_(j,null,'Cancelado','Agendamento não está ativo.');return;}
 if(j.slot.slice(0,10)!==agora.slice(0,10)){encerrarExecAg_(j,a,'Janela expirada','A ocorrência não será retomada em outro dia.');return;}
 let plano;
 try{plano=JSON.parse(j.v[13]);if(plano.rev!==a.rev||!Array.isArray(plano.ids)||plano.ids.length!==Number(j.v[8]))throw Error('Cadastro ou controle da execução alterado.');}catch(e){encerrarExecAg_(j,a,'Falha de controle','Controle da fila incompatível.');return;}
 const i=Number(j.v[9]),dest=plano.ids[i];if(!dest){encerrarExecAg_(j,a,'Concluído','Fila concluída.');return;}
 try{
  const c=evoConfigSemLock_();if(apiIdentAg_(c)!==a.api)throw Error('URL ou instância mudou. Revise o agendamento.');if(a.destino==='GRUPO'&&grupoId_(c.grupo)!==a.alvo)throw Error('Grupo padrão mudou. Revise o agendamento.');
  if(a.modo==='COBRANCA'){
   const d=dadosCompetenciaMsg_(j.comp),atual=d.l.v[5]==='Em aberto'?cobraveisMsg_(d.p,contatosMsg_()).find(x=>x.id===dest.id&&x.numero===dest.numero):null;
   if(!atual){j.v[9]=i+1;j.v[11]=Number(j.v[11])+1;if(i+1===plano.ids.length)encerrarExecAg_(j,a,'Concluído','Destinatário não está mais elegível.');else atualizarExecAg_(j,'Em andamento','Destinatário não está mais elegível.');return;}
  }
  const p=montarPlanoMsg_({modo:a.modo,id:dest.id,modelo:a.modelo,comp:j.comp,texto:a.texto},c,j.slot.slice(0,10));if(p.numero!==dest.numero)throw Error('Telefone alterado após a criação da fila.');
  // Registro persistente antes de iniciar o motor homologado.
  atualizarExecAg_(j,'Processando destinatário','Processando destinatário '+(i+1)+' de '+plano.ids.length+'.');
  const r=executarPlanoMsg_(p,c,'Agendado');j.v[10]=Number(j.v[10])+r.enviadas;j.v[9]=i+1;
  if(r.situacao!=='Concluído'){encerrarExecAg_(j,a,'Atenção — envio interrompido',r.situacao);return;}
  if(!r.enviadas)j.v[11]=Number(j.v[11])+1;
  if(i+1===plano.ids.length)encerrarExecAg_(j,a,'Concluído','Ocorrência processada.');else atualizarExecAg_(j,'Em andamento','Processados '+(i+1)+' de '+plano.ids.length+'.');
 }catch(e){encerrarExecAg_(j,a,j.estado==='Processando destinatário'?'Interrompido — conferir':'Falha de preparação',e.message);}
}
function cicloAg_(agora,corte){
 const agendas=agendaRows_(),map=new Map(agendas.map(a=>[a.id,a])),jobs=execRowsAg_(),ids=new Set(jobs.map(j=>j.id));
 const pendente=jobs.find(j=>GR_EXEC_ABERTAS.includes(j.estado));if(pendente){processarDestAg_(pendente,map.get(pendente.agenda),agora);return true;}
 const comps=competenciasAg_(),dia=agora.slice(0,10);
 for(const a of agendas){if(!a.ativo||!GR_AG_PERIODOS.includes(a.periodo)||!GR_AG_MODOS.includes(a.modo))continue;
  const limite=[a.desde,corte].sort().pop();
  const slot=slotsAgDia_(a,dia,comps).find(x=>x.slot>limite&&x.slot<=agora&&!ids.has(slotIdAg_(a,x.slot,x.comp)));
  if(slot){criarExecAg_(a,slot);return true;}
  if(a.periodo==='UNICO'&&(a.inicio+'T'+a.hora<dia||a.inicio+'T'+a.hora<=limite)){aba_(GR_AGENDA).getRange(a.row,2).setValue(false);statusAgendaAg_(a,'Janela expirada',false,'');continue;}
  const next=proximaAg_(a,agora,comps,ids,corte);if(next!==a.proxima)aba_(GR_AGENDA).getRange(a.row,8).setValue(next);
 }
 return false;
}
function processarAgendamentos(e){
 const p=PropertiesService.getScriptProperties();if(!eventoAgValido_(e,p))return;
 const inicio=Date.now();try{
  GR_PLANILHA_EXECUCAO=SpreadsheetApp.openById(p.getProperty(GR_MOTOR.ss));
  for(let i=0;i<5&&Date.now()-inicio<65000;i++){
   const mais=lock_(()=>{if(!eventoAgValido_(e,p)||p.getProperty(GR_MOTOR.ss)!==ss_().getId())return false;if(!monitorarWA_())return false;const agora=agoraAg_(),r=cicloAg_(agora,p.getProperty(GR_MOTOR.desde)||'');p.setProperties({[GR_MOTOR.ultimo]:agora,[GR_MOTOR.erro]:''});return r;});
   if(!mais)break;
  }
 }catch(e){p.setProperty(GR_MOTOR.erro,'Falha no processamento: '+String(e.message||e).slice(0,300));console.error('Gestor de Rateio: falha no motor de agendamentos.');throw e;}finally{GR_PLANILHA_EXECUCAO=null;}
}
function consultarExecucoesAutomaticas(){return lock_(()=>({motor:motorEstadoAg_(),execucoes:execRowsAg_().slice(-100).reverse().map(j=>({id:j.id,nome:text_(j.v[2]),slot:j.slot,comp:j.comp,estado:j.estado,atualizacao:diaHoraAg_(j.v[7]),total:Number(j.v[8]),processados:Number(j.v[9]),enviadas:Number(j.v[10]),ignorados:Number(j.v[11]),detalhe:text_(j.v[12])}))}));}
