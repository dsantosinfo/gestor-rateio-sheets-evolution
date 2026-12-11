# Gestor de Rateio

**Versão:** 2.0.7  
**Plataforma:** Google Sheets + Google Apps Script + Evolution API  
**Idioma:** português do Brasil

Aplicação para organizar a divisão de uma conta compartilhada entre participantes, acompanhar pagamentos e automatizar comunicações pelo WhatsApp usando a Evolution API.

> O Gestor de Rateio foi pensado para administrar **uma conta compartilhada por planilha**. Para administrar outra conta de forma independente, utilize outra planilha e outro projeto Apps Script vinculado.

## Funcionalidades

- Cadastro e administração de participantes.
- Definição de elegibilidade para rateio e cobrança.
- Cálculo das cotas com distribuição exata dos centavos.
- Consolidação de competências e registro de pagamentos parciais ou integrais.
- Dashboard financeiro e operacional.
- Integração com Evolution API para conexão WhatsApp por QR Code.
- Administração do grupo: nome, descrição, imagem e link de convite.
- Gestão de participantes do grupo e sincronização com os contatos.
- Envio de mensagens individuais e no grupo.
- Enquetes a partir de modelos editáveis ou texto livre.
- Menções a participantes no grupo.
- Agendamento de mensagens e acompanhamento das execuções.
- Histórico, auditoria, diagnóstico e backup.

## Estrutura do repositório

```text
gestor-rateio/
├── 01-Aplicacao/       # fontes Google Apps Script, formulários HTML e testes
├── 02-Instalador/      # instalador Windows (BAT + PowerShell)
├── 03-Documentacao/    # manual, guia, históricos, imagens e relatórios
├── .github/            # automação de testes do repositório
├── .gitignore
├── .gitattributes
├── CONTRIBUTING.md
├── SECURITY.md
├── LICENCIAMENTO.md
└── README.md
```

## Requisitos

Para utilizar o instalador:

- Windows 10 ou Windows 11.
- Windows PowerShell 5.1 ou superior.
- Node.js 20 ou superior e npm.
- Conta Google com acesso ao Google Drive e ao Google Sheets.
- Google Apps Script API habilitada nas configurações da conta Google.
- Instância Evolution API acessível por HTTPS para utilizar os recursos de WhatsApp.

O instalador verifica Node.js, npm, CLASP e autenticação Google. Quando possível, oferece instalar Node.js LTS pelo `winget` e instalar `@google/clasp` pelo npm.

## Instalação

1. Clone este repositório ou baixe o ZIP.
2. Extraia o pacote completo, mantendo as pastas `01-Aplicacao`, `02-Instalador` e `03-Documentacao no mesmo nível.
3. Abra `02-Instalador`.
4. Execute `Instalar-GestorRateio.bat`.
5. Escolha a modalidade desejada:

| Opção | Ação |
|---|---|
| **1** | Atualizar um projeto Apps Script existente. |
| **2** | Criar uma nova planilha Google Sheets e instalar o projeto vinculado. |
| **3** | Instalar em uma planilha Google Sheets existente. |
| **4** | Verificar Node.js, CLASP e autenticação. |

### Instalação em planilha existente

Antes de usar a opção 3:

1. Abra a planilha no navegador.
2. Se ela acabou de ser criada ou ainda não teve uma alteração salva, renomeie-a ou faça uma alteração simples.
3. Aguarde o Google Sheets indicar que as alterações foram salvas no Drive.
4. Informe o link ou ID no instalador e digite `SALVO` quando solicitado.

O instalador cria a pasta local de trabalho automaticamente em `%LOCALAPPDATA%\GestorRateio\Projetos`. Não é necessário escolher um caminho local.

Antes de publicar, o instalador executa os testes e exibe o Script ID. A publicação só ocorre depois que o usuário digita `PUSH`.

Após a publicação:

1. Abra ou recarregue a planilha.
2. Aguarde o menu **Gestor de Rateio**.
3. Execute **Gestor de Rateio → Instalar / atualizar estrutura**.
4. Autorize as permissões solicitadas pelo Google.
5. Configure os dados da conta e da Evolution API pelo formulário de configurações.

Consulte o [Guia de Instalação e Atualização](03-Documentacao/GUIA-INSTALACAO.md) para o procedimento completo.

## Testes automatizados

Os testes funcionais e de empacotamento utilizam somente recursos nativos do Node.js.

```powershell
cd 01-Aplicacao
node testes.js
```

O pacote v2.0.7 foi entregue com **274 testes automatizados aprovados**. A automação do GitHub Actions executa novamente essa suíte a cada `push` e `pull request`.

Os testes de interface adicionais estão em `01-Aplicacao/Testes-Interface`. Eles utilizam Python, Playwright e Chromium e são executados separadamente da suíte Node.js.

## Documentação

- [Manual do Usuário](03-Documentacao/MANUAL-USUARIO.md)
- [Guia de Instalação e Atualização](03-Documentacao/GUIA-INSTALACAO.md)
- [Histórico da versão 2.0.7](03-Documentacao/HISTORICO-v2.0.7.md)
- [Resultados dos testes](03-Documentacao/Resultados-Testes/)
- [Licenças de componentes de terceiros](03-Documentacao/Licencas/LICENCA-QR.txt)

## Capturas de tela

As imagens abaixo são ilustrativas e utilizam dados fictícios de homologação.

### Dashboard

![Prévia do Dashboard](03-Documentacao/Imagens/gestor-rateio-v1.4.0-previa.png)

### Administração de grupos

![Administração de grupos](03-Documentacao/Imagens/gestor-rateio-v1.5.0-grupos.png)

### Central de mensagens e enquetes

![Enquete por modelo](03-Documentacao/Imagens/gestor-rateio-v1.7.1-enquete-modelo.png)

## Segurança e privacidade

- Não versione `.clasp.json`, `appsscript.json`, tokens CLASP, chaves da Evolution API ou arquivos de configuração locais.
- A API Key da Evolution deve ser informada pelo formulário de configurações; o manual orienta seu armazenamento nas propriedades do Apps Script, não em células da planilha.
- Não inclua planilhas reais, dados pessoais, números de telefone reais, QR Codes de sessão ou logs com credenciais em commits, issues ou pull requests.
- Consulte [SECURITY.md](SECURITY.md) para orientações de comunicação de vulnerabilidades.

## Licenciamento

A licença do código original do Gestor de Rateio ainda não foi definida neste pacote. A ausência de um arquivo `LICENSE` significa que a publicação no GitHub, por si só, **não concede autorização automática para reutilizar, modificar ou redistribuir o projeto**.

Os componentes de terceiros possuem avisos próprios em `03-Documentacao/Licencas/LICENCA-QR.txt`. Consulte [LICENCIAMENTO.md](LICENCIAMENTO.md) antes de tornar o repositório público ou aceitar contribuições externas.

## Aviso de marcas

Este projeto é independente e não é afiliado, patrocinado ou endossado pelo Google, WhatsApp/Meta ou pelos mantenedores da Evolution API. As marcas pertencem aos respectivos titulares.
