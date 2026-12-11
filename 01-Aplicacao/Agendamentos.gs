// Cadastro e calendário. Datas locais ISO, sem dependência do fuso do projeto.
const GR_AGENDA='Mensagens e agendamentos';
const GR_EXEC='Execuções automáticas';
const GR_AG_EXT=['Nome','Modo','Competência fixa','Deslocamento (dias)','Texto','Destinatário fixo','Ativado em','Identidade da API','Revisão'];
const GR_AG_PERIODOS=['UNICO','DIARIO','SEMANAL','MENSAL','ANUAL','VENCIMENTO'];
const GR_AG_MODOS=['COBRANCA','INDIVIDUAL','GRUPO','GRUPO_MODELO'];
function prepararAgendamentos_(){
 const a=aba_(GR_AGENDA),n=HEAD[GR_AGENDA].length,w=GR_AG_EXT.length;ensureSize_(a,100,n+w);
 const h=a.getRange(1,n+1,1,w).getDisplayValues()[0];
 if(h.every(x=>!x)){
  if(a.getLastRow()>1&&a.getRange(2,n+1,a.getLastRow()-1,w).getDisplayValues().some(r=>r.some(Boolean)))throw Error('Colunas adicionais de agendamentos contêm dados. Faça backup e revise.');
  a.getRange(1,n+1,1,w).setValues([GR_AG_EXT]);
 }else if(!same_(h,GR_AG_EXT))throw Error('Cabeçalhos adicionais de agendamentos incompatíveis.');
 styleHead_(a,1,n+w);a.getRange('A2:A').setNumberFormat('@');a.getRange('C2:H').setNumberFormat('@');a.getRange('I2:I').setNumberFormat('dd/MM/yyyy HH:mm:ss');a.getRange('K2:M').setNumberFormat('@');a.getRange('O2:S').setNumberFormat('@');a.setColumnWidth(11,230);a.setColumnWidth(15,350);a.getRange('O2:O').setWrap(true);
 const e=aba_(GR_EXEC);e.getRange('A2:F').setNumberFormat('@');e.getRange('G2:H').setNumberFormat('dd/MM/yyyy HH:mm:ss');e.getRange('M2:N').setNumberFormat('@');e.setColumnWidth(3,230);e.setColumnWidth(13,380);e.getRange('M2:M').setWrap(true);e.hideColumns(14);
}
function diaAg_(s){s=text_(s);if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Data inicial inválida.');const d=new Date(s+'T00:00:00Z');if(!validDate_(d)||d.toISOString().slice(0,10)!==s||s<'2000-01-01'||s>'2099-12-31')throw Error('Data inválida.');return d;}
function somaDiaAg_(s,n){const d=diaAg_(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function agoraAg_(){return Utilities.formatDate(new Date(),GR.tz,"yyyy-MM-dd'T'HH:mm");}
function diaHoraAg_(v){return validDate_(v)?Utilities.formatDate(v,GR.tz,"yyyy-MM-dd'T'HH:mm"):text_(v);}
function horaAg_(v){const h=validDate_(v)?Utilities.formatDate(v,GR.tz,'HH:mm'):text_(v);if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(h))throw Error('Hora inválida.');return h;}
function calendarioAg_(a,dia){
 if(dia<a.inicio)return false;
 const ini=diaAg_(a.inicio),d=diaAg_(dia),diaMes=Math.min(ini.getUTCDate(),new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate());
 switch(a.periodo){case 'UNICO':return dia===a.inicio;case 'DIARIO':return true;case 'SEMANAL':return d.getUTCDay()===ini.getUTCDay();case 'MENSAL':return d.getUTCDate()===diaMes;case 'ANUAL':return d.getUTCMonth()===ini.getUTCMonth()&&d.getUTCDate()===diaMes;default:return false;}
}
function agendaRows_(){const a=aba_(GR_AGENDA);if(!header_(a,1,HEAD[GR_AGENDA])||!same_(a.getRange(1,11,1,GR_AG_EXT.length).getDisplayValues()[0],GR_AG_EXT))throw Error('Execute instalarAplicacao antes de cadastrar agendamentos.');return rows_(a,2,19).map((v,i)=>({row:i+2,v,id:text_(v[0]),ativo:v[1]===true,destino:text_(v[2]),modelo:text_(v[3]),periodo:text_(v[4]),inicio:validDate_(v[5])?dataISO_(v[5]):text_(v[5]),hora:validDate_(v[6])?Utilities.formatDate(v[6],GR.tz,'HH:mm'):text_(v[6]),proxima:diaHoraAg_(v[7]),ultima:diaHoraAg_(v[8]),situacao:text_(v[9]),nome:text_(v[10]),modo:text_(v[11]),comp:text_(v[12]),offset:Number(v[13]||0),texto:String(v[14]||''),alvo:text_(v[15]),desde:diaHoraAg_(v[16]),api:text_(v[17]),rev:text_(v[18])})).filter(x=>x.id);}
function apiIdentAg_(c){return hashMsg_([c.url,c.instancia]);}
function agendaPublica_(a){const {v,row,api,rev,desde,...safe}=a;return safe;}
function competenciasAg_(){return ledger_().map(x=>({comp:text_(x.v[0]),venc:dataISO_(x.v[2]),situacao:text_(x.v[5]),conta:text_(x.v[1])}));}
function slotIdAg_(a,slot,comp){return hashMsg_([a.id,slot,comp||'']);}
function slotsAgDia_(a,dia,comps){
 if(dia<a.inicio)return [];
 const slot=dia+'T'+a.hora;
 if(a.periodo==='VENCIMENTO')return comps.filter(c=>c.venc&&c.situacao==='Em aberto'&&(!a.comp||a.comp===c.comp)&&somaDiaAg_(c.venc,a.offset)===dia).map(c=>({slot,comp:c.comp}));
 return calendarioAg_(a,dia)?[{slot,comp:['COBRANCA','GRUPO_MODELO'].includes(a.modo)?(a.comp||dia.slice(0,7)):''}]:[];
}
function proximaAg_(a,agora,comps,ids,corte=''){
 if(!a.ativo||!GR_AG_PERIODOS.includes(a.periodo)||!GR_AG_MODOS.includes(a.modo))return '';
 const limite=[agora.slice(0,10),a.desde,corte].sort().pop();
 if(a.periodo==='VENCIMENTO')return comps.filter(c=>c.venc&&c.situacao==='Em aberto'&&(!a.comp||a.comp===c.comp)).map(c=>({slot:somaDiaAg_(c.venc,a.offset)+'T'+a.hora,comp:c.comp})).filter(x=>x.slot.slice(0,10)>=a.inicio&&x.slot>limite&&!ids.has(slotIdAg_(a,x.slot,x.comp))).sort((x,y)=>x.slot.localeCompare(y.slot))[0]?.slot||'';
 let dia=agora.slice(0,10);if(dia<a.inicio)dia=a.inicio;
 for(let i=0;i<=370;i++,dia=somaDiaAg_(dia,1)){if(dia>'2099-12-31')break;const x=slotsAgDia_(a,dia,comps)[0];if(x&&x.slot>limite&&!ids.has(slotIdAg_(a,x.slot,x.comp)))return x.slot;if(a.periodo==='UNICO'&&dia>=a.inicio)break;}
 return '';
}
function validarAgenda_(d,c,comps,contatos){
 const nome=text_(d.nome),modo=text_(d.modo),periodo=text_(d.periodo),inicio=text_(d.inicio),hora=horaAg_(d.hora),comp=text_(d.comp),modelo=text_(d.modelo);diaAg_(inicio);
 if(!nome||nome.length>120||!GR_AG_MODOS.includes(modo)||!GR_AG_PERIODOS.includes(periodo))throw Error('Informe nome, tipo e periodicidade válidos.');
 const modeloModo=['COBRANCA','GRUPO_MODELO'].includes(modo),grupo=['GRUPO','GRUPO_MODELO'].includes(modo),offset=periodo==='VENCIMENTO'?Number(d.offset):0;
 if(periodo==='VENCIMENTO'&&(!modeloModo||d.offset===''||d.offset==null||!Number.isInteger(offset)||Math.abs(offset)>30))throw Error('Lembrete por vencimento exige um modelo e deslocamento entre -30 e 30 dias.');
 if(comp&&(!modeloModo||!comps.some(x=>x.comp===comp_(comp))))throw Error('Competência fixa não encontrada.');
 if(modeloModo)etapasMsg_(modelo,modo==='COBRANCA'?'INDIVIDUAL':'GRUPO');
 const texto=modeloModo?'':textoMsg_(d.texto);let alvo='';
 if(grupo)alvo=grupoId_(c.grupo);
 if(modo==='INDIVIDUAL'){const p=contatos.find(x=>x.id===text_(d.alvo)&&x.ativo&&x.telefone);if(!p)throw Error('Escolha um contato ativo com telefone.');alvo=p.id+'|'+telefone_(p.telefone);}
 return {nome,modo,periodo,inicio,hora,comp:modeloModo?comp:'',modelo:modeloModo?modelo:'',offset,texto,alvo,destino:grupo?'GRUPO':'INDIVIDUAL',api:apiIdentAg_(c)};
}
function dadosAgendamentos(){return lock_(()=>{
 const agendas=agendaRows_(),comps=competenciasAg_(),ids=new Set(execRowsAg_().map(x=>x.id)),agora=agoraAg_(),motor=motorEstadoAg_();
 const conf=new Map(rows_(aba_('Configurações'),2,3).map(x=>[text_(x[0]),text_(x[1])]));
 return {motor,agora,agendas:agendas.map(a=>({...agendaPublica_(a),proxima:proximaAg_(a,agora,comps,ids,motor.desde)})),competencias:comps,modelos:[...new Map(modelosMsg_().map(x=>[x.id,{id:x.id,nome:x.nome,destino:x.destino}])).values()],contatos:contatosMsg_().filter(x=>x.ativo&&x.telefone).map(x=>({id:x.id,nome:x.nome,telefone:x.telefone})),grupo:conf.get('GRUPO_NOME')||conf.get('GRUPO_ID')||'',grupoId:conf.get('GRUPO_ID')||''};
});}
function salvarAgendamento(d){return lock_(()=>{
 const lista=agendaRows_(),id=text_(d.id),old=id?lista.find(x=>x.id===id):null;if(id&&!old)throw Error('Agendamento não encontrado.');if(old?.situacao==='Cancelado')throw Error('Agendamento cancelado não pode ser alterado. Crie outro.');
 const comps=competenciasAg_(),c=evoConfigSemLock_(),a=validarAgenda_(d,c,comps,contatosMsg_()),agora=agoraAg_(),ativo=d.ativo===true;
 if(ativo&&a.periodo==='UNICO'&&a.inicio+'T'+a.hora<=agora)throw Error('Agendamento único ativo exige data e hora futuras.');
 if(old)cancelarExecAgenda_(old.id,'Agendamento alterado.');
 const item={...a,id:old?.id||Utilities.getUuid(),ativo,desde:agora,rev:Utilities.getUuid()};
 const proxima=proximaAg_(item,agora,comps,new Set(execRowsAg_().map(x=>x.id)),motorEstadoAg_().desde);
 const v=[item.id,ativo,item.destino,item.modelo,item.periodo,item.inicio,item.hora,proxima,old?.v[8]||'',ativo?'Ativo':'Desativado',cellText_(item.nome),item.modo,item.comp,item.offset,cellText_(item.texto),item.alvo,item.desde,item.api,item.rev];
 const sheet=aba_(GR_AGENDA);if(old)sheet.getRange(old.row,1,1,19).setValues([v]);else append_(sheet,[v],2);
 return 'Agendamento salvo. '+(ativo?'A execução depende da ativação do motor.':'Nenhum envio automático habilitado neste cadastro.');
});}
function alterarEstadoAgendamento(id,acao){return lock_(()=>{
 const a=agendaRows_().find(x=>x.id===text_(id));if(!a||a.situacao==='Cancelado')throw Error('Agendamento indisponível.');if(!['DESATIVAR','CANCELAR'].includes(acao))throw Error('Ação inválida. Para ativar, edite e salve o cadastro.');
 cancelarExecAgenda_(a.id,acao==='CANCELAR'?'Agendamento cancelado.':'Agendamento desativado.');const s=aba_(GR_AGENDA);s.getRange(a.row,2).setValue(false);s.getRange(a.row,8).clearContent();s.getRange(a.row,10).setValue(acao==='CANCELAR'?'Cancelado':'Desativado');return 'Agendamento '+(acao==='CANCELAR'?'cancelado.':'desativado.');
});}
