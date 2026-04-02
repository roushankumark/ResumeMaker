// ============================================================
// Resume Preview & Templates — v4 FINAL
// FIXED: Bulletproof PDF/DOCX downloads with correct
// extensions, MIME types, and dynamic file names
// ============================================================

let resumeZoom = 100;
let isFullscreen = false;

// ---- Shared filename utility ----
function getCleanFileName() {
    const name = (AppState.resumeData.personal.name || 'My_Resume').trim();
    return name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
}

function renderResumePage() {
    const d = AppState.resumeData;
    const t = AppState.selectedTemplate;

    return `
    <div class="page">
        <div class="container">
            <div class="preview-layout">
                <aside class="preview-controls no-print">
                    <div class="template-selector">
                        <h3>🎨 Choose Template</h3>
                        <div class="template-list">
                            ${[
            { id: 'minimalist', name: 'Minimalist', desc: 'Clean & simple', icon: '◻' },
            { id: 'professional', name: 'Professional', desc: 'With sidebar', icon: '◫' },
            { id: 'modern', name: 'Modern', desc: 'Bold header', icon: '◳' },
            { id: 'executive', name: 'A4 Executive', desc: 'ATS-ready', icon: '▣' }
        ].map(tpl => `
                                <div class="template-option ${t === tpl.id ? 'selected' : ''}" onclick="AppState.setTemplate('${tpl.id}')">
                                    <div class="template-thumb">${tpl.icon}</div>
                                    <div class="template-info"><h4>${tpl.name}</h4><p>${tpl.desc}</p></div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="ai-panel">
                        <h3>🤖 AI Suggestions</h3>
                        <p>Click a suggestion to apply it to your resume.</p>
                        <button class="btn btn-accent btn-sm" style="width:100%;margin-bottom:var(--space-md)" onclick="generateAISuggestions()">Generate Suggestions</button>
                        <div id="ai-suggestions-list"></div>
                    </div>
                    <button class="btn btn-primary" style="width:100%" onclick="showDownloadModal()">
                        📥 Download Resume
                    </button>
                    <button class="btn btn-secondary" style="width:100%" onclick="openFullscreen()">
                        🔍 Fullscreen Preview
                    </button>
                    <button class="btn btn-secondary" style="width:100%" onclick="AppState.navigate('portfolio')">
                        🌐 View Portfolio
                    </button>
                    <button class="btn btn-ghost" style="width:100%" onclick="AppState.navigate('builder')">
                        ← Edit Details
                    </button>
                </aside>
                <div class="resume-wrapper">
                    <div class="resume-zoom-controls no-print">
                        <button onclick="zoomResume(-10)">−</button>
                        <span id="zoom-label">${resumeZoom}%</span>
                        <button onclick="zoomResume(10)">+</button>
                        <button onclick="zoomResume(0)" style="font-size:.7rem;width:auto;padding:0 10px">Fit</button>
                    </div>
                    <div class="resume-paper-container" id="resume-scaler" style="transform:scale(${resumeZoom / 100});transform-origin:top center">
                        <div id="resume-content" class="resume-paper">
                            ${renderTemplate(t, d)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>`;
}

function zoomResume(delta) {
    if (delta === 0) {
        const wrapper = document.querySelector('.resume-wrapper');
        if (wrapper) {
            const avail = wrapper.clientWidth - 16;
            resumeZoom = Math.min(100, Math.round((avail / 800) * 100));
        }
    } else {
        resumeZoom = Math.max(30, Math.min(150, resumeZoom + delta));
    }
    const scaler = document.getElementById('resume-scaler');
    const label = document.getElementById('zoom-label');
    if (scaler) scaler.style.transform = `scale(${resumeZoom / 100})`;
    if (label) label.textContent = resumeZoom + '%';
}

function openFullscreen() {
    isFullscreen = true;
    const d = AppState.resumeData;
    const t = AppState.selectedTemplate;
    const overlay = document.createElement('div');
    overlay.className = 'fullscreen-overlay';
    overlay.id = 'fullscreen-overlay';
    overlay.innerHTML = `
        <div class="fullscreen-header">
            <h3>Resume Preview</h3>
            <button class="btn btn-secondary btn-sm" onclick="closeFullscreen()">✕ Close</button>
        </div>
        <div class="fullscreen-body">
            <div class="resume-paper">${renderTemplate(t, d)}</div>
        </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
}

function closeFullscreen() {
    isFullscreen = false;
    const el = document.getElementById('fullscreen-overlay');
    if (el) el.remove();
    document.body.style.overflow = '';
}

// ================================================================
// Download Modal
// ================================================================
function showDownloadModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'download-modal';
    overlay.onclick = e => { if (e.target === overlay) closeDownloadModal(); };
    overlay.innerHTML = `
        <div class="modal-box">
            <button class="modal-close" onclick="closeDownloadModal()">✕</button>
            <h2>📥 Download Resume</h2>
            <p>Choose your preferred format</p>
            <div class="modal-options">
                <div class="modal-option" id="pdf-opt" onclick="handleDownload('pdf')">
                    <div class="opt-icon pdf-icon">📄</div>
                    <div><h4>Download as PDF</h4><p>High-quality, print-ready A4 format</p></div>
                </div>
                <div class="modal-option" id="docx-opt" onclick="handleDownload('docx')">
                    <div class="opt-icon docx-icon">📝</div>
                    <div><h4>Download as Word (.docx)</h4><p>Editable document with formatting</p></div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
}

function closeDownloadModal() {
    const el = document.getElementById('download-modal');
    if (el) el.remove();
    document.body.style.overflow = '';
}

function handleDownload(format) {
    closeDownloadModal();
    // Small delay to let modal close cleanly
    setTimeout(() => {
        if (format === 'pdf') downloadPDF();
        else if (format === 'docx') downloadDOCX();
    }, 200);
}

// ================================================================
// UNIVERSAL FORCED DOWNLOAD — ensures correct extension & MIME
// This is the single function that triggers the actual file save
// ================================================================
function forceDownload(blob, fileName, mimeType) {
    // 1. Re-create the blob with the explicit MIME type
    const typedBlob = new Blob([blob], { type: mimeType });

    // 2. Use FileSaver.js natively
    if (typeof window.saveAs !== 'undefined') {
        window.saveAs(typedBlob, fileName);
    } else {
        // Fallback Native Save
        const link = document.createElement("a");
        link.href = URL.createObjectURL(typedBlob);
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
        }, 100);
    }
}

// ================================================================
// PDF DOWNLOAD — FINAL FIX
// Uses html2pdf to generate blob, then forceDownload with .pdf
// ================================================================
function downloadPDF() {
    showToast('Generating PDF — please wait...', 'info');

    const d = AppState.resumeData;
    const t = AppState.selectedTemplate;
    const fileName = getCleanFileName() + '_Resume.pdf';

    // Create offscreen container at full 800px width
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'position:fixed;left:-9999px;top:0;width:800px;z-index:-1;background:#fff;';
    const paper = document.createElement('div');
    paper.className = 'resume-paper';
    paper.style.cssText = 'width:800px;margin:0;box-shadow:none;border-radius:0;background:#fff;';
    paper.innerHTML = renderTemplate(t, d);
    wrapper.appendChild(paper);
    document.body.appendChild(wrapper);

    const opt = {
        margin: [10, 0, 10, 0],
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false, width: 800, scrollY: 0 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    // Generate blob, NOT auto-save — we handle save ourselves
    html2pdf().set(opt).from(paper).outputPdf('blob')
        .then(pdfBlob => {
            // Ensure the filename is sanitized and includes the extension
            const user_name = d.personal.name || 'My_Resume';
            const finalFileName = user_name.replace(/\\s+/g, '_') + "_Resume.pdf";
            // Call the function with explicit MIME
            forceDownload(pdfBlob, finalFileName, 'application/pdf');
            showToast('✅ PDF downloaded: ' + finalFileName, 'success');
        })
        .catch(err => {
            console.error('PDF generation error:', err);
            // Fallback: try using .save() method
            try {
                html2pdf().set({ ...opt, filename: fileName }).from(paper).save()
                    .then(() => showToast('PDF downloaded!', 'success'))
                    .catch(() => {
                        showToast('PDF failed. Using browser print...', 'error');
                        window.print();
                    });
            } catch (e2) {
                showToast('PDF export failed. Try browser print (Ctrl+P).', 'error');
                window.print();
            }
        })
        .finally(() => {
            try { document.body.removeChild(wrapper); } catch (e) { }
        });
}

// ================================================================
// DOCX DOWNLOAD — FINAL FIX
// Uses docx library to build document, Packer to get ArrayBuffer,
// then forceDownload with explicit .docx MIME
// ================================================================
function downloadDOCX() {
    const d = AppState.resumeData;
    showToast('Generating Word document...', 'info');

    if (typeof docx === 'undefined') {
        showToast('Word library not loaded. Please check internet connection and refresh.', 'error');
        return;
    }

    const fileName = getCleanFileName() + '_Resume.docx';

    try {
        const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle } = docx;
        const children = [];

        // ---- Name ----
        children.push(new Paragraph({
            children: [new TextRun({ text: d.personal.name || 'Your Name', bold: true, size: 36, font: 'Calibri' })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 }
        }));

        // ---- Title ----
        if (d.personal.title) {
            children.push(new Paragraph({
                children: [new TextRun({ text: d.personal.title, size: 22, color: '555555', font: 'Calibri' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 100 }
            }));
        }

        // ---- Contact ----
        const contacts = [d.personal.email, d.personal.phone, d.personal.location, d.personal.linkedin, d.personal.website].filter(Boolean);
        if (contacts.length) {
            children.push(new Paragraph({
                children: [new TextRun({ text: contacts.join('  |  '), size: 18, color: '777777', font: 'Calibri' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 160 }
            }));
        }

        // ---- Divider ----
        children.push(new Paragraph({
            border: { bottom: { color: '4472C4', space: 1, style: BorderStyle.SINGLE, size: 6 } },
            spacing: { after: 200 }
        }));

        // ---- Section helper ----
        function addSection(title, items) {
            children.push(new Paragraph({
                children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 22, font: 'Calibri', color: '2E4057' })],
                spacing: { before: 200, after: 100 },
                border: { bottom: { color: 'CCCCCC', space: 1, style: BorderStyle.SINGLE, size: 1 } }
            }));
            items.forEach(item => children.push(item));
        }

        // Summary
        if (d.personal.summary) {
            addSection('Professional Summary', [
                new Paragraph({
                    children: [new TextRun({ text: d.personal.summary, size: 20, font: 'Calibri', color: '333333' })],
                    spacing: { after: 100 }
                })
            ]);
        }

        // Experience
        const exps = d.experience.filter(e => e.company);
        if (exps.length) {
            const items = [];
            exps.forEach(e => {
                items.push(new Paragraph({
                    children: [
                        new TextRun({ text: (e.role || 'Role') + ' — ' + e.company, bold: true, size: 21, font: 'Calibri' }),
                        new TextRun({ text: '    ' + (e.startDate || '') + (e.endDate ? ' – ' + e.endDate : ''), size: 18, color: '888888', font: 'Calibri' })
                    ],
                    spacing: { before: 60, after: 30 }
                }));
                if (e.description) {
                    items.push(new Paragraph({
                        children: [new TextRun({ text: e.description, size: 19, color: '444444', font: 'Calibri' })],
                        spacing: { after: 80 }
                    }));
                }
            });
            addSection('Work Experience', items);
        }

        // Education
        const edus = d.education.filter(e => e.school);
        if (edus.length) {
            const items = [];
            edus.forEach(e => {
                items.push(new Paragraph({
                    children: [
                        new TextRun({ text: (e.degree || 'Degree') + ' in ' + (e.field || 'Field') + ' — ' + e.school, bold: true, size: 21, font: 'Calibri' }),
                        new TextRun({ text: '    ' + (e.startDate || '') + (e.endDate ? ' – ' + e.endDate : '') + (e.gpa ? ' | GPA: ' + e.gpa : ''), size: 18, color: '888888', font: 'Calibri' })
                    ],
                    spacing: { before: 60, after: 60 }
                }));
            });
            addSection('Education', items);
        }

        // Skills
        const skills = d.skills.filter(s => s);
        if (skills.length) {
            addSection('Technical Skills', [
                new Paragraph({
                    children: [new TextRun({ text: skills.join('  •  '), size: 20, color: '333333', font: 'Calibri' })],
                    spacing: { after: 100 }
                })
            ]);
        }

        // Projects
        const projs = d.projects.filter(p => p.name);
        if (projs.length) {
            const items = [];
            projs.forEach(p => {
                const runs = [new TextRun({ text: p.name, bold: true, size: 21, font: 'Calibri' })];
                if (p.technologies) runs.push(new TextRun({ text: '  (' + p.technologies + ')', size: 18, color: '888888', font: 'Calibri' }));
                items.push(new Paragraph({ children: runs, spacing: { before: 60, after: 30 } }));
                if (p.description) {
                    items.push(new Paragraph({
                        children: [new TextRun({ text: p.description, size: 19, color: '444444', font: 'Calibri' })],
                        spacing: { after: 80 }
                    }));
                }
            });
            addSection('Projects', items);
        }

        // Certifications
        const certs = d.certifications.filter(c => c.name);
        if (certs.length) {
            addSection('Certifications', certs.map(c => new Paragraph({
                children: [new TextRun({
                    text: c.name + (c.issuer ? ' — ' + c.issuer : '') + (c.date ? ' (' + c.date + ')' : ''),
                    size: 20, color: '333333', font: 'Calibri'
                })],
                spacing: { after: 50 }
            })));
        }

        // Achievements
        const achs = d.achievements.filter(a => a);
        if (achs.length) {
            addSection('Achievements', achs.map(a => new Paragraph({
                children: [new TextRun({ text: '• ' + a, size: 20, color: '333333', font: 'Calibri' })],
                spacing: { after: 50 }
            })));
        }

        // ---- Build & Export ----
        const doc = new Document({
            sections: [{
                properties: {
                    page: {
                        margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
                        size: { width: 11906, height: 16838 }
                    }
                },
                children
            }]
        });

        // Use toBuffer (ArrayBuffer) instead of toBlob for maximum compatibility
        Packer.toBuffer(doc).then(buffer => {
            const docxBlob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            });
            // Ensure the filename is sanitized and includes the extension
            const user_name = d.personal.name || 'My_Resume';
            const finalFileName = user_name.replace(/\\s+/g, '_') + "_Resume.docx";
            // Call the function with explicit MIME
            forceDownload(docxBlob, finalFileName, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            showToast('✅ Word document downloaded: ' + finalFileName, 'success');
        }).catch(err => {
            console.error('Packer.toBuffer error, trying toBlob:', err);
            // Fallback to toBlob
            Packer.toBlob(doc).then(blob => {
                forceDownload(blob, fileName, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
                showToast('✅ Word document downloaded: ' + fileName, 'success');
            }).catch(err2 => {
                console.error('DOCX export completely failed:', err2);
                showToast('Word export failed. Please try PDF instead.', 'error');
            });
        });

    } catch (err) {
        console.error('DOCX build error:', err);
        showToast('Error building Word file: ' + err.message, 'error');
    }
}

// ================================================================
// Template Renderers
// ================================================================
function renderTemplate(template, d) {
    switch (template) {
        case 'minimalist': return renderMinimalist(d);
        case 'professional': return renderProfessional(d);
        case 'modern': return renderModern(d);
        case 'executive': return renderExecutive(d);
        default: return renderMinimalist(d);
    }
}

function renderMinimalist(d) {
    return `<div class="template-minimalist">
        <div class="resume-name">${d.personal.name || 'Your Name'}</div>
        <div class="resume-tagline">${d.personal.title || 'Professional Title'}</div>
        <div class="resume-contact-row">
            ${d.personal.email ? `<span>✉ ${d.personal.email}</span>` : ''}
            ${d.personal.phone ? `<span>📱 ${d.personal.phone}</span>` : ''}
            ${d.personal.location ? `<span>📍 ${d.personal.location}</span>` : ''}
            ${d.personal.linkedin ? `<span>🔗 ${d.personal.linkedin}</span>` : ''}
        </div>
        ${d.personal.summary ? `<div class="resume-section"><div class="resume-section-title">Summary</div><p class="resume-item-desc">${d.personal.summary}</p></div>` : ''}
        ${renderExperienceSection(d)}${renderEducationSection(d)}${renderSkillsSection(d)}${renderProjectsSection(d)}${renderCertSection(d)}${renderAchievementsSection(d)}
    </div>`;
}

function renderProfessional(d) {
    return `<div class="template-professional">
        <div class="resume-sidebar">
            <div class="resume-name">${d.personal.name || 'Your Name'}</div>
            <div class="resume-tagline">${d.personal.title || 'Professional Title'}</div>
            <div class="sidebar-section"><div class="sidebar-section-title">Contact</div>
                ${d.personal.email ? `<div class="sidebar-item">✉ ${d.personal.email}</div>` : ''}
                ${d.personal.phone ? `<div class="sidebar-item">📱 ${d.personal.phone}</div>` : ''}
                ${d.personal.location ? `<div class="sidebar-item">📍 ${d.personal.location}</div>` : ''}
                ${d.personal.linkedin ? `<div class="sidebar-item">🔗 ${d.personal.linkedin}</div>` : ''}
                ${d.personal.website ? `<div class="sidebar-item">🌐 ${d.personal.website}</div>` : ''}
            </div>
            ${d.skills.filter(s => s).length ? `<div class="sidebar-section"><div class="sidebar-section-title">Skills</div><div>${d.skills.filter(s => s).map(s => `<span class="skill-pill">${s}</span>`).join('')}</div></div>` : ''}
            ${renderCertSidebar(d)}
        </div>
        <div class="resume-main">
            ${d.personal.summary ? `<div class="resume-section"><div class="resume-section-title">Profile</div><p class="resume-item-desc">${d.personal.summary}</p></div>` : ''}
            ${renderExperienceSection(d)}${renderEducationSection(d)}${renderProjectsSection(d)}${renderAchievementsSection(d)}
        </div>
    </div>`;
}

function renderModern(d) {
    return `<div class="template-modern">
        <div class="modern-header">
            <div class="resume-name">${d.personal.name || 'Your Name'}</div>
            <div class="resume-tagline">${d.personal.title || 'Professional Title'}</div>
            <div class="resume-contact-row">
                ${d.personal.email ? `<span>✉ ${d.personal.email}</span>` : ''}
                ${d.personal.phone ? `<span>📱 ${d.personal.phone}</span>` : ''}
                ${d.personal.location ? `<span>📍 ${d.personal.location}</span>` : ''}
                ${d.personal.linkedin ? `<span>🔗 ${d.personal.linkedin}</span>` : ''}
            </div>
        </div>
        <div class="modern-body">
            ${d.personal.summary ? `<div class="resume-section"><div class="resume-section-title">About</div><p class="resume-item-desc">${d.personal.summary}</p></div>` : ''}
            ${renderExperienceSection(d)}${renderEducationSection(d)}${renderSkillsSection(d)}${renderProjectsSection(d)}${renderCertSection(d)}${renderAchievementsSection(d)}
        </div>
    </div>`;
}

function renderExecutive(d) {
    return `<div class="template-executive">
        <div class="exec-header">
            <div class="resume-name">${d.personal.name || 'YOUR NAME'}</div>
            <div class="resume-tagline">${d.personal.title || 'Professional Title'}</div>
            <div class="resume-contact-row">
                ${d.personal.email ? `<span>✉ ${d.personal.email}</span>` : ''}
                ${d.personal.phone ? `<span>📱 ${d.personal.phone}</span>` : ''}
                ${d.personal.location ? `<span>📍 ${d.personal.location}</span>` : ''}
                ${d.personal.linkedin ? `<span>🔗 ${d.personal.linkedin}</span>` : ''}
                ${d.personal.website ? `<span>🌐 ${d.personal.website}</span>` : ''}
            </div>
        </div>
        ${d.personal.summary ? `<div class="resume-section"><div class="resume-section-title">Professional Summary</div><p class="resume-item-desc">${d.personal.summary}</p></div>` : ''}
        ${renderExperienceSection(d)}${renderEducationSection(d)}${renderSkillsSection(d)}${renderProjectsSection(d)}${renderCertSection(d)}${renderAchievementsSection(d)}
    </div>`;
}

// ---- Shared Section Renderers ----
function renderExperienceSection(d) {
    const items = d.experience.filter(e => e.company); if (!items.length) return '';
    return `<div class="resume-section"><div class="resume-section-title">Experience</div>
        ${items.map(e => `<div class="resume-item"><div class="resume-item-header"><div><span class="resume-item-title">${e.role || 'Role'}</span> <span class="resume-item-subtitle">· ${e.company}</span></div><span class="resume-item-date">${e.startDate || ''}${e.endDate ? ' – ' + e.endDate : ''}</span></div>${e.description ? `<p class="resume-item-desc">${e.description}</p>` : ''}</div>`).join('')}</div>`;
}
function renderEducationSection(d) {
    const items = d.education.filter(e => e.school); if (!items.length) return '';
    return `<div class="resume-section"><div class="resume-section-title">Education</div>
        ${items.map(e => `<div class="resume-item"><div class="resume-item-header"><div><span class="resume-item-title">${e.degree || 'Degree'} in ${e.field || 'Field'}</span> <span class="resume-item-subtitle">· ${e.school}</span></div><span class="resume-item-date">${e.startDate || ''}${e.endDate ? ' – ' + e.endDate : ''}${e.gpa ? ' | GPA: ' + e.gpa : ''}</span></div></div>`).join('')}</div>`;
}
function renderSkillsSection(d) {
    const items = d.skills.filter(s => s); if (!items.length) return '';
    return `<div class="resume-section"><div class="resume-section-title">Skills</div><div class="skills-list">${items.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div></div>`;
}
function renderProjectsSection(d) {
    const items = d.projects.filter(p => p.name); if (!items.length) return '';
    return `<div class="resume-section"><div class="resume-section-title">Projects</div>
        ${items.map(p => `<div class="resume-item"><div class="resume-item-header"><span class="resume-item-title">${p.name}</span>${p.technologies ? `<span class="resume-item-date">${p.technologies}</span>` : ''}</div>${p.description ? `<p class="resume-item-desc">${p.description}</p>` : ''}</div>`).join('')}</div>`;
}
function renderCertSection(d) {
    const items = d.certifications.filter(c => c.name); if (!items.length) return '';
    return `<div class="resume-section"><div class="resume-section-title">Certifications</div>
        ${items.map(c => `<div class="resume-item"><div class="resume-item-header"><span class="resume-item-title">${c.name}</span><span class="resume-item-date">${c.issuer || ''}${c.date ? ' · ' + c.date : ''}</span></div></div>`).join('')}</div>`;
}
function renderCertSidebar(d) {
    const items = d.certifications.filter(c => c.name); if (!items.length) return '';
    return `<div class="sidebar-section"><div class="sidebar-section-title">Certifications</div>${items.map(c => `<div class="sidebar-item">${c.name}${c.date ? ' (' + c.date + ')' : ''}</div>`).join('')}</div>`;
}
function renderAchievementsSection(d) {
    const items = d.achievements.filter(a => a); if (!items.length) return '';
    return `<div class="resume-section"><div class="resume-section-title">Achievements</div>${items.map(a => `<div class="resume-item"><p class="resume-item-desc">🏆 ${a}</p></div>`).join('')}</div>`;
}

// ================================================================
// AI Suggestions
// ================================================================
function generateAISuggestions() {
    const c = document.getElementById('ai-suggestions-list'); if (!c) return;
    c.innerHTML = `<div class="ai-loading"><div class="spinner"></div> Generating suggestions...</div>`;
    setTimeout(() => {
        const s = [
            { type: 'summary', text: AI_SUGGESTIONS.summary[Math.floor(Math.random() * AI_SUGGESTIONS.summary.length)] },
            { type: 'experience', text: AI_SUGGESTIONS.experience[Math.floor(Math.random() * AI_SUGGESTIONS.experience.length)] },
            { type: 'projects', text: AI_SUGGESTIONS.projects[Math.floor(Math.random() * AI_SUGGESTIONS.projects.length)] }
        ];
        c.innerHTML = s.map(sg => `<div class="ai-suggestion" onclick="applyResumeSuggestion('${sg.type}', this)"><strong style="color:var(--accent-secondary);text-transform:uppercase;font-size:10px;letter-spacing:1px">${sg.type}</strong><br>${sg.text}</div>`).join('');
    }, 1200);
}

function applyResumeSuggestion(type, el) {
    const text = el.textContent.split('\n').slice(1).join(' ').trim();
    if (type === 'summary') AppState.updatePersonal('summary', text);
    else if (type === 'experience' && AppState.resumeData.experience.length > 0) AppState.updateListItem('experience', 0, 'description', text);
    else if (type === 'projects' && AppState.resumeData.projects.length > 0) AppState.updateListItem('projects', 0, 'description', text);
    showToast(`Applied ${type} suggestion!`, 'success');
    AppState.notify();
}
