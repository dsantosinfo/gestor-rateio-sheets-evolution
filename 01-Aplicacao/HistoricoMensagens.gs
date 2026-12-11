// Histórico transacional de cada etapa; colunas antigas preservadas.
const GR_HIST_EXT=['Chave de envio','Chave lógica','ID do contato','Finaliza cobrança'];
function prepararHistoricoMensagens_(){
  const a=aba_('Histórico');ensureSize_(a,100,14);
  if(!header_(a,1,HEAD['Histórico']))throw Error('Cabeçalhos do histórico incompatíveis.');
  const h=a.getRange(1,11,1,4).getDisplayValues()[0];
  if(h.every(x=>!x)){
    if(a.getLastRow()>1&&a.getRange(2,11,a.getLastRow()-1,4).getDisplayValues().some(r=>r.some(Boolean)))throw Error('Colunas adicionais do histórico contêm dados. Faça backup e revise antes da atualização.');
    a.getRange(1,11,1,4).setValues([GR_HIST_EXT]);
  }else if(!same_(h,GR_HIST_EXT))throw Error('Colunas adicionais do histórico incompatíveis.');
  styleHead_(a,1,14);a.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm:ss');a.getRange('D2:D').setNumberFormat('@');a.getRange('H2:N').setNumberFormat('@');a.setColumnWidth(9,430);a.setColumnWidth(10,310);a.getRange('I2:J').setWrap(true);
}
function historicoMsg_(){const a=aba_('Histórico');if(!header_(a,1,HEAD['Histórico'])||!same_(a.getRange(1,11,1,4).getDisplayValues()[0],GR_HIST_EXT))throw Error('Execute instalarAplicacao para atualizar o histórico.');return rows_(a,2,14).map((v,i)=>({v,row:i+2}));}
function hashMsg_(o){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(o),Utilities.Charset.UTF_8).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');}
function estadoEtapa_(hist,etapa){
  const mesmos=hist.filter(x=>text_(x.v[11])===etapa.logica);
  if(mesmos.some(x=>['Incerto','Em processamento'].includes(x.v[6])))return 'Bloqueado — conferir no WhatsApp';
  const enviado=mesmos.find(x=>x.v[10]===etapa.chave&&x.v[6]==='Enviado');
  if(enviado)return String(enviado.v[8])===etapa.texto?'Já enviado':'Bloqueado — conteúdo alterado após envio';
  return 'Pendente';
}
function iniciarRegistroMsg_(plano,e,origem='Manual'){const a=aba_('Histórico'),row=Math.max(2,a.getLastRow()+1);ensureSize_(a,row,14);a.getRange(row,1,1,14).setValues([[new Date(),plano.comp,cellText_(plano.nome),plano.numero,cellText_(plano.tipo+' / etapa '+e.ordem),origem,'Em processamento','',cellText_(e.texto),'',e.chave,e.logica,plano.contato,e.final?'Sim':'']]);SpreadsheetApp.flush();return row;}
function concluirRegistroMsg_(row,r){const a=aba_('Histórico');a.getRange(row,7,1,2).setValues([[r.situacao,cellText_(r.id)]]);a.getRange(row,10).setValue(cellText_(r.erro));SpreadsheetApp.flush();}
// Reconstitui indicadores a partir de sequências completas (sem incrementar duas vezes).
function atualizarIndicadoresCobranca_(plano){if(!plano.cobranca)return;const pay=payRows_(plano.comp).find(x=>text_(x.v[1])===plano.contato);if(!pay)return;const h=historicoMsg_().filter(x=>text_(x.v[1])===plano.comp&&text_(x.v[12])===plano.contato&&x.v[13]==='Sim'&&x.v[6]==='Enviado');const unicos=new Map(h.map(x=>[x.v[10],x]));const datas=[...unicos.values()].map(x=>x.v[0]).filter(validDate_);if(!datas.length)return;aba_('Pagamentos').getRange(pay.row,10,1,2).setValues([[new Date(Math.max(...datas.map(d=>d.getTime()))),unicos.size]]);}
function consultarHistoricoMensagens(){return lock_(()=>historicoMsg_().slice(-100).reverse().map(({v})=>({data:validDate_(v[0])?Utilities.formatDate(v[0],GR.tz,'dd/MM/yyyy HH:mm:ss'):text_(v[0]),comp:text_(v[1]),nome:text_(v[2]),tipo:text_(v[4]),situacao:text_(v[6]),erro:text_(v[9]),id:text_(v[7]),conteudo:text_(v[8])})));}
