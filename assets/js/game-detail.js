
document.addEventListener("DOMContentLoaded", loadGameDetail);

async function loadGameDetail() {
    const container = document.querySelector("#gameDetail");
    const slug = new URLSearchParams(window.location.search).get("slug");

    if (!slug) {
        showDetailError("Game tidak ditentukan.");
        return;
    }

    try {
        const response = await fetch("../data/games.json");

        if (!response.ok) {
            throw new Error("Gagal membaca data game.");
        }

        const games = await response.json();
        const game = games.find(item => item.slug === slug);

        if (!game) {
            showDetailError("Game tidak ditemukan.");
            return;
        }

        renderGameDetail(game);
    } catch (error) {
        console.error(error);
        showDetailError(
            "Data game gagal dimuat. Silakan coba lagi."
        );
    }
}

function showDetailError(message) {
    const container = document.querySelector("#gameDetail");

    if (container) {
        container.innerHTML = `
            <div class="detail-error">
                <h1>Oops!</h1>
                <p>${message}</p>
                <a href="../games.html" class="btn">
                    Back to Games
                </a>
            </div>
        `;
    }
}

function renderGameDetail(game) {
    const container = document.querySelector("#gameDetail");

    document.title = `${game.title} - Mufa Games`;

    const technologies = (game.technology || [])
        .map(item => `<li>${escapeHTML(item)}</li>`)
        .join("");

    const features = (game.features || [])
        .map(item => `<li>${escapeHTML(item)}</li>`)
        .join("");

    const isReleased = game.status === "Released";
    const hasPlayUrl = Boolean(game.playUrl);

    const playButton = isReleased && hasPlayUrl
        ? `<a class="btn" href="../${escapeHTML(game.playUrl)}">Play Now</a>`
        : `<span class="btn btn-disabled" aria-disabled="true">Coming Soon</span>`;

    const githubButton = game.githubUrl
        ? `<a class="btn-secondary" href="${escapeHTML(game.githubUrl)}" target="_blank" rel="noopener noreferrer">View Source</a>`
        : "";

    const cover = game.thumbnail
        ? `<img src="../${escapeHTML(game.thumbnail)}" alt="${escapeHTML(game.title)} thumbnail">`
        : `<div class="detail-cover-placeholder">${escapeHTML(game.title)}</div>`;

    container.innerHTML = `
        <article>
            <div class="detail-hero">
                <div class="detail-cover">
                    ${cover}
                </div>

                <div class="detail-info">
                    <span class="badge">${escapeHTML(game.category)}</span>

                    <h1>${escapeHTML(game.title)}</h1>

                    <p class="detail-description">
                        ${escapeHTML(game.description)}
                    </p>

                    <div class="detail-meta">
                        <div class="meta-item">
                            <span>Status</span>
                            <strong>${escapeHTML(game.status)}</strong>
                        </div>

                        <div class="meta-item">
                            <span>Version</span>
                            <strong>${escapeHTML(game.version)}</strong>
                        </div>

                        <div class="meta-item">
                            <span>Developer</span>
                            <strong>${escapeHTML(game.developer || "Mufa")}</strong>
                        </div>

                        <div class="meta-item">
                            <span>Category</span>
                            <strong>${escapeHTML(game.category)}</strong>
                        </div>
                    </div>

                    <div class="detail-actions">
                        ${playButton}
                        ${githubButton}
                    </div>
                </div>
            </div>

            <section class="detail-section">
                <h2>About This Game</h2>
                <p>${escapeHTML(game.description)}</p>
            </section>

            <section class="detail-section">
                <h2>Features</h2>
                <ul class="detail-list">
                    ${features || "<li>Features will be announced soon.</li>"}
                </ul>
            </section>

            <section class="detail-section">
                <h2>Built With</h2>
                <ul class="detail-list">
                    ${technologies || "<li>Not specified</li>"}
                </ul>
            </section>
        </article>
    `;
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