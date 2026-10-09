
function renderNavbar() {
    const navbar = document.querySelector("#navbar");
    if (!navbar) return;

    const path = window.location.pathname.toLowerCase();

    const currentPage = path.endsWith("/games.html")
        ? "games"
        : path.endsWith("/about.html")
            ? "about"
            : path.endsWith("/index.html") || path.endsWith("/")
                ? "home"
                : "";

    const links = [
        { id: "home", label: "Home", href: "index.html" },
        { id: "games", label: "Games", href: "games.html" },
        { id: "about", label: "About", href: "about.html" }
    ];

    
    const isDetailPage = path.includes("/game/");
    const basePath = isDetailPage ? "../" : "";

    navbar.innerHTML = `
        <nav class="navbar">
            <div class="container navbar-container">
                <a href="index.html" class="logo">
                    MUFA <span>GAMES</span>
                </a>

                <button
                    class="menu-toggle"
                    id="menuToggle"
                    aria-label="Toggle navigation"
                    aria-expanded="false"
                    aria-controls="navLinks"
                >☰</button>

                <div class="nav-links" id="navLinks">
                    ${links.map(link => `
                        <a
                            href="${link.href}"
                            ${currentPage === link.id
                                ? 'aria-current="page"'
                                : ""}
                        >${link.label}</a>
                    `).join("")}
                </div>
            </div>
        </nav>
    `;
}


function renderFooter() {
    const footer = document.querySelector("#footer");

    if (!footer) return;

    footer.innerHTML = `
        <footer class="footer">
            <div class="container">

                <div class="footer-content">

                    <div>
                        <h3>MUFA GAMES</h3>
                        <p>
                            Play. Create. Have Fun.
                        </p>
                    </div>

                    <div>
                        <p>
                            A collection of web games made by Mufa.
                        </p>
                    </div>

                </div>

                <div class="footer-bottom">
                    <p>
                        © 2026 Mufa Games. All rights reserved.
                    </p>
                </div>

            </div>
        </footer>
    `;
}