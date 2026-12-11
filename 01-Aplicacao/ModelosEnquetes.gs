// Modelos reutilizáveis de enquetes do grupo padrão.
function opcoesModeloEnquete_(raw){
  const source=Array.isArray(raw)?raw:String(raw??'').split(/\r?\n/);
  return source.map(v=>String(v??'').trim()).filter(Boolean);
}
function validarModeloEnquete_(d){
  const id=text_(d.id).toUpperCase(),nome=text_(d.nome),pergunta=text_(d.pergunta),opcoes=opcoesModeloEnquete_(d.opcoes),limite=Number(d.limite);
  if(!/^[A-Z0-9_-]{2,30}$/.test(id))throw Error('ID inválido. Use de 2 a 30 letras, números, hífen ou sublinhado.');
  if(!nome||nome.length>80)throw Error('Informe um nome de até 80 caracteres.');
  if(!pergunta||pergunta.length>255)throw Error('Informe uma pergunta de até 255 caracteres.');
  if(opcoes.length<2||opcoes.length>12||opcoes.some(x=>x.length>100))throw Error('Informe de 2 a 12 opções, com até 100 caracteres cada.');
  if(new Set(opcoes.map(x=>x.normalize('NFC').toLocaleLowerCase('pt-BR'))).size!==opcoes.length)throw Error('As opções não podem ser repetidas.');
  if(!Number.isInteger(limite)||limite<1||limite>opcoes.length)throw Error('Máximo de escolhas deve ser um número inteiro entre 1 e a quantidade de opções.');
  const ativo=d.ativo===undefined?true:(d.ativo===true||String(d.ativo).toUpperCase()==='TRUE');
  return {id,nome,pergunta,opcoes,limite,ativo};
}
function modelosEnquete_(){
  const rows=rows_(aba_('Modelos de enquetes'),2,6).filter(x=>text_(x[0]));
  const ids=rows.map(x=>text_(x[0]).toUpperCase());
  if(new Set(ids).size!==ids.length)throw Error('IDs duplicados na guia Modelos de enquetes. Corrija antes de enviar.');
  return rows.map(x=>({id:text_(x[0]).toUpperCase(),nome:text_(x[1]),pergunta:text_(x[2]),opcoes:opcoesModeloEnquete_(x[3]),limite:Number(x[4]),ativo:x[5]===true}));
}
function listarModelosEnquetes(){return lock_(()=>modelosEnquete_());}
function salvarModeloEnquete(d){return lock_(()=>{
  const m=validarModeloEnquete_(d),a=aba_('Modelos de enquetes'),r=rows_(a,2,6),found=r.map((x,i)=>({x,i})).filter(o=>text_(o.x[0]).toUpperCase()===m.id);
  if(found.length>1)throw Error('ID de modelo duplicado. Corrija a guia antes de continuar.');
  if(found.length&&!d.editar)throw Error('Já existe um modelo com este ID. Selecione-o para editar.');
  if(d.editar&&!found.length)throw Error('Modelo não encontrado. Atualize a lista.');
  const row=[m.id,cellText_(m.nome),cellText_(m.pergunta),cellText_(m.opcoes.join('\n')),m.limite,m.ativo];
  if(found.length)a.getRange(found[0].i+2,1,1,6).setValues([row]);else append_(a,[row],2);
  return 'Modelo de enquete salvo.';
});}
