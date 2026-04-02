// ============================================================
// App Entry Point — Router & Renderer v2
// ============================================================

function renderApp() {
    const app = document.getElementById('app');
    let html = '';

    // Navbar
    html += `
    <nav class="navbar">
        <div class="navbar-inner">
            <div class="navbar-logo" onclick="AppState.navigate('landing')">
                <div class="logo-icon">⚡</div>
                <span>ResumeAI</span>
            </div>
            <button class="mobile-menu-toggle" onclick="toggleMobileMenu(event)" aria-label="Menu">☰</button>
            <div class="navbar-nav" id="mobile-nav">
                <a class="nav-link ${AppState.currentPage === 'landing' ? 'active' : ''}" onclick="navTo('landing')">Home</a>
                <a class="nav-link ${AppState.currentPage === 'builder' ? 'active' : ''}" onclick="navTo('builder')">Builder</a>
                <a class="nav-link ${AppState.currentPage === 'resume' ? 'active' : ''}" onclick="navTo('resume')">Resume</a>
                <a class="nav-link ${AppState.currentPage === 'portfolio' ? 'active' : ''}" onclick="navTo('portfolio')">Portfolio</a>
                <button class="btn btn-primary btn-sm" onclick="navTo('builder')">Get Started</button>
            </div>
        </div>
    </nav>`;

    // Page content
    switch (AppState.currentPage) {
        case 'landing': html += renderLanding(); break;
        case 'builder': html += renderBuilder(); break;
        case 'resume': html += renderResumePage(); break;
        case 'portfolio': html += renderPortfolio(); break;
    }

    app.innerHTML = html;

    // Auto-fit zoom on resume page
    if (AppState.currentPage === 'resume') {
        requestAnimationFrame(() => zoomResume(0));
    }
}

function toggleMobileMenu(e) {
    e.stopPropagation();
    const nav = document.getElementById('mobile-nav');
    if (nav) nav.classList.toggle('open');
}

function navTo(page) {
    const nav = document.getElementById('mobile-nav');
    if (nav) nav.classList.remove('open');
    AppState.navigate(page);
}

// Close mobile menu on outside click
document.addEventListener('click', (e) => {
    const nav = document.getElementById('mobile-nav');
    if (nav && nav.classList.contains('open') && !e.target.closest('.navbar-inner')) {
        nav.classList.remove('open');
    }
});

// Subscribe to state changes
AppState.subscribe(renderApp);

// Initial render
document.addEventListener('DOMContentLoaded', () => {
    renderApp();
});
