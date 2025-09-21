const API_KEY = "4b8cc98239119ff31a8c9547c9986139";
const PAGE_SIZE = 6;

let state = { query: "latest", page: 1, totalResults: 0 };

const searchInput = document.getElementById("search");
const container = document.getElementById("news-container");
const paginationEl = document.getElementById("pagination");
const metaEl = document.getElementById("meta");

// Simple debounce helper
const debounce = (fn, delay = 400) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
};

async function fetchNews(query = "latest", page = 1) {
  container.innerHTML = "<p>Loading...</p>";
  paginationEl.innerHTML = "";
  metaEl.textContent = "";

  try {
    const q = encodeURIComponent(query || "latest");
    const url = `https://gnews.io/api/v4/search?q=${q}&lang=en&max=${PAGE_SIZE}&page=${page}&apikey=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} - ${res.statusText}`);

    const data = await res.json();
    console.log("API Response:", data); // 👈 Debugging purpose
    state.totalResults = data.totalArticles || 0;

    renderArticles(data.articles || []);
    renderPagination(state.page, state.totalResults);
    metaEl.textContent = `${state.totalResults} results (page ${state.page})`;
  } catch (err) {
    container.innerHTML = `<p style="color:red">Error: ${err.message}</p>`;
  }
}

function renderArticles(articles) {
  if (!articles || articles.length === 0) {
    container.innerHTML = "<p>No articles found.</p>";
    return;
  }

  container.innerHTML = articles
    .map((a) => {
      let imgTag = "";
      if (a.image && a.image.startsWith("http")) {
        imgTag = `<img src="${a.image}" alt="news image" style="width:200px;height:150px;object-fit:cover;">`;
      } else {
        imgTag = `<img src="https://via.placeholder.com/200x150?text=No+Image" alt="placeholder image" style="width:200px;height:150px;object-fit:cover;">`;
      }

      const desc = a.description ? `<p>${a.description}</p>` : "";
      const published = a.publishedAt
        ? new Date(a.publishedAt).toLocaleString()
        : "";

      return `
        <article class="article">
          ${imgTag}
          <div class="right">
            <a href="${a.url}" target="_blank" rel="noreferrer">
              ${a.title || "(No title)"}
            </a>
            ${desc}
            <small>${a.source?.name || ""} • ${published}</small>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPagination(page, totalResults) {
  const totalPages = Math.max(1, Math.ceil((totalResults || 0) / PAGE_SIZE));
  paginationEl.innerHTML = `
    <button id="prev" ${page <= 1 ? "disabled" : ""}>Prev</button>
    <span>Page ${page} / ${totalPages}</span>
    <button id="next" ${page >= totalPages ? "disabled" : ""}>Next</button>
  `;

  document.getElementById("prev").addEventListener("click", () => {
    if (state.page > 1) {
      state.page--;
      fetchNews(state.query, state.page);
    }
  });

  document.getElementById("next").addEventListener("click", () => {
    if (state.page < totalPages) {
      state.page++;
      fetchNews(state.query, state.page);
    }
  });
}

// Wire up input with debounce
const onSearch = debounce((val) => {
  state.query = val.trim() || "latest";
  state.page = 1;
  fetchNews(state.query, state.page);
}, 600);

searchInput.addEventListener("input", (e) => onSearch(e.target.value));

// First Load
fetchNews(state.query, state.page);