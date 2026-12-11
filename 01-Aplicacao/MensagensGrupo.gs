// v1.7.1 — modelos editáveis e enquetes livres, além de menções manuais.
function modoGrupoAvancado_(m){return ['GRUPO_ENQUETE','GRUPO_MENCAO'].includes(m);}
function enqueteGrupo_(req){
  const name=String(req.pergunta??'').trim();
  if(!name||name.length>255)throw Error('Informe uma pergunta de até 255 caracteres.');
  if(!Array.isArray(req.opcoes)||req.opcoes.length<2||req.opcoes.length>12)throw Error('Informe de 2 a 12 opções.');
  const values=req.opcoes.map(v=>String(v??'').trim());
  if(values.some(v=>!v||v.length>100))throw Error('Cada opção deve conter de 1 a 100 caracteres.');
  if(new Set(values.map(v=>v.normalize('NFC').toLocaleLowerCase('pt-BR'))).size!==values.length)throw Error('As opções da enquete não podem ser repetidas.');
  const selectableCount=Number(req.limite);
  if(!Number.isInteger(selectableCount)||selectableCount<1||selectableCount>values.length)throw Error('Quantidade de escolhas inválida.');
  return {name,values,selectableCount};
}
function membrosMencao_(membros){
  const tels=new Map();for(const m of membros)if(/^55\d{10,11}$/.test(m.telefone||''))tels.set(m.telefone,(tels.get(m.telefone)||0)+1);
  return membros.map(m=>({id:m.id,nome:m.nome||m.telefone||m.id,telefone:m.telefone||'',elegivel:tels.get(m.telefone)===1}));
}
function listarMembrosMencao(id){return lock_(()=>{
  const c=evoConfigSemLock_();if(grupoId_(id)!==c.grupo)throw Error('Grupo padrão alterado. Atualize os dados.');
  exigirConexaoParticipantes_(c);return membrosMencao_(membrosEvolution_(c,id));
});}
function montarPlanoGrupoAvancado_(req,c,hoje){
  const modo=text_(req.modo),numero=grupoId_(c.grupo);
  if(!modoGrupoAvancado_(modo)||text_(req.id)!==numero)throw Error('Grupo padrão alterado ou tipo inválido. Atualize os dados.');
  const g=grupoDetalheAdmin_(c,numero);let tipo,texto,payload,rota,modeloEnqueteId='';
  if(modo==='GRUPO_ENQUETE'){
    const origem=text_(req.origemEnquete||'LIVRE');let nomeModelo='';
    if(origem==='MODELO'){
      const idModelo=text_(req.modeloEnquete),modelo=modelosEnquete_().find(x=>x.id===idModelo&&x.ativo);
      if(!modelo)throw Error('Selecione um modelo de enquete ativo. Atualize a lista de modelos.');
      nomeModelo=modelo.nome;modeloEnqueteId=idModelo;
    }else if(origem!=='LIVRE')throw Error('Origem da enquete inválida.');
    tipo=origem==='MODELO'?'Enquete — '+nomeModelo:'Enquete livre';
    const e=enqueteGrupo_(req);rota='sendPoll';payload={number:numero,...e};
    texto='Enquete: '+e.name+'\n'+e.values.map((v,i)=>(i+1)+'. '+v).join('\n')+'\nMáximo de escolhas: '+e.selectableCount;
  }else{
    tipo='Mensagem com menções';rota='sendText';
    if(!Array.isArray(req.mencoes)||!req.mencoes.length||req.mencoes.length>100||new Set(req.mencoes).size!==req.mencoes.length)throw Error('Selecione de 1 a 100 integrantes distintos.');
    const atuais=membrosMencao_(membrosEvolution_(c,numero));
    const selected=req.mencoes.map(id=>{const m=atuais.find(x=>x.id===id&&x.elegivel);if(!m)throw Error('Integrante não confirmado ou não está mais no grupo. Atualize a lista.');return m;}).sort((a,b)=>a.telefone.localeCompare(b.telefone));
    const base=textoMsg_(req.texto),mentioned=selected.map(x=>x.telefone);
    const msg=textoMsg_(base+'\n\n'+mentioned.map(t=>'@'+t).join(' '));
    payload={number:numero,text:msg,mentioned,mentionsEveryOne:false};
    texto=msg+'\n\nMenções: '+selected.map(m=>m.nome+' ('+m.telefone+')').join(', ');
  }
  const logica=hashMsg_([modo,c.url,c.instancia,payload]);
  const plano={modo,comp:'',nome:g.nome,numero,contato:'',cobranca:false,tipo,modeloEnquete:modeloEnqueteId,etapas:[{ordem:1,texto,logica,chave:hashMsg_([logica,hoje]),final:false,rota,payload}]};
  return {...plano,assinatura:hashMsg_([plano,hoje,c.url,c.instancia,hashMsg_(c.chave)])};
}
// Transporte sem repetição automática: o histórico é gravado antes do POST pelo motor existente.
function evoEnviarGrupoAvancado_(c,e){
  if(!['sendPoll','sendText'].includes(e.rota))throw Error('Rota de mensagens não autorizada.');
  let r;try{r=UrlFetchApp.fetch(c.url+'/message/'+e.rota+'/'+encodeURIComponent(c.instancia),{method:'post',headers:{apikey:c.chave,Accept:'application/json'},contentType:'application/json',payload:JSON.stringify(e.payload),muteHttpExceptions:true,followRedirects:false,validateHttpsCertificates:true});}
  catch(err){return {situacao:'Incerto',id:'',erro:'Falha de comunicação. Confira o WhatsApp antes de repetir.'};}
  const code=r.getResponseCode();
  if(code<200||code>=300)return {situacao:[400,401,403,404,422].includes(code)?'Falha':'Incerto',id:'',erro:'Evolution API HTTP '+code+'. Confira o resultado antes de repetir.'};
  try{const body=JSON.parse(r.getContentText()),key=body?.key||body?.data?.key,id=text_(key?.id);if(id&&(!key.remoteJid||key.remoteJid===e.payload.number)&&!body?.error&&!body?.data?.error&&!['ERROR','FAILED'].includes(text_(body?.status||body?.data?.status).toUpperCase()))return {situacao:'Enviado',id,erro:''};}catch(err){}
  return {situacao:'Incerto',id:'',erro:'Resposta sem confirmação reconhecível. Confira o WhatsApp.'};
}
