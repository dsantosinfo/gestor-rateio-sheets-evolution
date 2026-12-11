// Central de mensagens: seleção, variáveis, prévia e execução unitária.
function moedaMsg_(cent){return (cent/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
function textoMsg_(v){const s=String(v??'').trim();if(!s||s.length>4096)throw Error('Cada mensagem deve ter de 1 a 4096 caracteres.');return s;}
function renderMsg_(s,vars){return textoMsg_(String(s).replace(/\{\{\s*([^{}]+?)\s*\}\}/g,(_,k)=>{if(!Object.prototype.hasOwnProperty.call(vars,k))throw Error('Variável indisponível: '+k);const v=vars[k];if(v===''||v==null)throw Error('Preencha a variável '+k+' nas configurações.');return String(v);}));}
function modelosMsg_(){return rows_(aba_('Modelos de mensagens'),2,5).filter(x=>text_(x[0])).map(x=>({id:text_(x[0]),nome:text_(x[1]),destino:text_(x[2]),ordem:Number(x[3]),mensagem:String(x[4])}));}
function etapasMsg_(id,destino){const list=modelosMsg_().filter(x=>x.id===id).sort((a,b)=>a.ordem-b.ordem);if(!list.length||list.length>10||list.some(x=>x.destino!==destino||!Number.isSafeInteger(x.ordem)||x.ordem<1)||new Set(list.map(x=>x.ordem)).size!==list.length)throw Error('Modelo inválido: confira destino, etapas (máximo 10) e ordem.');return list;}
function contatosMsg_(){const r=rows_(aba_('Contatos'),2,7).filter(x=>text_(x[0])&&text_(x[1]));if(new Set(r.map(x=>text_(x[0]))).size!==r.length)throw Error('IDs de contatos duplicados.');const items=r.map(x=>({id:text_(x[0]),nome:text_(x[1]),telefone:text_(x[2]),ativo:x[3]===true,cobrar:x[5]===true}));const numeros=items.filter(x=>x.ativo&&x.telefone).map(x=>telefone_(x.telefone));if(new Set(numeros).size!==numeros.length)throw Error('Telefones duplicados entre contatos ativos. Corrija o cadastro antes de enviar.');return items;}
function cobraveisMsg_(p,contatos){const m=new Map(contatos.map(x=>[x.id,x]));return p.flatMap(({v})=>{const c=m.get(text_(v[1])),saldo=saldo_(v[4],v[5]);if(!c||!c.ativo||!c.cobrar||v[11]!==true||!saldo)return [];const numero=telefone_(c.telefone);if(!numero)return [];return [{id:c.id,nome:c.nome,numero,saldo,cota:cents_(v[4],'Cota'),telefoneAnterior:text_(v[3])}];});}
function dadosCompetenciaMsg_(comp){const l=ledger_().find(x=>text_(x.v[0])===comp_(comp));if(!l)throw Error('Competência não consolidada.');const p=payRows_(comp),r=conferir_(l,p);return {l,p,r};}
function dadosCentralMensagens(){return lock_(()=>{const conf=new Map(rows_(aba_('Configurações'),2,3).map(x=>[text_(x[0]),text_(x[1])])),m=modelosMsg_(),modelos=[...new Map(m.map(x=>[x.id,{id:x.id,nome:x.nome,destino:x.destino}])).values()];return {grupo:conf.get('GRUPO_NOME')||conf.get('GRUPO_ID')||'',grupoId:conf.get('GRUPO_ID')||'',competencias:ledger_().map(x=>({comp:text_(x.v[0]),situacao:text_(x.v[5])})).reverse(),modelos,modelosEnquetes:modelosEnquete_().filter(x=>x.ativo),contatos:contatosMsg_().filter(x=>x.ativo&&x.telefone)};});}
function listarDestinatariosCobranca(comp){return lock_(()=>{const d=dadosCompetenciaMsg_(comp);if(d.l.v[5]!=='Em aberto')return [];return cobraveisMsg_(d.p,contatosMsg_());});}
function varsMsg_(d,conf,individual){const {l,p,r}=d,q=p.map(x=>cents_(x.v[4],'Cota')),min=Math.min(...q),max=Math.max(...q),venc=l.v[2];return {conta:text_(l.v[1]),competencia:text_(l.v[0]),valor_total:moedaMsg_(r.total),valor_cota:individual?moedaMsg_(individual.cota):(min===max?moedaMsg_(min):moedaMsg_(min)+' a '+moedaMsg_(max)),vencimento:validDate_(venc)?Utilities.formatDate(venc,GR.tz,'dd/MM/yyyy'):'',pix:conf.get('PIX_CHAVE')||'',beneficiario:conf.get('PIX_BENEFICIARIO')||'',participantes:String(p.length),valor_recebido:moedaMsg_(r.recebido),valor_pendente:moedaMsg_(r.pendente),quantidade_pendentes:String(p.length-r.quitados),...(individual?{nome:individual.nome,saldo_devedor:moedaMsg_(individual.saldo)}:{})};}
function montarPlanoMsg_(req,c,hoje){
  if(modoGrupoAvancado_(req.modo))return montarPlanoGrupoAvancado_(req,c,hoje);
  const modo=text_(req.modo),id=text_(req.id),modelo=text_(req.modelo),comp=text_(req.comp),conf=new Map(rows_(aba_('Configurações'),2,3).map(x=>[text_(x[0]),text_(x[1])])),contatos=contatosMsg_();
  let nome,numero,contato='',etapas,cobranca=false,tipo,competencia='';
  if(modo==='COBRANCA'){
    const d=dadosCompetenciaMsg_(comp);if(d.l.v[5]!=='Em aberto')throw Error('Competência encerrada.');const p=cobraveisMsg_(d.p,contatos).find(x=>x.id===id);if(!p)throw Error('Contato não está mais elegível para cobrança.');
    nome=p.nome;numero=p.numero;contato=p.id;cobranca=true;competencia=comp;tipo=modelo;etapas=etapasMsg_(modelo,'INDIVIDUAL').map(e=>({ordem:e.ordem,texto:renderMsg_(e.mensagem,varsMsg_(d,conf,p))}));
  }else if(modo==='INDIVIDUAL'){
    const p=contatos.find(x=>x.id===id&&x.ativo);if(!p||!telefone_(p.telefone))throw Error('Contato ativo com telefone obrigatório.');nome=p.nome;numero=telefone_(p.telefone);contato=p.id;tipo='Mensagem individual';etapas=[{ordem:1,texto:textoMsg_(req.texto)}];
  }else if(modo==='GRUPO'||modo==='GRUPO_MODELO'){
    numero=grupoId_(c.grupo);if(id!==numero)throw Error('Grupo padrão mudou. Reabra a central.');nome=conf.get('GRUPO_NOME')||numero;tipo='Mensagem no grupo';
    if(modo==='GRUPO_MODELO'){const d=dadosCompetenciaMsg_(comp);competencia=comp;tipo=modelo;etapas=etapasMsg_(modelo,'GRUPO').map(e=>({ordem:e.ordem,texto:renderMsg_(e.mensagem,varsMsg_(d,conf,null))}));}else etapas=[{ordem:1,texto:textoMsg_(req.texto)}];
  }else throw Error('Tipo de envio inválido.');
  const base=[modo,competencia,cobranca?contato:numero,tipo];
  // Modelos: uma sequência por competência/destinatário/modelo/dia. Texto livre: dedupe do conteúdo.
  etapas=etapas.map((e,i)=>{const logica=hashMsg_([...base,e.ordem,...(modo==='INDIVIDUAL'||modo==='GRUPO'?[e.texto]:[])]);return {...e,logica,chave:hashMsg_([logica,hoje]),final:cobranca&&i===etapas.length-1};});
  const plano={modo,comp:competencia,nome,numero,contato,cobranca,tipo,etapas};
  return {...plano,assinatura:hashMsg_([plano,hoje,c.url,c.instancia,hashMsg_(c.chave)])};
}
function hojeMsg_(){return Utilities.formatDate(new Date(),GR.tz,'yyyy-MM-dd');}
function visualizarMensagens(req){return lock_(()=>{
  const c=evoConfigSemLock_(),hoje=hojeMsg_(),hist=historicoMsg_();
  const ids=req.modo==='COBRANCA'?(Array.isArray(req.ids)?[...new Set(req.ids.map(text_))]:[]):[text_(req.id)];
  if(!ids.length||ids.length>100||ids.some(x=>!x))throw Error('Selecione de 1 a 100 destinatários.');
  return ids.map(id=>{const p=montarPlanoMsg_({...req,id},c,hoje);return {id,nome:p.nome,numero:p.numero,assinatura:p.assinatura,etapas:p.etapas.map(e=>({ordem:e.ordem,texto:e.texto,situacao:estadoEtapa_(hist,e)}))};});
});}
function enviarMensagensDestino(req,assinatura){return lock_(()=>{
  const c=evoConfigSemLock_(),p=montarPlanoMsg_(req,c,hojeMsg_());
  if(p.assinatura!==assinatura)throw Error('Dados, configurações ou data mudaram. Gere nova prévia antes de enviar.');
  return executarPlanoMsg_(p,c,'Manual');
});}
// Motor único, invocado somente dentro do bloqueio compartilhado.
function executarPlanoMsg_(p,c,origem){
  let hist=historicoMsg_(),enviadas=0,ignoradas=0;
  // Antes do primeiro POST, bloquear a sequência inteira se houver incerteza conhecida.
  for(const e of p.etapas){const situacao=estadoEtapa_(hist,e);if(situacao.startsWith('Bloqueado'))return {nome:p.nome,situacao,enviadas,ignoradas};}
  for(const e of p.etapas){
    const situacao=estadoEtapa_(hist,e);if(situacao==='Já enviado'){ignoradas++;continue;}
    if(enviadas)Utilities.sleep(2000+Math.floor(Math.random()*3)*1000);
    if(origem==='Agendado'&&pausaWA_()||!conferirConexaoEnvioWA_(c))return {nome:p.nome,situacao:'Pausado — conexão indisponível ou disparos automáticos pausados',enviadas,ignoradas};
    const row=iniciarRegistroMsg_(p,e,origem),r=e.rota?evoEnviarGrupoAvancado_(c,e):evoEnviarTexto_(c,p.numero,e.texto);concluirRegistroMsg_(row,r);
    if(r.situacao!=='Enviado')return {nome:p.nome,situacao:r.situacao+' na etapa '+e.ordem+' — '+r.erro,enviadas,ignoradas};
    enviadas++;
  }
  atualizarIndicadoresCobranca_(p);
  return {nome:p.nome,situacao:'Concluído',enviadas,ignoradas};
}
