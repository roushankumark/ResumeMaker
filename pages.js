// ============================================================
// Page Renderers — Landing & Portfolio
// ============================================================

function renderLanding() {
    return `
    <div class="page">
        <div class="hero container">
            <div class="hero-badge animate-fade-in-up">✨ AI-Powered Resume Builder</div>
            <h1 class="hero-title animate-fade-in-up delay-1">
                Build Your Dream<br><span class="gradient-text">Resume & Portfolio</span>
            </h1>
            <p class="hero-description animate-fade-in-up delay-2">
                Simply fill in your details in plain English and let our AI transform them into 
                a stunning professional resume and portfolio. Choose from beautiful templates and 
                download your resume as PDF — all in minutes.
            </p>
            <div class="hero-cta animate-fade-in-up delay-3">
                <button class="btn btn-primary btn-lg" onclick="AppState.navigate('builder')">
                    🚀 Start Building
                </button>
                <button class="btn btn-secondary btn-lg" onclick="document.getElementById('features').scrollIntoView({behavior:'smooth'})">
                    Learn More ↓
                </button>
            </div>
            <div class="hero-visual">
                <div class="hero-mockup">
                    <div class="mockup-header"><div class="mockup-dot"></div><div class="mockup-dot"></div><div class="mockup-dot"></div></div>
                    <div class="mockup-body">
                        <div class="mockup-sidebar">
                            <div class="mockup-sidebar-item active" style="width:80%"></div>
                            <div class="mockup-sidebar-item" style="width:70%"></div>
                            <div class="mockup-sidebar-item" style="width:60%"></div>
                            <div class="mockup-sidebar-item" style="width:75%"></div>
                            <div class="mockup-sidebar-item" style="width:50%"></div>
                        </div>
                        <div class="mockup-content">
                            <div class="mockup-line"></div><div class="mockup-line"></div>
                            <div class="mockup-line"></div><div class="mockup-line"></div>
                            <div class="mockup-line"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <section id="features" class="section container">
            <div style="text-align:center">
                <span class="section-label">✦ Features</span>
                <h2 class="section-title">Everything You Need</h2>
                <p class="section-subtitle" style="margin:0 auto">Powerful tools to create professional resumes and portfolios without any design skills.</p>
            </div>
            <div class="features-grid">
                ${[
            { icon: '📝', title: 'Smart Form Builder', desc: 'Step-by-step guided form — just type in plain English. No formatting required.' },
            { icon: '🎨', title: 'Multiple Templates', desc: 'Choose from Minimalist, Professional, and Modern templates that make you stand out.' },
            { icon: '🤖', title: 'AI Suggestions', desc: 'Get intelligent suggestions for your summary, experience, and skills sections.' },
            { icon: '📄', title: 'PDF Download', desc: 'Download your polished resume as a high-quality PDF ready for applications.' },
            { icon: '🌐', title: 'Portfolio Generator', desc: 'Automatically creates a beautiful personal portfolio page from your data.' },
            { icon: '📱', title: 'Mobile Friendly', desc: 'Build your resume on any device — fully responsive design that works everywhere.' }
        ].map((f, i) => `
                    <div class="feature-card animate-fade-in-up delay-${i % 3 + 1}">
                        <div class="feature-icon">${f.icon}</div>
                        <h3 class="feature-title">${f.title}</h3>
                        <p class="feature-desc">${f.desc}</p>
                    </div>
                `).join('')}
            </div>
        </section>

        <section class="section container">
            <div style="text-align:center">
                <span class="section-label">✦ How It Works</span>
                <h2 class="section-title">Three Simple Steps</h2>
            </div>
            <div class="steps-list">
                ${[
            { n: '1', title: 'Fill In Your Details', desc: 'Enter your information step by step — personal info, education, skills, experience, and projects.' },
            { n: '2', title: 'Choose a Template', desc: 'Preview your resume in multiple professional templates and pick the one that fits your style.' },
            { n: '3', title: 'Download & Share', desc: 'Download your resume as PDF and instantly generate a portfolio webpage to share with employers.' }
        ].map(s => `
                    <div class="step-item animate-fade-in-up">
                        <div class="step-number">${s.n}</div>
                        <div class="step-content"><h3>${s.title}</h3><p>${s.desc}</p></div>
                    </div>
                `).join('')}
            </div>
        </section>

        <section class="cta-section container">
            <div class="cta-box">
                <h2 class="section-title">Ready to Build Your Resume?</h2>
                <p class="section-subtitle">Join thousands of professionals who've landed their dream jobs with our builder.</p>
                <button class="btn btn-primary btn-lg" onclick="AppState.navigate('builder')">Get Started — It's Free →</button>
            </div>
        </section>

        <footer class="footer container">
            <p>© 2026 AI Resume & Portfolio Builder. Crafted with ❤️</p>
        </footer>
    </div>`;
}

