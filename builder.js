// ============================================================
// Builder Page — Multi-Step Form
// ============================================================

function renderBuilder() {
    const step = AppState.currentStep;
    const d = AppState.resumeData;
    const progress = ((step + 1) / STEPS.length) * 100;

    return `
    <div class="page">
        <div class="container">
            <div class="builder-layout">
                <aside class="builder-sidebar">
                    <div class="builder-steps">
                        ${STEPS.map((s, i) => `
                            <div class="builder-step ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}" onclick="AppState.setStep(${i})">
                                <div class="step-indicator">${i < step ? '✓' : i + 1}</div>
                                <span>${s.icon} ${s.label}</span>
                            </div>
                        `).join('')}
                    </div>
                </aside>
                <main class="builder-main">
                    ${renderFormStep(step, d)}
                    <div class="form-nav">
                        <div class="form-progress">
                            <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
                            <span>Step ${step + 1} of ${STEPS.length}</span>
                        </div>
                        <div style="display:flex;gap:var(--space-sm)">
                            ${step > 0 ? `<button class="btn btn-secondary" onclick="AppState.setStep(${step - 1})">← Back</button>` : ''}
                            ${step < STEPS.length - 1
            ? `<button class="btn btn-primary" onclick="AppState.setStep(${step + 1})">Next →</button>`
            : `<button class="btn btn-primary" onclick="AppState.navigate('resume')">Preview Resume →</button>`
        }
                        </div>
                    </div>
                </main>
            </div>
        </div>
    </div>`;
}

function renderFormStep(step, d) {
    switch (step) {
        case 0: return renderPersonalStep(d);
        case 1: return renderEducationStep(d);
        case 2: return renderSkillsStep(d);
        case 3: return renderExperienceStep(d);
        case 4: return renderProjectsStep(d);
        case 5: return renderExtrasStep(d);
        default: return '';
    }
}

function renderPersonalStep(d) {
    return `
    <div class="form-header"><h2>👤 Personal Information</h2><p>Let's start with the basics. Tell us about yourself.</p></div>
    <div class="form-grid">
        <div class="form-group">
            <label class="form-label">Full Name</label>
            <input class="form-input" placeholder="e.g. Alex Johnson" value="${d.personal.name}" oninput="AppState.updatePersonal('name', this.value)">
        </div>
        <div class="form-group">
            <label class="form-label">Professional Title</label>
            <input class="form-input" placeholder="e.g. Senior Software Engineer" value="${d.personal.title}" oninput="AppState.updatePersonal('title', this.value)">
        </div>
        <div class="form-group">
            <label class="form-label">Email</label>
            <input class="form-input" type="email" placeholder="alex@email.com" value="${d.personal.email}" oninput="AppState.updatePersonal('email', this.value)">
        </div>
        <div class="form-group">
            <label class="form-label">Phone</label>
            <input class="form-input" placeholder="+1 (555) 123-4567" value="${d.personal.phone}" oninput="AppState.updatePersonal('phone', this.value)">
        </div>
        <div class="form-group">
            <label class="form-label">Location</label>
            <input class="form-input" placeholder="San Francisco, CA" value="${d.personal.location}" oninput="AppState.updatePersonal('location', this.value)">
        </div>
        <div class="form-group">
            <label class="form-label">LinkedIn URL</label>
            <input class="form-input" placeholder="linkedin.com/in/alexjohnson" value="${d.personal.linkedin}" oninput="AppState.updatePersonal('linkedin', this.value)">
        </div>
        <div class="form-group full-width">
            <label class="form-label">Website / Portfolio URL</label>
            <input class="form-input" placeholder="alexjohnson.dev" value="${d.personal.website}" oninput="AppState.updatePersonal('website', this.value)">
        </div>
        <div class="form-group full-width">
            <label class="form-label">Professional Summary
                <button class="btn btn-ghost btn-sm" onclick="applySuggestion('summary')" style="margin-left:auto">🤖 AI Suggest</button>
            </label>
            <textarea class="form-textarea" placeholder="Write a brief professional summary in plain English..." oninput="AppState.updatePersonal('summary', this.value)">${d.personal.summary}</textarea>
        </div>
    </div>`;
}

