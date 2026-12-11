// Gestor de Rateio 1.0.1
function payRows_(comp){return rows_(aba_('Pagamentos'),2,12).map((v,i)=>({v,row:i+2})).filter(x=>text_(x.v[0])===comp);}

function saldo_(cota,pago){const c=cents_(cota,'Cota'),p=cents_(pago,'Valor pago',true);if(p>c)throw Error('Pagamento superior à cota.');return c-p;}

function resumoPag_(items){let total=0,recebido=0,quitados=0;for(const {v} of items){const c=cents_(v[4],'Cota'),s=saldo_(v[4],v[5]);total+=c;recebido+=c-s;if(s===0)quitados++;}return {total,recebido,quitados,pendente:total-recebido};}

function conferir_(l,p){const r=resumoPag_(p);if(p.length!==l.v[4]||r.total!==cents_(l.v[3],'Total consolidado')||new Set(p.map(x=>text_(x.v[1]))).size!==p.length||p.some(x=>!text_(x.v[1])))throw Error('Inconsistência entre competência e pagamentos. Não altere os registros consolidados manualmente.');return r;}

function listarCompetencias(){return lock_(()=>ledger_().map(x=>({comp:text_(x.v[0]),situacao:text_(x.v[5])})).reverse());}
function listarPagamentos(comp){return lock_(()=>{comp=comp_(comp);const l=ledger_().find(x=>text_(x.v[0])===comp);if(!l)throw Error('Competência inexistente.');const p=payRows_(comp);conferir_(l,p);return {situacao:l.v[5],items:p.map(({v})=>({id:text_(v[1]),nome:text_(v[2]),cota:v[4],pago:v[5]||0,saldo:saldo_(v[4],v[5])/100}))};});}
function salvarPagamento(d){return lock_(()=>{const comp=comp_(d.comp),l=ledger_().find(x=>text_(x.v[0])===comp);if(!l||l.v[5]!=='Em aberto')throw Error('Competência não está aberta.');const p=payRows_(comp);conferir_(l,p);const found=p.find(x=>text_(x.v[1])===text_(d.id));if(!found)throw Error('Participante não encontrado.');const v=found.v,atual=cents_(v[5],'Pago',true),due=saldo_(v[4],v[5]),add=moedaInput_(d.valor,'Recebimento');if(atual!==moedaInput_(d.esperado,'Valor anterior'))throw Error('Pagamento alterado. Atualize o formulário.');if(add<=0||add>due)throw Error('Recebimento deve ser positivo e não ultrapassar o saldo.');const rest=due-add;aba_('Pagamentos').getRange(found.row,6,1,4).setValues([[(atual+add)/100,rest===0?'Sim':'',new Date(),rest/100]]);atualizarResumo_();return 'Pagamento registrado.';});}
