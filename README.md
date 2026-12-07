# Login automático para NFS-e e Bling

Extensão do Chrome que entra no [Emissor Nacional da NFS-e](https://www.nfse.gov.br/EmissorNacional) e no [Bling](https://www.bling.com.br) com um clique, escolhendo entre vários logins.

Projeto pessoal, **sem vínculo** com a Receita Federal, o Portal da NFS-e ou o Bling. Se os sites mudarem a tela de login, a extensão pode parar de funcionar.

## Antes de usar: risco

- As senhas ficam no armazenamento do Chrome **sem criptografia**. Quem tiver acesso ao seu usuário do computador consegue ler.
- O botão **Ver senha** mostra a senha na tela.
- Use só em computador de confiança, com as suas contas ou com autorização do dono.

## Instalar

1. Neste repositório, clique em **Code** e em **Download ZIP**.
2. Extraia numa pasta fixa. Não mova nem apague a pasta depois, porque o Chrome perde os logins salvos.
3. No Chrome, abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e escolha a pasta `extensao`.

## Cadastrar um login

1. Clique no ícone da extensão (no botão de quebra-cabeça).
2. Em **Adicionar ou trocar senha**, escolha o **Site**.
3. Preencha nome, usuário (CNPJ, CPF ou e-mail) e senha.
4. Clique em **Salvar**. Repita para cada login.

## Entrar

- Clique em **Entrar** ao lado do login. Se já estiver logado em outro, saia antes.
- Para favoritar, arraste o **Entrar** para a barra de favoritos.
- Cada login tem um número. Os links ficam assim, trocando `N` pelo número:
  - `https://www.nfse.gov.br/EmissorNacional/Login?ReturnUrl=%2fEmissorNacional#auto=N`
  - `https://www.bling.com.br/login#auto=N`

A extensão faz uma tentativa por clique e só envia a senha para o próprio site. Sem o `#auto` no link, ela não faz nada. Captcha e código de confirmação, se aparecerem, são com você.

## Ver e editar senha

- **Ver senha** mostra a senha salva. **Esconder** oculta.
- **Editar** preenche o formulário. Digite a senha nova e clique em **Salvar**. O link continua o mesmo. Se mudar o site ou o usuário, vira um login novo.
- Isso muda a senha só na extensão, não no site.

## Backup

1. Em **Backup**, digite uma senha (8 caracteres ou mais) duas vezes.
2. Clique em **Fazer backup**. O Chrome baixa o arquivo `backup-logins-AAAA-MM-DD.json`.

O arquivo é criptografado (AES-GCM, chave derivada com PBKDF2). Sem a senha do backup não há como recuperar. **Nunca** envie esse arquivo para o GitHub.

## Restaurar ou levar para outro computador

1. Instale a extensão no outro computador.
2. Em **Arquivo para restaurar**, escolha o arquivo.
3. Digite a senha do backup no primeiro campo e clique em **Restaurar**.

Restaurar não apaga logins. Se o mesmo usuário já existir no mesmo site, o nome e a senha são trocados pelos do backup. Num Chrome vazio os links ficam com os mesmos números; num Chrome que já tinha logins, podem mudar.

## Atualizar e remover

- Para atualizar, troque os arquivos na mesma pasta e clique em recarregar na extensão.
- Remover a extensão apaga os logins. Faça backup antes.

## Problemas comuns

| O que acontece | O que fazer |
|---|---|
| Tela de login vazia e o link ainda termina em `#auto=N` | Confira se a extensão está ligada e recarregue a página |
| Tela de login vazia e o `#auto=N` sumiu | Confira se existe um login com esse número para esse site |
| O site diz que a senha está errada | Use **Editar** para corrigir. Não repita várias vezes |

## Arquivos

| Arquivo | Função |
|---|---|
| `extensao/entrar.js` | Preenche e envia o login |
| `extensao/opcoes.html` e `opcoes.js` | Tela de logins |
| `extensao/backup.js` | Backup e restauração |
| `extensao/manifest.json` | Permissões (só `storage`) e sites |

## Licença

[MIT](LICENSE). Sem garantia: use por sua conta.