function renderEducationStep(d) {
    return `
    <div class="form-header"><h2>🎓 Education</h2><p>Add your educational background.</p></div>
    <div class="form-grid single-col">
        <div class="dynamic-list">
            ${d.education.map((e, i) => `
                <div class="dynamic-list-item">
                    ${d.education.length > 1 ? `<button class="remove-btn" onclick="AppState.removeListItem('education', ${i})">✕</button>` : ''}
                    <div class="form-grid">
                        <div class="form-group">
                            <label class="form-label">School / University</label>
                            <input class="form-input" placeholder="e.g. MIT" value="${e.school}" oninput="AppState.updateListItem('education', ${i}, 'school', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Degree</label>
                            <input class="form-input" placeholder="e.g. Bachelor of Science" value="${e.degree}" oninput="AppState.updateListItem('education', ${i}, 'degree', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Field of Study</label>
                            <input class="form-input" placeholder="e.g. Computer Science" value="${e.field}" oninput="AppState.updateListItem('education', ${i}, 'field', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">GPA (optional)</label>
                            <input class="form-input" placeholder="e.g. 3.8/4.0" value="${e.gpa}" oninput="AppState.updateListItem('education', ${i}, 'gpa', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Start Date</label>
                            <input class="form-input" placeholder="e.g. Aug 2018" value="${e.startDate}" oninput="AppState.updateListItem('education', ${i}, 'startDate', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">End Date</label>
                            <input class="form-input" placeholder="e.g. May 2022" value="${e.endDate}" oninput="AppState.updateListItem('education', ${i}, 'endDate', this.value)">
                        </div>
                    </div>
                </div>
            `).join('')}
            <button class="add-item-btn" onclick="AppState.addListItem('education', {school:'',degree:'',field:'',startDate:'',endDate:'',gpa:''})">+ Add Education</button>
        </div>
    </div>`;
}

function renderSkillsStep(d) {
    return `
    <div class="form-header"><h2>⚡ Skills</h2><p>List your key skills — one per field.
        <button class="btn btn-ghost btn-sm" onclick="applySuggestion('skills')" style="margin-left:8px">🤖 AI Suggest</button>
    </p></div>
    <div class="form-grid single-col">
        <div class="dynamic-list">
            ${d.skills.map((s, i) => `
                <div style="display:flex;gap:var(--space-sm);align-items:center">
                    <input class="form-input" placeholder="e.g. JavaScript, React, Python..." value="${s}" oninput="AppState.updateListItem('skills', ${i}, this.value)">
                    ${d.skills.length > 1 ? `<button class="remove-btn" style="position:static;flex-shrink:0" onclick="AppState.removeListItem('skills', ${i})">✕</button>` : ''}
                </div>
            `).join('')}
            <button class="add-item-btn" onclick="AppState.addListItem('skills', '')">+ Add Skill</button>
        </div>
    </div>`;
}

function renderExperienceStep(d) {
    return `
    <div class="form-header"><h2>💼 Work Experience</h2><p>Describe your work experience in plain English.</p></div>
    <div class="form-grid single-col">
        <div class="dynamic-list">
            ${d.experience.map((e, i) => `
                <div class="dynamic-list-item">
                    ${d.experience.length > 1 ? `<button class="remove-btn" onclick="AppState.removeListItem('experience', ${i})">✕</button>` : ''}
                    <div class="form-grid">
                        <div class="form-group">
                            <label class="form-label">Company</label>
                            <input class="form-input" placeholder="e.g. Google" value="${e.company}" oninput="AppState.updateListItem('experience', ${i}, 'company', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Role / Title</label>
                            <input class="form-input" placeholder="e.g. Software Engineer" value="${e.role}" oninput="AppState.updateListItem('experience', ${i}, 'role', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Start Date</label>
                            <input class="form-input" placeholder="e.g. Jan 2020" value="${e.startDate}" oninput="AppState.updateListItem('experience', ${i}, 'startDate', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">End Date</label>
                            <input class="form-input" placeholder="e.g. Present" value="${e.endDate}" oninput="AppState.updateListItem('experience', ${i}, 'endDate', this.value)">
                        </div>
                        <div class="form-group full-width">
                            <label class="form-label">Description
                                <button class="btn btn-ghost btn-sm" onclick="applySuggestion('experience', ${i})" style="margin-left:auto">🤖 AI Suggest</button>
                            </label>
                            <textarea class="form-textarea" placeholder="Describe what you did in plain English..." oninput="AppState.updateListItem('experience', ${i}, 'description', this.value)">${e.description}</textarea>
                        </div>
                    </div>
                </div>
            `).join('')}
            <button class="add-item-btn" onclick="AppState.addListItem('experience', {company:'',role:'',startDate:'',endDate:'',description:''})">+ Add Experience</button>
        </div>
    </div>`;
}

