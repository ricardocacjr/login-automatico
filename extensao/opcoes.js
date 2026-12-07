const SITES = {
  nfse: { nome: 'NFS-e', link: 'https://www.nfse.gov.br/EmissorNacional/Login?ReturnUrl=%2fEmissorNacional#auto=' },
  bling: { nome: 'Bling', link: 'https://www.bling.com.br/login#auto=' },
};
// Logins salvos antes de existir o campo "site" são da NFS-e.
const siteDe = (login) => login.site || 'nfse';
const formulario = document.getElementById('formulario');
const aviso = document.getElementById('aviso');
const lista = document.getElementById('lista');

// Número do link: 1, 2, 3... O contador só cresce, então um link antigo
// nunca passa a entrar com outro login.
async function proximo(logins) {
  const { ultimoId = 0 } = await chrome.storage.local.get(['ultimoId']);
  const id = logins.reduce((m, l) => Math.max(m, l.id), ultimoId) + 1;
  await chrome.storage.local.set({ ultimoId: id });
  return id;
}

// Lê os logins e converte o formato antigo (um login só), sem perder o que foi salvo.
async function ler() {
  const { logins = [], usuario, senha } = await chrome.storage.local.get(['logins', 'usuario', 'senha']);
  if (usuario && senha) {
    if (!logins.some((l) => siteDe(l) === 'nfse' && l.usuario === usuario && l.senha === senha)) {
      logins.push({ id: await proximo(logins), nome: usuario, usuario, senha });
    }
    await chrome.storage.local.set({ logins });
    await chrome.storage.local.remove(['usuario', 'senha']);
  }
  return logins;
}

async function mostrar() {
  const logins = await ler();
  lista.replaceChildren();
  for (const login of logins) {
    const item = document.createElement('li');

    const nome = document.createElement('span');
    const quem = login.nome === login.usuario ? login.usuario : `${login.nome} (${login.usuario})`;
    nome.textContent = `${SITES[siteDe(login)].nome}: ${quem}`;

    const entrar = document.createElement('a');
    entrar.textContent = 'Entrar';
    entrar.href = SITES[siteDe(login)].link + login.id;
    entrar.target = '_blank';

    const apagar = document.createElement('button');
    apagar.type = 'button';
    apagar.textContent = 'Apagar';
    apagar.addEventListener('click', async () => {
      const restantes = (await ler()).filter((l) => l.id !== login.id);
      await chrome.storage.local.set({ logins: restantes });
      aviso.textContent = 'Login apagado.';
      mostrar();
    });

    // Mostra a senha só enquanto o botão estiver ligado.
    const senhaVisivel = document.createElement('code');
    const ver = document.createElement('button');
    ver.type = 'button';
    ver.textContent = 'Ver senha';
    ver.addEventListener('click', () => {
      const mostrando = Boolean(senhaVisivel.textContent);
      senhaVisivel.textContent = mostrando ? '' : login.senha;
      ver.textContent = mostrando ? 'Ver senha' : 'Esconder';
    });

    // Preenche o formulário; falta só digitar a senha nova e salvar.
    const editar = document.createElement('button');
    editar.type = 'button';
    editar.textContent = 'Editar';
    editar.addEventListener('click', () => {
      document.getElementById('site').value = siteDe(login);
      document.getElementById('nome').value = login.nome;
      document.getElementById('usuario').value = login.usuario;
      const campo = document.getElementById('senha');
      campo.value = '';
      campo.focus();
      aviso.textContent = 'Digite a senha nova e clique em Salvar.';
    });

    item.append(nome, entrar, ver, editar, apagar, senhaVisivel);
    lista.append(item);
  }
  if (!logins.length) lista.textContent = 'Nenhum login salvo.';
}

formulario.addEventListener('submit', async (e) => {
  e.preventDefault();
  const site = document.getElementById('site').value;
  const nome = document.getElementById('nome').value.trim();
  const usuario = document.getElementById('usuario').value.trim();
  const senha = document.getElementById('senha').value;
  if (!usuario || !senha) {
    aviso.textContent = 'Preencha usuário e senha.';
    return;
  }
  const logins = await ler();
  // Mesmo site e usuário atualiza o login que já existe (e mantém o link).
  const existente = logins.find((l) => siteDe(l) === site && l.usuario === usuario);
  if (existente) {
    Object.assign(existente, { nome: nome || existente.nome, senha });
  } else {
    logins.push({ id: await proximo(logins), site, nome: nome || usuario, usuario, senha });
  }
  await chrome.storage.local.set({ logins });
  formulario.reset();
  aviso.textContent = 'Salvo.';
  mostrar();
});

mostrar();
