// Evolution API v2: credenciais e transporte, exclusivamente no servidor.
function evoConfig_(){
  return lock_(()=>evoConfigSemLock_());
}
function evoConfigSemLock_(){
    const m=new Map(rows_(aba_('Configurações'),2,3).map(r=>[text_(r[0]),text_(r[1])]));
    const url=(m.get('EVOLUTION_API_URL')||'').replace(/\/+$/,'');
    const instancia=m.get('EVOLUTION_INSTANCE')||'', chave=PropertiesService.getScriptProperties().getProperty('EVOLUTION_API_KEY');
    if(!/^https:\/\/[^\s?#@]+$/i.test(url)||!instancia||!chave)throw Error('Salve a URL HTTPS, instância e API Key nas Configurações.');
    return {url,instancia,chave,grupo:m.get('GRUPO_ID')||''};
}
function evoGet_(c,rota,query={}){
  const qs=Object.entries(query).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
  const url=c.url+'/'+rota+'/'+encodeURIComponent(c.instancia)+(qs?'?'+qs:'');
  let r;try{r=UrlFetchApp.fetch(url,{method:'get',headers:{apikey:c.chave,Accept:'application/json'},muteHttpExceptions:true,followRedirects:false,validateHttpsCertificates:true});}catch(e){throw Error('Falha de comunicação com a Evolution API. Confira URL, HTTPS e acesso externo.');}
  const code=r.getResponseCode();
  if(code<200||code>=300){const dicas={401:'API Key inválida ou sem autorização.',403:'Acesso negado.',404:'Instância ou endpoint não encontrado.',429:'Limite de requisições atingido.'};throw Error('Evolution API — HTTP '+code+' em '+rota+'. '+(dicas[code]||(code>=500?'Falha no servidor Evolution. Confira a versão e os logs.':'Confira a configuração; redirecionamentos não são seguidos.')));}
  try{return JSON.parse(r.getContentText());}catch(e){throw Error('Resposta não JSON em '+rota+'. Confira a URL base.');}
}
function testarConexaoEvolution(){
  const c=evoConfig_(),r=evoGet_(c,'instance/connectionState');
  const state=text_(r?.instance?.state||r?.state||r?.data?.instance?.state||r?.data?.state).toLowerCase();
  if(!state)throw Error('Resposta de conexão não reconhecida. Confira a versão da Evolution API.');
  return {conectado:state==='open',estado:state,instancia:c.instancia};
}

// Uma única tentativa. Nunca repetir automaticamente um POST de resultado incerto.
function evoEnviarTexto_(c,numero,texto){
  const url=c.url+'/message/sendText/'+encodeURIComponent(c.instancia);
  let r;
  try{r=UrlFetchApp.fetch(url,{method:'post',headers:{apikey:c.chave,Accept:'application/json'},contentType:'application/json',payload:JSON.stringify({number:numero,text:texto}),muteHttpExceptions:true,followRedirects:false,validateHttpsCertificates:true});}
  catch(e){return {situacao:'Incerto',id:'',erro:'Falha de comunicação. Confira o WhatsApp antes de qualquer reenvio.'};}
  const code=r.getResponseCode();
  if(code<200||code>=300)return {situacao:[400,401,403,404,422].includes(code)?'Falha':'Incerto',id:'',erro:'Evolution API HTTP '+code+'. '+([400,401,403,404,422].includes(code)?'Requisição rejeitada.':'Confirme o resultado no WhatsApp.')};
  try{const body=JSON.parse(r.getContentText()),key=body?.key||body?.data?.key;const id=text_(key?.id);if(id&&!['ERROR','FAILED'].includes(text_(body?.status||body?.data?.status).toUpperCase()))return {situacao:'Enviado',id,erro:''};}catch(e){}
  return {situacao:'Incerto',id:'',erro:'Resposta 2xx sem confirmação reconhecível de mensagem. Confira o WhatsApp.'};
}