function renderProjectsStep(d) {
    return `
    <div class="form-header"><h2>🚀 Projects</h2><p>Showcase your best work.</p></div>
    <div class="form-grid single-col">
        <div class="dynamic-list">
            ${d.projects.map((p, i) => `
                <div class="dynamic-list-item">
                    ${d.projects.length > 1 ? `<button class="remove-btn" onclick="AppState.removeListItem('projects', ${i})">✕</button>` : ''}
                    <div class="form-grid">
                        <div class="form-group">
                            <label class="form-label">Project Name</label>
                            <input class="form-input" placeholder="e.g. TaskFlow App" value="${p.name}" oninput="AppState.updateListItem('projects', ${i}, 'name', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Technologies</label>
                            <input class="form-input" placeholder="e.g. React, Node.js, MongoDB" value="${p.technologies}" oninput="AppState.updateListItem('projects', ${i}, 'technologies', this.value)">
                        </div>
                        <div class="form-group full-width">
                            <label class="form-label">Description
                                <button class="btn btn-ghost btn-sm" onclick="applySuggestion('projects', ${i})" style="margin-left:auto">🤖 AI Suggest</button>
                            </label>
                            <textarea class="form-textarea" placeholder="Describe the project..." oninput="AppState.updateListItem('projects', ${i}, 'description', this.value)">${p.description}</textarea>
                        </div>
                        <div class="form-group full-width">
                            <label class="form-label">Project Link (optional)</label>
                            <input class="form-input" placeholder="https://github.com/..." value="${p.link}" oninput="AppState.updateListItem('projects', ${i}, 'link', this.value)">
                        </div>
                    </div>
                </div>
            `).join('')}
            <button class="add-item-btn" onclick="AppState.addListItem('projects', {name:'',description:'',technologies:'',link:''})">+ Add Project</button>
        </div>
    </div>`;
}

function renderExtrasStep(d) {
    return `
    <div class="form-header"><h2>🏆 Certifications & Achievements</h2><p>Add any certifications, awards, or notable achievements.</p></div>
    <div class="form-grid single-col">
        <h3 style="color:var(--text-heading);font-size:var(--text-base);margin-bottom:var(--space-sm)">Certifications</h3>
        <div class="dynamic-list">
            ${d.certifications.map((c, i) => `
                <div class="dynamic-list-item">
                    ${d.certifications.length > 1 ? `<button class="remove-btn" onclick="AppState.removeListItem('certifications', ${i})">✕</button>` : ''}
                    <div class="form-grid">
                        <div class="form-group">
                            <label class="form-label">Certification Name</label>
                            <input class="form-input" placeholder="e.g. AWS Solutions Architect" value="${c.name}" oninput="AppState.updateListItem('certifications', ${i}, 'name', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Issuing Organization</label>
                            <input class="form-input" placeholder="e.g. Amazon Web Services" value="${c.issuer}" oninput="AppState.updateListItem('certifications', ${i}, 'issuer', this.value)">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Date</label>
                            <input class="form-input" placeholder="e.g. Mar 2023" value="${c.date}" oninput="AppState.updateListItem('certifications', ${i}, 'date', this.value)">
                        </div>
                    </div>
                </div>
            `).join('')}
            <button class="add-item-btn" onclick="AppState.addListItem('certifications', {name:'',issuer:'',date:''})">+ Add Certification</button>
        </div>
        <h3 style="color:var(--text-heading);font-size:var(--text-base);margin-top:var(--space-xl);margin-bottom:var(--space-sm)">Achievements</h3>
        <div class="dynamic-list">
            ${d.achievements.map((a, i) => `
                <div style="display:flex;gap:var(--space-sm);align-items:center">
                    <input class="form-input" placeholder="e.g. Won 1st place at HackMIT 2023" value="${a}" oninput="AppState.updateListItem('achievements', ${i}, this.value)">
                    ${d.achievements.length > 1 ? `<button class="remove-btn" style="position:static;flex-shrink:0" onclick="AppState.removeListItem('achievements', ${i})">✕</button>` : ''}
                </div>
            `).join('')}
            <button class="add-item-btn" onclick="AppState.addListItem('achievements', '')">+ Add Achievement</button>
        </div>
    </div>`;
}

// AI Suggestion handler
function applySuggestion(type, index) {
    const suggestions = AI_SUGGESTIONS[type];
    if (!suggestions) return;
    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];

    if (type === 'summary') {
        AppState.updatePersonal('summary', suggestion);
        showToast('AI suggestion applied to summary!', 'success');
    } else if (type === 'experience' && index !== undefined) {
        AppState.updateListItem('experience', index, 'description', suggestion);
        showToast('AI suggestion applied!', 'success');
    } else if (type === 'projects' && index !== undefined) {
        AppState.updateListItem('projects', index, 'description', suggestion);
        showToast('AI suggestion applied!', 'success');
    } else if (type === 'skills') {
        const skillSet = suggestion.split(', ');
        AppState.resumeData.skills = skillSet;
        showToast(`Added ${skillSet.length} skill suggestions!`, 'success');
    }
    AppState.notify();
}
