// Backup e restauração dos logins. O arquivo é criptografado (AES-GCM) com uma senha
// escolhida na hora, que não é guardada em lugar nenhum.
// Usa ler(), proximo(), siteDe(), SITES e mostrar() do opcoes.js.
const ITERACOES = 600000;
const avisoBackup = document.getElementById('aviso-backup');
const campoSenhaBackup = document.getElementById('senha-backup');

const paraTexto = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const paraBytes = (texto) => Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));

async function chave(senha, sal) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sal, iterations: ITERACOES, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function cifrar(logins, senha) {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, await chave(senha, sal), new TextEncoder().encode(JSON.stringify(logins)));
  return JSON.stringify({ tipo: 'logins-automaticos', versao: 1, sal: paraTexto(sal), iv: paraTexto(iv), dados: paraTexto(dados) });
}

async function decifrar(texto, senha) {
  const arquivo = JSON.parse(texto);
  if (arquivo.tipo !== 'logins-automaticos' || arquivo.versao !== 1) throw new Error('arquivo');
  const dados = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: paraBytes(arquivo.iv) }, await chave(senha, paraBytes(arquivo.sal)), paraBytes(arquivo.dados));
  return JSON.parse(new TextDecoder().decode(dados));
}

// Junta o backup com o que já existe, sem apagar nada.
// Mantém o número do link quando ele nunca foi usado neste computador.
async function restaurar(doBackup) {
  const validos = doBackup.filter((l) => l && Number.isInteger(l.id) && l.id > 0
    && Object.hasOwn(SITES, siteDe(l))
    && typeof l.usuario === 'string' && l.usuario
    && typeof l.senha === 'string' && l.senha);
  const logins = await ler();
  for (const novo of validos.sort((a, b) => a.id - b.id)) {
    const site = siteDe(novo);
    const nome = typeof novo.nome === 'string' && novo.nome ? novo.nome : novo.usuario;
    const existente = logins.find((l) => siteDe(l) === site && l.usuario === novo.usuario);
    if (existente) {
      Object.assign(existente, { nome, senha: novo.senha });
      continue;
    }
    const { ultimoId = 0 } = await chrome.storage.local.get(['ultimoId']);
    const maior = logins.reduce((m, l) => Math.max(m, l.id), ultimoId);
    const id = novo.id > maior ? novo.id : await proximo(logins);
    await chrome.storage.local.set({ ultimoId: Math.max(maior, id) });
    logins.push({ id, site, nome, usuario: novo.usuario, senha: novo.senha });
  }
  await chrome.storage.local.set({ logins });
  return validos.length;
}

document.getElementById('fazer-backup').addEventListener('click', async () => {
  const senha = campoSenhaBackup.value;
  if (senha.length < 8 || senha !== document.getElementById('senha-backup-2').value) {
    avisoBackup.textContent = 'Digite a mesma senha nos dois campos, com 8 caracteres ou mais.';
    return;
  }
  const logins = await ler();
  if (!logins.length) {
    avisoBackup.textContent = 'Não há logins para salvar.';
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([await cifrar(logins, senha)], { type: 'application/json' }));
  link.download = `backup-logins-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  document.getElementById('senha-backup').value = '';
  document.getElementById('senha-backup-2').value = '';
  avisoBackup.textContent = `Backup de ${logins.length} login(s) gerado. Guarde a senha: sem ela não dá para restaurar.`;
});

document.getElementById('restaurar').addEventListener('click', async () => {
  const arquivo = document.getElementById('arquivo-backup').files[0];
  const senha = campoSenhaBackup.value;
  if (!arquivo || !senha) {
    avisoBackup.textContent = 'Escolha o arquivo e digite a senha do backup no primeiro campo.';
    return;
  }
  try {
    const total = await restaurar(await decifrar(await arquivo.text(), senha));
    campoSenhaBackup.value = '';
    avisoBackup.textContent = `${total} login(s) restaurado(s).`;
    mostrar();
  } catch {
    avisoBackup.textContent = 'Não consegui abrir: senha errada ou arquivo inválido.';
  }
});
