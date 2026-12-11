// Transporte administrativo com rotas e métodos fixos. Nunca exclui instâncias.
const GR_EVO_ADMIN=Object.freeze({'instance/fetchInstances':'get','instance/connect':'get','instance/restart':'post','instance/logout':'delete','group/findGroupInfos':'get','group/updateGroupSubject':'post','group/updateGroupDescription':'post','group/updateGroupPicture':'post','group/inviteCode':'get','group/revokeInviteCode':'post','chat/whatsappNumbers':'post','group/updateParticipant':'post'});
function evoAdmin_(c,rota,query={},body){
 const method=GR_EVO_ADMIN[rota];if(!Object.prototype.hasOwnProperty.call(GR_EVO_ADMIN,rota))throw Error('Operação não autorizada.');
 const qs=Object.entries(query).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
 const url=c.url+'/'+rota+(rota==='instance/fetchInstances'?'':'/'+encodeURIComponent(c.instancia))+(qs?'?'+qs:'');
 const opts={method,headers:{apikey:c.chave,Accept:'application/json'},muteHttpExceptions:true,followRedirects:false,validateHttpsCertificates:true};if(body!==undefined){opts.contentType='application/json';opts.payload=JSON.stringify(body);}
 let r;try{r=UrlFetchApp.fetch(url,opts);}catch(e){throw Error('Comunicação não confirmada em '+rota+'. Confira o resultado antes de repetir.');}
 // O OpenAPI 2.1.1 documenta PUT; o roteador atual utiliza POST.
 // Só alternar método se a primeira rota foi explicitamente rejeitada, nunca em timeout/5xx.
 if(rota==='instance/restart'&&(r.getResponseCode()===405||r.getResponseCode()===404&&/Cannot POST\s+\/instance\/restart\//i.test(r.getContentText()))){opts.method='put';try{r=UrlFetchApp.fetch(url,opts);}catch(e){throw Error('Comunicação não confirmada em '+rota+'. Confira o resultado antes de repetir.');}}
 const code=r.getResponseCode();if(code<200||code>=300)throw Error('Evolution API — HTTP '+code+' em '+rota+'. Confira permissões, versão e resultado antes de repetir.');
 const txt=r.getContentText();if(!txt.trim()){if(method==='get')throw Error('Resposta vazia em '+rota+'.');return {};}
 let data;try{data=JSON.parse(txt);}catch(e){throw Error('Resposta não reconhecida em '+rota+'. Confira o resultado antes de repetir.');}
 if(data?.error===true||typeof data?.error==='string'&&data.error||Number(data?.status)>=400||data?.success===false||data?.data?.error===true)throw Error('Evolution informou erro em '+rota+'. Confira o resultado.');return data;
}
function adminToken_(c){return hashMsg_([c.url,c.instancia,c.chave]);}
function conferirTokenAdmin_(c,token){if(!token||token!==adminToken_(c))throw Error('Configuração da instância mudou. Atualize o formulário.');}
function fotoHttpsAdmin_(v){const s=text_(v);return /^https:\/\/[^\s<>"'@]+$/i.test(s)&&s.length<=4096?s:'';}
// Auditoria separada de mensagens. Nunca grava token, QR, convite ou corpo da API.
const GR_AUDIT_WA='Auditoria WhatsApp';
function iniciarAuditoriaWA_(c,acao,alvo){const a=aba_(GR_AUDIT_WA);if(!header_(a,1,HEAD[GR_AUDIT_WA]))throw Error('Execute instalarAplicacao para preparar a auditoria.');const row=Math.max(2,a.getLastRow()+1);ensureSize_(a,row,7);let usuario='';try{usuario=Session.getActiveUser().getEmail()||'';}catch(e){}a.getRange(row,1,1,7).setValues([[new Date(),cellText_(usuario),cellText_(c.instancia),cellText_(acao),cellText_(alvo),'Em processamento','']]);SpreadsheetApp.flush();return row;}
function finalizarAuditoriaWA_(row,sit,det){aba_(GR_AUDIT_WA).getRange(row,6,1,2).setValues([[sit,cellText_(det)]]);SpreadsheetApp.flush();}
function auditarWA_(c,acao,alvo,fn){const row=iniciarAuditoriaWA_(c,acao,alvo);let r;try{r=fn();}catch(e){finalizarAuditoriaWA_(row,'Conferir',String(e.message||e).slice(0,300));throw e;}finalizarAuditoriaWA_(row,'Aceito / concluído','');return r;}
