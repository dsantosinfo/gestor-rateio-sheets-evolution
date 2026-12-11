// Dashboard: leitura consolidada, sem alteração de dados financeiros ou disparos.
const GR_DASH='Dashboard';
const GR_DASH_MARK='GESTOR DE RATEIO | DASHBOARD';
function mesDash_(comp,delta){const [a,m]=comp_(comp).split('-').map(Number);const d=new Date(Date.UTC(a,m-1+delta,1));return d.toISOString().slice(0,7);}
function financeiroDash_(ledger,pagamentos){
 const porComp=new Map(),res=new Map();
 for(const p of pagamentos){const k=text_(p.v[0]);if(!k){if(p.v.some(v=>v!==''&&v!==null&&v!==false))throw Error('Pagamento sem competência na linha '+p.row+'.');continue;}if(!porComp.has(k))porComp.set(k,[]);porComp.get(k).push(p);}
 for(const l of ledger){const comp=comp_(l.v[0]);if(res.has(comp))throw Error('Competência duplicada: '+comp+'.');const p=porComp.get(comp)||[],r=conferir_(l,p);if(!validDate_(l.v[2]))throw Error('Vencimento inválido em '+comp+'.');if(!['Em aberto','Encerrado'].includes(l.v[5]))throw Error('Situação inválida em '+comp+'.');if(l.v[5]==='Encerrado'&&r.pendente>0)throw Error('Competência encerrada com saldo: '+comp+'.');
 const pendentes=p.map(({v})=>({nome:text_(v[2]),cota:cents_(v[4],'Cota')/100,pago:cents_(v[5],'Pago',true)/100,saldo:saldo_(v[4],v[5])/100,cobrancas:Number(v[10]||0),ultima:validDate_(v[9])?Utilities.formatDate(v[9],GR.tz,'dd/MM/yyyy HH:mm'):''})).filter(x=>x.saldo>0).sort((a,b)=>b.saldo-a.saldo||a.nome.localeCompare(b.nome,'pt-BR'));
 res.set(comp,{comp,conta:text_(l.v[1]),venc:dataISO_(l.v[2]),situacao:l.v[5],total:r.total/100,recebido:r.recebido/100,pendente:r.pendente/100,participantes:p.length,quitados:r.quitados,taxa:r.total?r.recebido/r.total:null,pendentes});}
 for(const k of porComp.keys())if(!res.has(k))throw Error('Pagamentos sem competência consolidada: '+k+'.');return res;
}
function mensagensDash_(historico,comp){const r={enviadas:0,manual:0,agendado:0,outras:0,falhas:0,incertas:0,processando:0,outros:0};if(!comp)return r;for(const {v} of historico){if(text_(v[1])!==comp)continue;switch(v[6]){case 'Enviado':r.enviadas++;if(v[5]==='Manual')r.manual++;else if(v[5]==='Agendado')r.agendado++;else r.outras++;break;case 'Falha':r.falhas++;break;case 'Incerto':r.incertas++;break;case 'Em processamento':r.processando++;break;default:r.outros++;}}return r;}
function montarDashboard_(comp,agora,financeiro,contatos,hist,agendas,execs,motor){
 const meses=[...financeiro.keys()].sort().reverse(),atual=agora.slice(0,7);comp=text_(comp);if(comp&&!financeiro.has(comp))throw Error('Competência não encontrada. Atualize o dashboard.');comp=comp||meses.find(x=>x<=atual)||meses[0]||'';const f=financeiro.get(comp)||null;
 const anchor=comp||atual;const evolucao=Array.from({length:12},(_,i)=>{const m=mesDash_(anchor,i-11),x=financeiro.get(m);return {comp:m,total:x?x.total:null,recebido:x?x.recebido:null,pendente:x?x.pendente:null};});
 const comps=[...financeiro.values()].map(x=>({comp:x.comp,venc:x.venc,situacao:x.situacao})),ids=new Set(execs.map(x=>x.id));const proximos=agendas.filter(a=>a.ativo).map(a=>({nome:a.nome,modo:a.modo,periodo:a.periodo,quando:proximaAg_(a,agora,comps,ids,motor.desde)})).filter(a=>a.quando).sort((a,b)=>a.quando.localeCompare(b.quando));
 return {versao:GR.version,atualizado:agora,comp,competencias:meses.map(k=>({comp:k,conta:financeiro.get(k).conta,situacao:financeiro.get(k).situacao})),financeiro:f?{...f,vencido:f.pendente>0&&f.venc<agora.slice(0,10)}:null,evolucao,operacional:{...mensagensDash_(hist,comp),contatosAtivos:contatos.filter(v=>text_(v[1])&&v[3]===true).length,agendamentosAtivos:agendas.filter(a=>a.ativo).length,motorAtivo:motor.ativo,motorPausa:motor.pausa||'',ultimoMotor:motor.ultimo||'',proximos:proximos.slice(0,10),totalProximos:proximos.length}};
}
function dashboardSemLock_(comp){const financeiro=financeiroDash_(ledger_(),rows_(aba_('Pagamentos'),2,12).map((v,i)=>({v,row:i+2})));return montarDashboard_(comp,agoraAg_(),financeiro,rows_(aba_('Contatos'),2,7),historicoMsg_(),agendaRows_(),execRowsAg_(),motorEstadoAg_());}
function dadosDashboard(comp){return lock_(()=>dashboardSemLock_(comp));}
// Apenas os destinos autorizados são acessíveis por este atalho.
function navegarDashboard(destino){const rotas={rateio:abrirRateio,pagamentos:abrirPagamentos,contatos:abrirContatos,mensagens:abrirMensagens,agendamentos:abrirAgendamentos,configuracoes:abrirConfiguracoes,execucoes:abrirExecucoes};if(!Object.prototype.hasOwnProperty.call(rotas,destino))throw Error('Atalho inválido.');rotas[destino]();}
