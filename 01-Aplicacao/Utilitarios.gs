// Gestor de Rateio 1.0.2
// Contexto explícito apenas durante o acionador temporal.
let GR_PLANILHA_EXECUCAO=null;
function ss_(){const s=GR_PLANILHA_EXECUCAO||SpreadsheetApp.getActiveSpreadsheet();if(!s)throw Error('Abra a planilha vinculada ao script.');return s;}

function aba_(n){const a=ss_().getSheetByName(n);if(!a)throw Error('Guia '+n+' não encontrada. Execute a instalação.');return a;}

function lock_(fn){const l=LockService.getScriptLock();if(!l||!l.tryLock(10000))throw Error('Outra operação está em andamento. Tente novamente.');try{return fn();}finally{try{SpreadsheetApp.flush();}finally{l.releaseLock();}}}

function uiExec_(fn){
  try{return fn();}catch(e){
    console.error(e.stack || String(e));
    try{SpreadsheetApp.getUi().alert('Atenção: '+e.message);}catch(uiError){throw e;}
    // Preserve a falha original também quando a interface estiver disponível.
    throw e;
  }
}

function text_(v){return String(v==null?'':v).trim();}

function cellText_(v){const s=text_(v);return /^[=+\-@]/.test(s)?"'"+s:s;}

function same_(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i]);}

function header_(a,row,h){return same_(a.getRange(row,1,1,h.length).getDisplayValues()[0],h);}

function rows_(a,start,width){const n=a.getLastRow()-start+1;return n>0?a.getRange(start,1,n,width).getValues():[];}

function styleHead_(a,row,w){a.getRange(row,1,1,w).setBackground('#21584d').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);a.setRowHeight(row,34);}

function ensureSize_(a,r,c){if(a.getMaxRows()<r)a.insertRowsAfter(a.getMaxRows(),r-a.getMaxRows());if(a.getMaxColumns()<c)a.insertColumnsAfter(a.getMaxColumns(),c-a.getMaxColumns());}

function append_(a,data,start){if(!data.length)return;const row=Math.max(start,a.getLastRow()+1);ensureSize_(a,row+data.length-1,data[0].length);a.getRange(row,1,data.length,data[0].length).setValues(data);}

function checkbox_(a,r,c,w){a.getRange(r,c,a.getMaxRows()-r+1,w).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().setAllowInvalid(false).build());}

function cents_(v,label,blankZero=false){if(v===''||v==null){if(blankZero)return 0;throw Error(label+' não informado.');}if(typeof v!=='number'||!Number.isFinite(v)||v<0)throw Error(label+' deve ser um número não negativo.');const c=Math.round(v*100);if(!Number.isSafeInteger(c)||Math.abs(v*100-c)>1e-5)throw Error(label+' deve ter até duas casas decimais.');return c;}

function telefone_(v){const d=text_(v).replace(/\D/g,'');if(!d)return '';if(/^\d{10,11}$/.test(d))return '55'+d;if(/^55\d{10,11}$/.test(d))return d;throw Error('Telefone inválido: informe DDD e número brasileiro.');}

function comp_(v){const t=text_(v);if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(t))throw Error('Competência inválida. Use AAAA-MM.');return t;}

function validDate_(d){return d instanceof Date&&!isNaN(d.getTime());}

function moedaInput_(v,label,optional=false){const s=text_(v);if(!s&&optional)return 0;if(!/^\d+(?:[.,]\d{1,2})?$/.test(s))throw Error(label+': informe um valor com até duas casas decimais.');return cents_(Number(s.replace(',','.')),label);}
function dataInput_(v){const s=text_(v);if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Data inválida.');const d=Utilities.parseDate(s,GR.tz,'yyyy-MM-dd');if(Utilities.formatDate(d,GR.tz,'yyyy-MM-dd')!==s)throw Error('Data inválida.');return d;}
function dataISO_(v){return validDate_(v)?Utilities.formatDate(v,GR.tz,'yyyy-MM-dd'):'';}
function strValor_(v){return v===''||v==null?'':String(v);}
