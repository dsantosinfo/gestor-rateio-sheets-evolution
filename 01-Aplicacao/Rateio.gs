// Gestor de Rateio 1.0.1
function dividir_(total,n){if(!Number.isSafeInteger(total)||total<=0||!Number.isSafeInteger(n)||n<=0)throw Error('Rateio exige valor positivo e participantes.');const base=Math.floor(total/n),resto=total%n;if(base===0)throw Error('Valor insuficiente para uma cota de ao menos um centavo por participante.');return Array.from({length:n},(_,i)=>base+(i<resto?1:0));}

function formulario_(){const v=aba_(GR.rateio).getRange('B2:B7').getValues().flat();const conta=text_(v[0]),comp=comp_(v[1]),venc=v[2];const total=cents_(v[3],'Valor da conta')+cents_(v[4],'Valor adicional',true)-cents_(v[5],'Desconto',true);if(!conta)throw Error('Informe a descrição da conta.');if(!validDate_(venc))throw Error('Informe um vencimento válido.');if(!Number.isSafeInteger(total)||total<=0)throw Error('O total deve ser positivo.');return {conta,comp,venc,total};}

function ledger_(){return rows_(aba_(GR.rateio),GR.ledger+1,8).map((v,i)=>({v,row:GR.ledger+1+i})).filter(x=>text_(x.v[0]));}

function atualizarResumo_(){const a=aba_(GR.rateio);try{const comp=comp_(a.getRange('B3').getValue()),l=ledger_().find(x=>text_(x.v[0])===comp),p=payRows_(comp);if(l){const r=conferir_(l,p),n=p.length;a.getRange('B9:B16').setValues([[r.total/100],[n],[Math.floor(r.total/n)/100],[r.total%n],[r.recebido/100],[r.pendente/100],[r.quitados],[l.v[5]]]);a.getRange('B8').setValue('Resumo consolidado. Alterar o formulário não modifica este período.');return;}if(p.length)throw Error('Há pagamentos sem competência consolidada. Verifique a integridade.');const v=a.getRange('B5:B7').getValues().flat(),t=cents_(v[0],'Valor da conta',true)+cents_(v[1],'Adicional',true)-cents_(v[2],'Desconto',true),n=contatos_(false).length;if(t<0)throw Error('Total negativo.');const q=t>0&&n>0?dividir_(t,n):[];a.getRange('B9:B16').setValues([[t/100],[n],[q.length?Math.floor(t/n)/100:''],[q.length?t%n:''],[0],[t/100],[0],['Rascunho']]);a.getRange('B8').setValue('Prévia. Gere o rateio para consolidar as cotas.');}catch(e){a.getRange('B9:B16').clearContent();a.getRange('B8').setValue('Atenção: '+e.message);}}

function atualizarRateio(){return uiExec_(()=>lock_(()=>atualizarResumo_()));}

function listarRateio(){return lock_(()=>{
 const a=aba_(GR.rateio),v=a.getRange('B2:B7').getValues().flat();
 return {conta:text_(v[0]),comp:text_(v[1]),venc:dataISO_(v[2]),valor:strValor_(v[3]),adicional:strValor_(v[4]),desconto:strValor_(v[5]),participantes:contatos_(false).length,assinatura:JSON.stringify(contatos_(false)),competencias:ledger_().map(x=>({comp:text_(x.v[0]),conta:text_(x.v[1]),venc:dataISO_(x.v[2]),total:x.v[3],situacao:text_(x.v[5])})),resumo:a.getRange('B9:B16').getDisplayValues().flat()};
});}
function validarRateioInput_(d){const conta=text_(d.conta),comp=comp_(d.comp),venc=dataInput_(d.venc),valor=moedaInput_(d.valor,'Valor'),adicional=moedaInput_(d.adicional,'Adicional',true),desconto=moedaInput_(d.desconto,'Desconto',true),total=valor+adicional-desconto;if(!conta)throw Error('Informe a descrição.');if(!Number.isSafeInteger(total)||total<=0)throw Error('O total deve ser positivo.');return {conta,comp,venc,valor,adicional,desconto,total};}
function salvarRateio(d){return lock_(()=>{
 const f=validarRateioInput_(d),a=aba_(GR.rateio);if(ledger_().some(x=>text_(x.v[0])===f.comp)||payRows_(f.comp).length)throw Error('Competência já consolidada ou incompleta. Use Consultar competência.');
 const pessoas=contatos_(false);if(d.consolidar===true){dividir_(f.total,pessoas.length);if(pessoas.length!==Number(d.confirmados)||JSON.stringify(pessoas)!==d.assinatura)throw Error('Participantes ou dados de contato mudaram. Reabra o formulário e confira.');}
 a.getRange('B2:B7').setValues([[cellText_(f.conta)],[f.comp],[f.venc],[f.valor/100],[f.adicional/100],[f.desconto/100]]);
 if(d.consolidar===true){const c=contatos_(true),q=dividir_(f.total,c.length);append_(aba_('Pagamentos'),c.map((x,i)=>[f.comp,x.id,cellText_(x.nome),x.tel,q[i]/100,0,'','',q[i]/100,'',0,x.cobrar]),2);append_(a,[[f.comp,cellText_(f.conta),f.venc,f.total/100,c.length,'Em aberto',new Date(),'']],GR.ledger+1);}
 atualizarResumo_();return d.consolidar===true?'Rateio consolidado.':'Rascunho salvo.';
});}
function consultarCompetencia(comp){return lock_(()=>{comp=comp_(comp);const l=ledger_().find(x=>text_(x.v[0])===comp);if(!l)throw Error('Competência não encontrada.');const r=conferir_(l,payRows_(comp));return {conta:text_(l.v[1]),comp,venc:dataISO_(l.v[2]),total:r.total/100,recebido:r.recebido/100,situacao:l.v[5],pendente:r.pendente/100};});}
function encerrarRateio(comp){return lock_(()=>{comp=comp_(comp);const l=ledger_().find(x=>text_(x.v[0])===comp);if(!l||l.v[5]!=='Em aberto')throw Error('Competência não está aberta.');if(conferir_(l,payRows_(comp)).pendente)throw Error('Existem pagamentos pendentes.');const a=aba_(GR.rateio);a.getRange(l.row,6).setValue('Encerrado');a.getRange(l.row,8).setValue(new Date());atualizarResumo_();return 'Competência encerrada.';});}
