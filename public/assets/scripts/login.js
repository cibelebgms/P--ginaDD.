const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");
const msgLogin = document.getElementById("msg-login");
const msgCadastro = document.getElementById("msg-cadastro");

function novoId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function guardarSessao(usuario) {
  const { senha, ...semSenha } = usuario;
  sessionStorage.setItem("usuarioCorrente", JSON.stringify(semSenha));
}

formLogin.addEventListener("submit", async evento => {
  evento.preventDefault();
  msgLogin.textContent = "";

  const login = document.getElementById("login").value.trim();
  const senha = document.getElementById("senha").value;

  try {
    const resposta = await fetch(`/usuarios?login=${encodeURIComponent(login)}&senha=${encodeURIComponent(senha)}`);
    const lista = await resposta.json();

    if (lista.length === 1) {
      guardarSessao(lista[0]);
      window.location.href = "index.html";
    } else {
      msgLogin.textContent = "Login ou senha incorretos.";
    }
  } catch (erro) {
    msgLogin.textContent = "Não foi possível acessar o servidor.";
  }
});

formCadastro.addEventListener("submit", async evento => {
  evento.preventDefault();
  msgCadastro.textContent = "";
  msgCadastro.className = "text-danger mt-2";

  const novo = {
    id: novoId(),
    login: document.getElementById("cad-login").value.trim(),
    nome: document.getElementById("cad-nome").value.trim(),
    email: document.getElementById("cad-email").value.trim(),
    senha: document.getElementById("cad-senha").value,
    admin: false,
    favoritos: []
  };

  try {
    const existe = await fetch(`/usuarios?login=${encodeURIComponent(novo.login)}`);
    if ((await existe.json()).length > 0) {
      msgCadastro.textContent = "Esse login já existe. Escolha outro.";
      return;
    }

    const resposta = await fetch("/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novo)
    });
    if (!resposta.ok) throw new Error(resposta.status);

    formCadastro.reset();
    msgCadastro.className = "text-success mt-2";
    msgCadastro.textContent = "Cadastro realizado! Agora faça o login.";
  } catch (erro) {
    msgCadastro.textContent = "Não foi possível cadastrar.";
  }
});