function renderPortfolio() {
    const d = AppState.resumeData;
    const initials = d.personal.name ? d.personal.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'ME';
    const hasData = d.personal.name;

    if (!hasData) {
        return `<div class="page"><div class="container" style="text-align:center;padding-top:120px">
            <h2 class="section-title">No Data Yet</h2>
            <p class="section-subtitle" style="margin:0 auto var(--space-xl)">Fill out the builder form first to generate your portfolio.</p>
            <button class="btn btn-primary" onclick="AppState.navigate('builder')">Go to Builder</button>
        </div></div>`;
    }

    return `
    <div class="page portfolio-page">
        <div class="container">
            <div class="portfolio-hero">
                <div class="portfolio-avatar animate-fade-in-up">${initials}</div>
                <h1 class="animate-fade-in-up delay-1">${d.personal.name}</h1>
                <p class="tagline animate-fade-in-up delay-2">${d.personal.title || 'Professional'}</p>
                <p class="about-text animate-fade-in-up delay-3">${d.personal.summary || ''}</p>
                <div class="portfolio-nav animate-fade-in-up delay-4">
                    ${d.personal.email ? `<a href="mailto:${d.personal.email}" class="btn btn-secondary btn-sm">✉ Email</a>` : ''}
                    ${d.personal.linkedin ? `<a href="${d.personal.linkedin}" target="_blank" class="btn btn-secondary btn-sm">🔗 LinkedIn</a>` : ''}
                    ${d.personal.website ? `<a href="${d.personal.website}" target="_blank" class="btn btn-secondary btn-sm">🌐 Website</a>` : ''}
                    <button class="btn btn-primary btn-sm" onclick="AppState.navigate('resume')">📄 View Resume</button>
                </div>
            </div>

            ${d.skills.filter(s => s).length ? `
            <section class="portfolio-section" id="p-skills">
                <h2 class="portfolio-section-title">Skills</h2>
                <div class="portfolio-skills-grid">
                    ${d.skills.filter(s => s).map(s => `<div class="portfolio-skill-card">⚡ ${s}</div>`).join('')}
                </div>
            </section>` : ''}

            ${d.experience.filter(e => e.company).length ? `
            <section class="portfolio-section" id="p-experience">
                <h2 class="portfolio-section-title">Experience</h2>
                <div class="portfolio-timeline">
                    ${d.experience.filter(e => e.company).map(e => `
                        <div class="timeline-item">
                            <h3>${e.role || 'Role'}</h3>
                            <div class="timeline-company">${e.company}</div>
                            <div class="timeline-date">${e.startDate || ''}${e.endDate ? ' — ' + e.endDate : ''}</div>
                            <p>${e.description || ''}</p>
                        </div>
                    `).join('')}
                </div>
            </section>` : ''}

            ${d.projects.filter(p => p.name).length ? `
            <section class="portfolio-section" id="p-projects">
                <h2 class="portfolio-section-title">Projects</h2>
                <div class="portfolio-projects-grid">
                    ${d.projects.filter(p => p.name).map(p => `
                        <div class="portfolio-project-card">
                            <h3>${p.name}</h3>
                            <p>${p.description || ''}</p>
                            ${p.technologies ? `<div class="project-tech-tags">${p.technologies.split(',').map(t => `<span class="project-tech-tag">${t.trim()}</span>`).join('')}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            </section>` : ''}

            <section class="portfolio-section" id="p-contact">
                <h2 class="portfolio-section-title">Contact</h2>
                <div class="contact-info">
                    <p>Interested in working together? Let's connect!</p>
                    <div class="contact-links">
                        ${d.personal.email ? `<span class="contact-link-item">✉ ${d.personal.email}</span>` : ''}
                        ${d.personal.phone ? `<span class="contact-link-item">📱 ${d.personal.phone}</span>` : ''}
                        ${d.personal.location ? `<span class="contact-link-item">📍 ${d.personal.location}</span>` : ''}
                    </div>
                </div>
            </section>
        </div>
        <footer class="footer container"><p>© 2026 ${d.personal.name || 'My Portfolio'}</p></footer>
    </div>`;
}
