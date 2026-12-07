// Só age quando o link termina em #auto=NÚMERO (o login escolhido). Uma tentativa por clique.
// Cada senha só é usada no site em que foi cadastrada.
const SITES = {
  'https://www.nfse.gov.br': { site: 'nfse', usuario: 'input[name="Inscricao"]', senha: 'input[name="Senha"]' },
  'https://www.bling.com.br': { site: 'bling', usuario: '#username', senha: '#login-password' },
};

async function entrar() {
  const escolha = /^#auto(?:=(\d+))?$/.exec(location.hash);
  const config = SITES[location.origin];
  if (!config || !escolha) return;

  // Tira o #auto antes de enviar: recarregar ou voltar não tenta de novo.
  history.replaceState(history.state, '', location.pathname + location.search);

  const { logins = [] } = await chrome.storage.local.get(['logins']);
  // Logins salvos antes de existir o campo "site" são da NFS-e.
  const doSite = logins.filter((l) => (l.site || 'nfse') === config.site);
  // "#auto" sem número só vale quando existe um único login no site.
  const login = escolha[1]
    ? doSite.find((l) => String(l.id) === escolha[1])
    : doSite.length === 1 ? doSite[0] : undefined;
  if (!login || !login.usuario || !login.senha) return;

  // O Bling monta a tela depois que a página carrega: espera até 10 segundos.
  let campoUsuario;
  let campoSenha;
  for (let i = 0; i < 40; i++) {
    campoUsuario = document.querySelector(config.usuario);
    campoSenha = document.querySelector(config.senha);
    if (campoUsuario && campoSenha) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!campoUsuario || !campoSenha || !campoSenha.form) return;

  // A senha só pode ser enviada para o próprio site.
  const destino = new URL(campoSenha.form.getAttribute('action') || location.href, location.href);
  if (destino.origin !== location.origin) return;

  for (const [campo, valor] of [[campoUsuario, login.usuario], [campoSenha, login.senha]]) {
    campo.value = valor;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
  }
  campoSenha.form.requestSubmit();
}

entrar();
// Trocar só o final do link na mesma aba não recarrega a página.
window.addEventListener('hashchange', entrar);
