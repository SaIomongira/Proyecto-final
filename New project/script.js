const API_URL = "https://rickandmortyapi.com/api/character";
const FAVORITES_KEY = "rm-explorer-favorites";
const THEME_KEY = "rm-explorer-theme";

const state = {
  page: 1,
  totalPages: 1,
  query: "",
  characters: [],
  favorites: loadFavorites(),
};

const btnCargar = document.getElementById("btnCargar");
const btnAnterior = document.getElementById("btnAnterior");
const btnSiguiente = document.getElementById("btnSiguiente");
const btnTema = document.getElementById("btnTema");
const themeIcon = document.getElementById("themeIcon");
const formBusqueda = document.getElementById("formBusqueda");
const inputBusqueda = document.getElementById("busqueda");
const estado = document.getElementById("estado");
const resultados = document.getElementById("resultados");
const paginaActual = document.getElementById("paginaActual");
const listaFavoritos = document.getElementById("listaFavoritos");
const modalDetalle = document.getElementById("modalDetalle");
const contenidoDetalle = document.getElementById("contenidoDetalle");
const btnCerrarDetalle = document.getElementById("btnCerrarDetalle");

function loadFavorites() {
  const saved = localStorage.getItem(FAVORITES_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(state.favorites));
}

function setStatus(message, type = "info") {
  estado.textContent = message;
  estado.dataset.type = type;
}

function buildUrl() {
  const params = new URLSearchParams({ page: state.page });
  if (state.query) params.set("name", state.query);
  return `${API_URL}?${params.toString()}`;
}

async function cargarDatos() {
  resultados.innerHTML = "";
  setStatus("Cargando personajes desde la API...", "loading");
  updatePagination();

  try {
    const response = await fetch(buildUrl());
    if (!response.ok) {
      throw new Error("No se encontraron personajes para esa busqueda.");
    }

    const data = await response.json();
    state.characters = data.results;
    state.totalPages = data.info.pages;

    renderCharacters();
    updatePagination();
    setStatus(`Se cargaron ${data.results.length} personajes correctamente.`, "success");
  } catch (error) {
    state.characters = [];
    state.totalPages = 1;
    resultados.innerHTML = "";
    updatePagination();
    setStatus(`Ups, ocurrio un error: ${error.message}`, "error");
  }
}

function renderCharacters() {
  resultados.innerHTML = "";

  state.characters.forEach((character) => {
    const card = document.createElement("article");
    card.className = "character-card";

    const isFavorite = state.favorites.some((favorite) => favorite.id === character.id);
    card.innerHTML = `
      <img src="${character.image}" alt="${character.name}" loading="lazy">
      <div class="card-body">
        <div class="card-title">
          <h3>${character.name}</h3>
          <button type="button" data-favorite="${character.id}" aria-label="Guardar favorito">
            ${isFavorite ? "★" : "☆"}
          </button>
        </div>
        <p><strong>Estado:</strong> ${character.status}</p>
        <p><strong>Especie:</strong> ${character.species}</p>
        <p><strong>Origen:</strong> ${character.origin.name}</p>
        <button class="detail-button" type="button" data-detail="${character.id}">
          Ver detalle
        </button>
      </div>
    `;

    resultados.appendChild(card);
  });
}

function updatePagination() {
  paginaActual.textContent = `Pagina ${state.page} de ${state.totalPages}`;
  btnAnterior.disabled = state.page <= 1;
  btnSiguiente.disabled = state.page >= state.totalPages;
}

function toggleFavorite(characterId) {
  const character = state.characters.find((item) => item.id === Number(characterId));
  if (!character) return;

  const exists = state.favorites.some((favorite) => favorite.id === character.id);
  state.favorites = exists
    ? state.favorites.filter((favorite) => favorite.id !== character.id)
    : [
        ...state.favorites,
        {
          id: character.id,
          name: character.name,
          image: character.image,
          status: character.status,
          species: character.species,
        },
      ];

  saveFavorites();
  renderCharacters();
  renderFavorites();
}

function renderFavorites() {
  if (!state.favorites.length) {
    listaFavoritos.innerHTML = '<p class="empty-state">Todavia no has guardado favoritos.</p>';
    return;
  }

  listaFavoritos.innerHTML = state.favorites
    .map(
      (favorite) => `
        <article class="favorite-item">
          <img src="${favorite.image}" alt="${favorite.name}">
          <div>
            <h3>${favorite.name}</h3>
            <p>${favorite.species} - ${favorite.status}</p>
          </div>
          <button type="button" data-remove-favorite="${favorite.id}">Quitar</button>
        </article>
      `,
    )
    .join("");
}

function removeFavorite(characterId) {
  state.favorites = state.favorites.filter((favorite) => favorite.id !== Number(characterId));
  saveFavorites();
  renderCharacters();
  renderFavorites();
}

function showDetail(characterId) {
  const character = state.characters.find((item) => item.id === Number(characterId));
  if (!character) return;

  contenidoDetalle.innerHTML = `
    <img src="${character.image}" alt="${character.name}">
    <div>
      <p class="eyebrow">Detalle del personaje</p>
      <h2>${character.name}</h2>
      <p><strong>Estado:</strong> ${character.status}</p>
      <p><strong>Especie:</strong> ${character.species}</p>
      <p><strong>Genero:</strong> ${character.gender}</p>
      <p><strong>Origen:</strong> ${character.origin.name}</p>
      <p><strong>Ubicacion actual:</strong> ${character.location.name}</p>
      <p><strong>Episodios:</strong> ${character.episode.length}</p>
    </div>
  `;

  modalDetalle.showModal();
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeIcon.textContent = theme === "light" ? "☀" : "☾";
  localStorage.setItem(THEME_KEY, theme);
}

btnCargar.addEventListener("click", () => {
  state.page = 1;
  cargarDatos();
});

formBusqueda.addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = inputBusqueda.value.trim();
  state.page = 1;
  cargarDatos();
});

btnAnterior.addEventListener("click", () => {
  if (state.page > 1) {
    state.page -= 1;
    cargarDatos();
  }
});

btnSiguiente.addEventListener("click", () => {
  if (state.page < state.totalPages) {
    state.page += 1;
    cargarDatos();
  }
});

btnTema.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme || "dark";
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

resultados.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  const detailButton = event.target.closest("[data-detail]");

  if (favoriteButton) toggleFavorite(favoriteButton.dataset.favorite);
  if (detailButton) showDetail(detailButton.dataset.detail);
});

listaFavoritos.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-favorite]");
  if (removeButton) removeFavorite(removeButton.dataset.removeFavorite);
});

btnCerrarDetalle.addEventListener("click", () => modalDetalle.close());

applyTheme(localStorage.getItem(THEME_KEY) || "dark");
renderFavorites();
updatePagination();
