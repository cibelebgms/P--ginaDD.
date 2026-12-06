// ---------- HOME: monta os cards ----------
function criarCard(album) {
  return `
    <div class="col-md-4">
      <article class="card item-album h-100">
        ${botaoFavorito(album.id)}
        <a href="detalhes.html?id=${album.id}">
          <img src="${album.imagem}" class="card-img-top" alt="Capa do álbum ${album.titulo}">
        </a>
        <div class="card-body text-center">
          <h3 class="card-title h5">
            <a href="detalhes.html?id=${album.id}">${album.titulo}</a>
          </h3>
          <p class="card-text">${album.ano}</p>
          <p class="card-text small">${album.descricao}</p>
        </div>
      </article>
    </div>
  `;
}

const listaAlbuns = document.getElementById("lista-albuns");

function criarSlide(album, indice) {
  return `
    <div class="carousel-item ${indice === 0 ? "active" : ""}">
      <a href="detalhes.html?id=${album.id}">
        <img src="${album.imagem}" class="d-block w-100" alt="Capa do álbum ${album.titulo}">
        <div class="carousel-caption bg-dark bg-opacity-75 rounded">
          <h2 class="h4">${album.titulo}</h2>
          <p class="mb-0">${album.descricao}</p>
        </div>
      </a>
    </div>
  `;
}

function mostrarCards(albuns) {
  listaAlbuns.innerHTML = albuns.length
    ? albuns.map(criarCard).join("")
    : '<p class="text-center">Nenhum álbum encontrado.</p>';
}

function montarGrafico(albuns) {
  const canvas = document.getElementById("grafico-singles");
  if (!canvas || typeof Chart === "undefined") return;

  new Chart(canvas, {
    type: "bar",
    data: {
      labels: albuns.map(album => album.titulo),
      datasets: [{
        label: "Quantidade de singles",
        data: albuns.map(album => album.singles.length),
        backgroundColor: "#e94560"
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });
}

async function carregarHome() {
  try {
    const resposta = await fetch("/albuns");
    if (!resposta.ok) throw new Error(resposta.status);
    const albuns = await resposta.json();

    const destaques = albuns.filter(album => album.destaque);
    document.getElementById("carrossel-itens").innerHTML = destaques.map(criarSlide).join("");

    mostrarCards(albuns);
    montarGrafico(albuns);

    document.getElementById("pesquisa").addEventListener("input", evento => {
      const texto = evento.target.value.trim().toLowerCase();
      mostrarCards(albuns.filter(album =>
        `${album.titulo} ${album.descricao}`.toLowerCase().includes(texto)
      ));
    });
  } catch (erro) {
    listaAlbuns.innerHTML = "<p>Não foi possível carregar os álbuns.</p>";
  }
}

if (listaAlbuns) {
  carregarHome();
}

// ---------- DETALHES: mostra o álbum cujo id veio na URL ----------
const areaDetalhe = document.getElementById("detalhe-album");

async function carregarDetalhe() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const resposta = await fetch("/albuns");
  const albuns = await resposta.json();
  const album = albuns.find(item => Number(item.id) === id);

  if (album) {
    document.title = `${album.titulo} - Duran Duran`;

    // Fotos do álbum: usa o campo "fotos" ou, se estiver vazio, a capa e a foto da banda
    const fotos = (album.fotos && album.fotos.length)
      ? album.fotos
      : [album.imagem, "assets/img/duran-duran.jpg"];

    areaDetalhe.innerHTML = `
      <div class="card mb-4 detalhe-principal">
        ${botaoFavorito(album.id)}
        <div class="row g-0">
          <div class="col-md-5">
            <img src="${album.imagem}" class="img-fluid detalhe-capa" alt="Capa do álbum ${album.titulo}">
          </div>
          <div class="col-md-7">
            <div class="card-body p-4">
              <h1 class="h2">${album.titulo}</h1>
              <p class="text-muted">${album.ano}</p>
              <p>${album.conteudo}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card detalhe-extra">
        <div class="card-body p-4">
          <h2 class="h4 mb-3">Outras informações</h2>
          <ul class="list-unstyled mb-0">
            <li><strong>Gênero:</strong> ${album.genero}</li>
            <li><strong>Gravadora:</strong> ${album.gravadora}</li>
            <li><strong>Produtor:</strong> ${album.produtor}</li>
            <li><strong>Singles:</strong> ${album.singles.join(", ")}</li>
          </ul>
        </div>
      </div>

      <section class="mt-5">
        <h2 class="h4 mb-3">Fotos do álbum</h2>
        <div class="row g-3">
          ${fotos.map(foto => `
            <div class="col-6 col-md-3">
              <img src="${foto}" class="galeria-foto rounded" alt="Foto do álbum ${album.titulo}">
            </div>
          `).join("")}
        </div>
      </section>
    `;
  } else {
    areaDetalhe.innerHTML = `
      <div class="text-center py-5">
        <h2>Álbum não encontrado</h2>
        <a href="index.html" class="btn btn-enviar mt-3">Voltar para a home</a>
      </div>
    `;
  }
}

if (areaDetalhe) {
  carregarDetalhe();
}
