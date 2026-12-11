from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent.parent
base=(p/'GRComponentes.html').read_text()
mock='''<script>
window.requests=[];window.confirm=()=>true;
const sample={motor:{ativo:false,desde:'',ultimo:'',erro:''},agora:'2026-12-09T08:00',agendas:[{id:'a',nome:'Cobrança mensal dos participantes da assinatura compartilhada',ativo:false,modo:'COBRANCA',periodo:'MENSAL',inicio:'2026-12-15',hora:'09:00',modelo:'COBRANCA',comp:'',offset:0,texto:'',alvo:'',situacao:'Desativado',proxima:''}],competencias:[{comp:'2026-12',situacao:'Em aberto'}],modelos:[{id:'COBRANCA',nome:'Cobrança individual',destino:'INDIVIDUAL'},{id:'AVISO',nome:'Aviso no grupo',destino:'GRUPO'}],contatos:[{id:'a',nome:'Contato de teste',telefone:'5521999990000'}],grupo:'Grupo de homologação',grupoId:'123@g.us'};
const hist={motor:{ativo:true,ultimo:'2026-12-09T09:05',erro:''},execucoes:[{id:'1',nome:'Cobrança mensal',slot:'2026-12-09T09:00',comp:'2026-12',estado:'Concluído',total:3,processados:3,enviadas:9,ignorados:0,detalhe:'Ocorrência processada.',atualizacao:'2026-12-09T09:05'},{id:'2',nome:'Aviso',slot:'2026-12-10T09:00',comp:'2026-12',estado:'Na fila',total:1,processados:0,enviadas:0,ignorados:0,detalhe:'Ocorrência preparada.',atualizacao:'2026-12-09T09:05'}]};
const bridge={success:null,failure:null,withSuccessHandler(f){this.success=f;return this},withFailureHandler(f){this.failure=f;return this}};
window.google={script:{host:{close(){}},run:new Proxy(bridge,{get(t,k){if(k in t)return t[k];return (...args)=>{requests.push({k,args});const f=t.success;if(k==='ativarMotorAgendamentos'){sample.motor.ativo=true;sample.motor.desde='2026-12-09T08:00';}setTimeout(()=>f(k==='dadosAgendamentos'?sample:k==='consultarExecucoesAutomaticas'?hist:'Operação de teste concluída.'),10)}}})}};
</script>'''
def html(name):return (p/name).read_text().replace('<!-- GR_COMPONENTES -->',base+mock)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':880,'height':720})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html('FormAgendamentos.html'))
    page.get_by_text('Cobrança mensal dos participantes').wait_for()
    assert page.locator('#motorFlag').inner_text()=='Desativado'
    assert not page.locator('#ativo').is_checked()
    page.get_by_role('button',name='Cobrança mensal dos participantes',exact=False).click()
    assert page.locator('#nome').input_value().startswith('Cobrança mensal')
    page.get_by_role('button',name='Novo agendamento').click()
    page.locator('#nome').fill('Aviso de vencimento')
    page.locator('#modo').select_option('GRUPO_MODELO')
    page.locator('#periodo').select_option('VENCIMENTO')
    page.locator('#offset').fill('-2')
    page.locator('#modelo').select_option('AVISO')
    assert page.locator('#offsetBox').is_visible() and page.locator('#grupoBox').is_visible()
    assert not page.locator('#textoBox').is_visible()
    page.locator('#ativo').check()
    page.locator('#salvar').click()
    page.wait_for_function("requests.some(r=>r.k==='salvarAgendamento')")
    d=page.evaluate("requests.find(r=>r.k==='salvarAgendamento').args[0]")
    assert d['offset']=='-2' and d['modelo']=='AVISO' and d['ativo'] and d['modo']=='GRUPO_MODELO'
    page.wait_for_function("!busy")
    page.locator('#ativar').click()
    page.wait_for_function("document.querySelector('#motorFlag').textContent==='Ativo'")
    print('OK navegador: cadastro, campos condicionais, payload e ativação (mock)')
    page=b.new_page(viewport={"width":880,"height":720});page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_content(html('FormExecucoes.html'))
    page.get_by_text('Cobrança mensal',exact=True).wait_for()
    assert page.locator('.job').count()==2
    page.locator('#filtro').select_option('abertas')
    assert page.locator('.job').count()==1 and 'Aviso' in page.locator('.job').inner_text()
    page.locator('#busca').fill('não existe')
    assert page.locator('.job').count()==0
    assert not errors,errors
    print('OK navegador: histórico, busca, filtro e ausência de erros JS (mock)')
    b.close()
