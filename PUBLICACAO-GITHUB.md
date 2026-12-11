# Preparação e publicação no GitHub

Este documento orienta a criação do repositório a partir do pacote preparado. Nenhum repositório remoto é criado automaticamente por este pacote.

## 1. Revisão antes de publicar

- Confirme se o repositório será público ou privado.
- Defina a licença do código original antes de permitir reutilização por terceiros.
- Revise os arquivos e imagens para garantir que não há dados reais.
- Nunca adicione `.clasp.json`, `appsscript.json`, `.clasprc.json`, tokens, chaves da Evolution ou planilhas de produção.
- Mantenha `01-Aplicacao`, `02-Instalador` e `03-Documentacao` no nível raiz.

O `.gitignore` já exclui arquivos locais de autenticação, vínculo Apps Script, credenciais, backups e pacotes ZIP.

## 2. Criar o repositório

No GitHub, crie um repositório chamado `gestor-rateio`. Não gere README, `.gitignore` ou licença pelo site, pois esses arquivos já estão preparados neste pacote.

## 3. Enviar o projeto

Abra o terminal na pasta raiz do projeto e execute:

```powershell
git init
git add .
git status
```

Antes do commit, confira o resultado de `git status` e confirme que não há arquivos locais ou credenciais.

Depois:

```powershell
git commit -m "chore: preparar repositório Gestor de Rateio v2.0.7"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/gestor-rateio.git
git push -u origin main
```

Substitua `SEU-USUARIO` pelo usuário ou organização que será proprietária do repositório.

## 4. Criar a release v2.0.7

Depois de validar o repositório:

```powershell
git tag -a v2.0.7 -m "Gestor de Rateio v2.0.7"
git push origin v2.0.7
```

Na página **Releases** do GitHub, crie a release `v2.0.7` e anexe o pacote de instalação `gestor-rateio-v2.0.7.zip` original. Esse ZIP contém a distribuição com as três pastas necessárias ao instalador.

O ZIP preparado para o repositório contém arquivos adicionais de governança do GitHub e não substitui o ZIP de instalação.

## 5. Verificações após o primeiro push

- Confirme que o GitHub apresenta o `README.md` na página inicial.
- Confirme que o workflow **Testes automatizados** executou e aprovou.
- Confira se as imagens do README são exibidas.
- Confira se o `.gitignore` está ativo e se nenhum arquivo local foi enviado.
- Confirme a licença escolhida antes de anunciar o repositório como aberto para reutilização.
