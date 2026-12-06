// Só o administrador acessa esta tela
const usuarioAtual = getUsuario();
if (!usuarioAtual) {
  window.location.href = "login.html";
} else if (!usuarioAtual.admin) {
  window.location.href = "index.html";
}

const form = document.getElementById("form-album");
const mensagem = document.getElementById("msg-album");
const tabela = document.getElementById("lista-admin");

const campo = id => document.getElementById(id);

function avisar(texto, erro) {
  mensagem.textContent = texto;
  mensagem.className = erro ? "mt-3 mb-0 text-danger" : "mt-3 mb-0 text-success";
}

function lerFormulario() {
  return {
    titulo: campo("alb-titulo").value.trim(),
    ano: Number(campo("alb-ano").value),
    descricao: campo("alb-descricao").value.trim(),
    conteudo: campo("alb-conteudo").value.trim(),
    genero: campo("alb-genero").value.trim(),
    gravadora: campo("alb-gravadora").value.trim(),
    produtor: campo("alb-produtor").value.trim(),
    singles: campo("alb-singles").value.split(",").map(s => s.trim()).filter(Boolean),
    imagem: campo("alb-imagem").value.trim(),
    fotos: campo("alb-fotos").value.split(",").map(s => s.trim()).filter(Boolean),
    destaque: campo("alb-destaque").checked
  };
}

function preencherFormulario(album) {
  campo("alb-id").value = album.id;
  campo("alb-titulo").value = album.titulo;
  campo("alb-ano").value = album.ano;
  campo("alb-descricao").value = album.descricao;
  campo("alb-conteudo").value = album.conteudo;
  campo("alb-genero").value = album.genero;
  campo("alb-gravadora").value = album.gravadora;
  campo("alb-produtor").value = album.produtor;
  campo("alb-singles").value = (album.singles || []).join(", ");
  campo("alb-imagem").value = album.imagem;
  campo("alb-fotos").value = (album.fotos || []).join(", ");
  campo("alb-destaque").checked = !!album.destaque;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function limpar() {
  form.reset();
  campo("alb-id").value = "";
}

async function carregarLista() {
  try {
    const resposta = await fetch("/albuns");
    if (!resposta.ok) throw new Error(resposta.status);
    const albuns = await resposta.json();

    tabela.innerHTML = "";
    albuns.forEach(album => {
      const linha = document.createElement("tr");
      linha.className = "linha-album";
      [album.id, album.titulo, album.ano, album.genero, album.destaque ? "Sim" : "Não"].forEach(valor => {
        const celula = document.createElement("td");
        celula.textContent = valor;
        linha.appendChild(celula);
      });
      linha.addEventListener("click", () => preencherFormulario(album));
      tabela.appendChild(linha);
    });
  } catch (erro) {
    avisar("Não foi possível carregar a lista de álbuns.", true);
  }
}

async function enviar(url, metodo, corpo) {
  const resposta = await fetch(url, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: corpo ? JSON.stringify(corpo) : undefined
  });
  if (!resposta.ok) throw new Error(resposta.status);
}

campo("btn-inserir").addEventListener("click", async () => {
  if (!form.reportValidity()) return;
  try {
    await enviar("/albuns", "POST", lerFormulario());
    limpar();
    avisar("Álbum inserido com sucesso!", false);
    carregarLista();
  } catch (erro) {
    avisar("Não foi possível inserir o álbum.", true);
  }
});

campo("btn-alterar").addEventListener("click", async () => {
  const id = campo("alb-id").value;
  if (!id) return avisar("Clique em um álbum da lista para alterar.", true);
  if (!form.reportValidity()) return;
  try {
    await enviar(`/albuns/${id}`, "PUT", { id: Number(id), ...lerFormulario() });
    avisar("Álbum alterado com sucesso!", false);
    carregarLista();
  } catch (erro) {
    avisar("Não foi possível alterar o álbum.", true);
  }
});

campo("btn-excluir").addEventListener("click", async () => {
  const id = campo("alb-id").value;
  if (!id) return avisar("Clique em um álbum da lista para excluir.", true);
  if (!confirm("Excluir este álbum?")) return;
  try {
    await enviar(`/albuns/${id}`, "DELETE");
    limpar();
    avisar("Álbum excluído.", false);
    carregarLista();
  } catch (erro) {
    avisar("Não foi possível excluir o álbum.", true);
  }
});

campo("btn-limpar").addEventListener("click", () => {
  limpar();
  avisar("", false);
});

carregarLista();
