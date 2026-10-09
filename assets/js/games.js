
let games = [];

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.querySelector("#searchInput");
    const categoryFilter = document.querySelector("#categoryFilter");

    searchInput?.addEventListener("input", filterGames);
    categoryFilter?.addEventListener("change", filterGames);

    if (
        document.querySelector("#gameGrid") ||
        document.querySelector("#featuredGame")
    ) {
        loadGames();
    }
});

async function loadGames() {
    try {
        const response = await fetch("data/games.json");

        if (!response.ok) {
            throw new Error("Failed to load games data.");
        }

        games = await response.json();

        renderGames(games);
        renderFeaturedGame(games);
    } catch (error) {
        console.error(error);

        const gameGrid = document.querySelector("#gameGrid");

        if (gameGrid) {
            gameGrid.innerHTML = `
                <div class="empty-state">
                    <h3>Failed to load games</h3>
                    <p>Please try again later.</p>
                </div>
            `;
        }
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getDetailUrl(game) {
    return `game/template.html?slug=${encodeURIComponent(game.slug)}`;
}

function renderGames(gameList) {
    const gameGrid = document.querySelector("#gameGrid");

    if (!gameGrid) return;

    if (gameList.length === 0) {
        gameGrid.innerHTML = `
            <div class="empty-state">
                <h3>No games found</h3>
                <p>Try another search or category.</p>
            </div>
        `;
        return;
    }

    gameGrid.innerHTML = gameList.map(game => `
        <article class="game-card">
            
            <div class="game-thumbnail">
                ${
                    game.thumbnail
                        ? `<img
                            src="${escapeHTML(game.thumbnail)}"
                            alt="${escapeHTML(game.title)} thumbnail"
                            loading="lazy"
                        >`
                        : `<span>${escapeHTML(game.category)}</span>`
                }
            </div>

            <div class="game-card-content">
                <div class="game-card-header">
                    <h3>${escapeHTML(game.title)}</h3>
                    <span class="badge">${escapeHTML(game.status)}</span>
                </div>

                <p>${escapeHTML(game.description)}</p>

                <div class="game-card-footer">
                    <span>v${escapeHTML(game.version)}</span>

                    <a href="${getDetailUrl(game)}" class="btn btn-small">
                        View Details
                    </a>
                </div>
            </div>
        </article>
    `).join("");
}

function renderFeaturedGame(gameList) {
    const featuredContainer = document.querySelector("#featuredGame");

    if (!featuredContainer || gameList.length === 0) return;

    const game = gameList[0];

    featuredContainer.innerHTML = `
        <div class="featured-content">
            
            <div class="featured-image">
                ${
                    game.thumbnail
                        ? `<img
                            src="${escapeHTML(game.thumbnail)}"
                            alt="${escapeHTML(game.title)} thumbnail"
                            loading="lazy"
                        >`
                        : `<span>${escapeHTML(game.category)}</span>`
                }
            </div>

            <div class="featured-info">
                <span class="badge">${escapeHTML(game.status)}</span>

                <h3>${escapeHTML(game.title)}</h3>

                <p>${escapeHTML(game.description)}</p>

                <div class="featured-meta">
                    <span>Version ${escapeHTML(game.version)}</span>
                    <span>
                        ${(game.technology || [])
                            .map(escapeHTML)
                            .join(" • ")}
                    </span>
                </div>

                <a href="${getDetailUrl(game)}" class="btn">
                    View Details
                </a>
            </div>
        </div>
    `;
}

function filterGames() {
    const searchInput = document.querySelector("#searchInput");
    const categoryFilter = document.querySelector("#categoryFilter");

    const searchValue = searchInput?.value.trim().toLowerCase() || "";
    const categoryValue = categoryFilter?.value || "All";

    const filteredGames = games.filter(game => {
        const matchesSearch =
            game.title.toLowerCase().includes(searchValue) ||
            game.description.toLowerCase().includes(searchValue) ||
            game.category.toLowerCase().includes(searchValue);

        const matchesCategory =
            categoryValue === "All" ||
            game.category === categoryValue;

        return matchesSearch && matchesCategory;
    });

    renderGames(filteredGames);
}