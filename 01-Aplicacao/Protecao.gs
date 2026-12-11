// Proteção por aviso: inclusive o proprietário é alertado; não altera permissões existentes.
function protegerGuias_(){
 const tag='GR: proteção contra edição manual';
 [GR.rateio,...Object.keys(HEAD),GR_DASH].forEach(nome=>{
  const a=aba_(nome);const existentes=a.getProtections(SpreadsheetApp.ProtectionType.SHEET);
  if(existentes.some(p=>p.getDescription()===tag))return;
  // Respeita proteções de terceiros, sem modificar ACLs.
  if(existentes.length)return;
  a.protect().setDescription(tag).setWarningOnly(true);
 });
}
function reaplicarProtecao(){uiExec_(()=>lock_(()=>{protegerGuias_();ss_().toast('Proteções verificadas.','Gestor de Rateio');}));}
