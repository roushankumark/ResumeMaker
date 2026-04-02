// ============================================================
// Global State Management
// ============================================================

const AppState = {
    currentPage: 'landing',
    currentStep: 0,
    selectedTemplate: 'minimalist',
    resumeData: {
        personal: { name: '', title: '', email: '', phone: '', location: '', linkedin: '', website: '', summary: '' },
        education: [{ school: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' }],
        skills: [''],
        experience: [{ company: '', role: '', startDate: '', endDate: '', description: '' }],
        projects: [{ name: '', description: '', technologies: '', link: '' }],
        certifications: [{ name: '', issuer: '', date: '' }],
        achievements: ['']
    },
    listeners: [],

    subscribe(fn) { this.listeners.push(fn); },
    notify() { this.listeners.forEach(fn => fn()); },

    navigate(page) {
        this.currentPage = page;
        this.notify();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    setStep(step) {
        this.currentStep = step;
        this.notify();
    },

    setTemplate(t) {
        this.selectedTemplate = t;
        this.notify();
    },

    updatePersonal(field, value) {
        this.resumeData.personal[field] = value;
    },

    updateListItem(section, index, fieldOrValue, value) {
        if (typeof fieldOrValue === 'string' && value !== undefined) {
            this.resumeData[section][index][fieldOrValue] = value;
        } else {
            this.resumeData[section][index] = fieldOrValue;
        }
    },

    addListItem(section, template) {
        this.resumeData[section].push(template);
        this.notify();
    },

    removeListItem(section, index) {
        if (this.resumeData[section].length > 1) {
            this.resumeData[section].splice(index, 1);
            this.notify();
        }
    }
};

// Steps definition
const STEPS = [
    { id: 'personal', label: 'Personal Info', icon: '👤' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'skills', label: 'Skills', icon: '⚡' },
    { id: 'experience', label: 'Experience', icon: '💼' },
    { id: 'projects', label: 'Projects', icon: '🚀' },
    { id: 'extras', label: 'Certifications', icon: '🏆' }
];

// AI Suggestions database
const AI_SUGGESTIONS = {
    summary: [
        "Results-driven software engineer with 5+ years of experience building scalable web applications. Passionate about clean code, user experience, and continuous learning.",
        "Creative and detail-oriented professional with a strong foundation in full-stack development. Adept at translating complex requirements into elegant, user-friendly solutions.",
        "Dynamic technology professional combining deep technical expertise with strong communication skills. Proven track record of delivering high-impact projects on time."
    ],
    experience: [
        "Led a cross-functional team of 8 engineers to deliver a microservices architecture migration, reducing deployment time by 60% and improving system reliability to 99.9% uptime.",
        "Designed and implemented RESTful APIs serving 10M+ daily requests with sub-100ms response times. Optimized database queries resulting in 40% performance improvement.",
        "Spearheaded the adoption of CI/CD pipelines using GitHub Actions, reducing release cycles from bi-weekly to daily deployments while maintaining zero-downtime releases."
    ],
    projects: [
        "Built a real-time collaborative document editor supporting 500+ concurrent users using WebSocket technology and operational transformation algorithms.",
        "Developed an AI-powered content recommendation engine that increased user engagement by 35% through personalized suggestions using collaborative filtering.",
        "Created an automated testing framework that reduced QA cycle time by 70% and increased test coverage from 45% to 92% across the entire codebase."
    ],
    skills: [
        "React, TypeScript, Node.js, Python, AWS, Docker, Kubernetes, PostgreSQL, MongoDB, GraphQL, Redis, Git",
        "Machine Learning, TensorFlow, Data Analysis, SQL, Tableau, Power BI, Statistical Modeling",
        "UI/UX Design, Figma, Adobe Creative Suite, Responsive Design, Accessibility, Design Systems"
    ]
};

// Toast utility
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}
