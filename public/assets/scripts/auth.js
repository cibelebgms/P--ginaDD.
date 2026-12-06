// Controle de sessão (sessionStorage) e menu
function getUsuario() {
  try {
    return JSON.parse(sessionStorage.getItem("usuarioCorrente"));
  } catch (erro) {
    return null;
  }
}

function logout() {
  sessionStorage.removeItem("usuarioCorrente");
  window.location.href = "index.html";
}

function montarMenuAuth() {
  const menu = document.getElementById("menu-principal");
  if (!menu) return;

  const usuario = getUsuario();
  const itens = [];

  if (usuario) {
    itens.push('<li class="nav-item"><a class="nav-link" href="favoritos.html">Favoritos</a></li>');
    if (usuario.admin) {
      itens.push('<li class="nav-item"><a class="nav-link" href="cadastro_itens.html">Cadastro</a></li>');
    }
    itens.push('<li class="nav-item"><a class="nav-link" href="#" id="link-logout">Logout</a></li>');
  } else {
    itens.push('<li class="nav-item"><a class="nav-link" href="login.html">Login</a></li>');
  }

  menu.insertAdjacentHTML("beforeend", itens.join(""));

  const sair = document.getElementById("link-logout");
  if (sair) {
    sair.addEventListener("click", evento => {
      evento.preventDefault();
      logout();
    });
  }
}

montarMenuAuth();

// ---------- Favoritos ----------
function ehFavorito(idAlbum) {
  const usuario = getUsuario();
  return !!usuario && (usuario.favoritos || []).includes(Number(idAlbum));
}

function botaoFavorito(idAlbum) {
  const marcado = ehFavorito(idAlbum);
  return `<button type="button" class="btn-favorito ${marcado ? "marcado" : ""}" data-id="${idAlbum}"
    aria-label="${marcado ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${marcado ? "\u2665" : "\u2661"}</button>`;
}

function atualizarBotoes() {
  document.querySelectorAll(".btn-favorito").forEach(botao => {
    const marcado = ehFavorito(botao.dataset.id);
    botao.classList.toggle("marcado", marcado);
    botao.textContent = marcado ? "\u2665" : "\u2661";
    botao.setAttribute("aria-label", marcado ? "Remover dos favoritos" : "Adicionar aos favoritos");
  });
}

function guardarUsuario(usuario) {
  const { senha, ...semSenha } = usuario;
  sessionStorage.setItem("usuarioCorrente", JSON.stringify(semSenha));
}

async function sincronizarUsuario() {
  const usuario = getUsuario();
  if (!usuario) return;
  try {
    const resposta = await fetch(`/usuarios/${usuario.id}`);
    if (resposta.ok) guardarUsuario(await resposta.json());
  } catch (erro) {
    // sem servidor: mantém o que está na sessão
  }
}

async function alternarFavorito(idAlbum) {
  const id = Number(idAlbum);
  const usuario = getUsuario();
  const resposta = await fetch(`/usuarios/${usuario.id}`);
  const atual = await resposta.json();

  const favoritos = atual.favoritos || [];
  const novos = favoritos.includes(id) ? favoritos.filter(f => f !== id) : [...favoritos, id];

  const salvo = await fetch(`/usuarios/${usuario.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ favoritos: novos })
  });
  if (!salvo.ok) throw new Error(salvo.status);

  guardarUsuario(await salvo.json());
  return novos.includes(id);
}

document.addEventListener("click", async evento => {
  const botao = evento.target.closest(".btn-favorito");
  if (!botao) return;

  if (!getUsuario()) {
    window.location.href = "login.html";
    return;
  }

  try {
    const marcado = await alternarFavorito(botao.dataset.id);
    atualizarBotoes();
    if (window.aoAlterarFavorito) window.aoAlterarFavorito(Number(botao.dataset.id), marcado);
  } catch (erro) {
    alert("Não foi possível atualizar o favorito.");
  }
});

sincronizarUsuario().then(atualizarBotoes);
