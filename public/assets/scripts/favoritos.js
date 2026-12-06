const listaFavoritos = document.getElementById("lista-favoritos");
const semFavoritos = document.getElementById("sem-favoritos");

function mostrarFavoritos(albuns) {
  listaFavoritos.innerHTML = albuns.map(criarCard).join("");
  semFavoritos.hidden = albuns.length > 0;
}

async function carregarFavoritos() {
  if (!getUsuario()) {
    window.location.href = "login.html";
    return;
  }

  await sincronizarUsuario();

  try {
    const resposta = await fetch("/albuns");
    if (!resposta.ok) throw new Error(resposta.status);
    const albuns = await resposta.json();
    const favoritos = (getUsuario().favoritos || []).map(Number);
    mostrarFavoritos(albuns.filter(album => favoritos.includes(Number(album.id))));
  } catch (erro) {
    listaFavoritos.innerHTML = "<p>Não foi possível carregar os favoritos.</p>";
  }
}

// Ao desmarcar um álbum nesta página, ele sai da lista
window.aoAlterarFavorito = (id, marcado) => {
  if (marcado) return;
  const botao = listaFavoritos.querySelector(`.btn-favorito[data-id="${id}"]`);
  if (botao) botao.closest(".col-md-4").remove();
  semFavoritos.hidden = listaFavoritos.children.length > 0;
};

carregarFavoritos();
