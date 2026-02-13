
// --- State ---
const state = {
    currentPage: 'home',
    careers: [],
    quiz: [],
    stories: [],
    quizAnswers: {}, // { questionId: [selectedTags] }
    currentQuizStep: 0
};

// --- Routes ---
const routes = {
    'home': renderHome,
    'discovery': renderDiscovery,
    'quiz': renderQuiz,
    'stories': renderStories,
    'results': renderResults
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
    setupNavigation();
    navigate('home');
});

async function loadData() {
    try {
        const [careersRes, quizRes, storiesRes] = await Promise.all([
            fetch('data/careers.json'),
            fetch('data/quiz.json'),
            fetch('data/stories.json')
        ]);
        state.careers = await careersRes.json();
        state.quiz = await quizRes.json();
        state.stories = await storiesRes.json();
    } catch (err) {
        console.error("Failed to load data", err);
        document.getElementById('main-content').innerHTML = "<p>Error loading data. Please try refreshing.</p>";
    }
}

function setupNavigation() {
    // Select both desktop and mobile links
    const allLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');

    allLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.getAttribute('data-page');
            navigate(page);
        });
    });

    // Global Event Delegation for dynamic content
    document.getElementById('main-content').addEventListener('click', (e) => {
        if (e.target.matches('[data-action]')) {
            const action = e.target.getAttribute('data-action');
            const payload = e.target.getAttribute('data-payload');
            handleAction(action, payload);
        }
    });
}

function navigate(pageId) {
    state.currentPage = pageId;
    window.scrollTo(0, 0);

    // Update Navbar (Desktop & Mobile)
    document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(link => {
        if (link.getAttribute('data-page') === pageId) {
            link.classList.add('active');
            // Mobile specific styling can be handled by CSS class 'active', 
            // but ensuring consistency if inline styles were used previously (removed now)
        } else {
            link.classList.remove('active');
        }
    });

    const mainContent = document.getElementById('main-content');
    if (routes[pageId]) {
        mainContent.innerHTML = routes[pageId]();
        // Post-render hooks
        if (pageId === 'discovery') setupSearchListener();
    } else {
        mainContent.innerHTML = `<h1>404 - Page Not Found</h1>`;
    }
}

function handleAction(action, payload) {
    if (action === 'navigate') {
        navigate(payload);
    } else if (action === 'quiz-option') {
        // payload needs to be parsed or handled differently if it's complex, 
        // but here we use window helper for quiz options usually.
        // Keeping this for button based navs.
    }
}

// --- Renderers ---

function renderHome() {
    return `
        <section class="hero-section">
            <div class="hero-content">
                <h1 class="hero-title">
                    Discover Your Future.<br>
                    <span class="text-gradient">Without Confusion.</span>
                </h1>
                <p class="hero-subtitle">
                    PathPilot is your free, AI-assisted guide to finding the right career path. 
                    No login required. Just clear, simple advice.
                </p>
                <div class="hero-actions">
                    <button class="btn btn-primary" data-action="navigate" data-payload="discovery">Explore Careers</button>
                    <button class="btn btn-secondary" data-action="navigate" data-payload="quiz">Take Quiz</button>
                </div>
            </div>
        </section>

        <section class="section-container">
            <h2 class="section-title">Why Start Early?</h2>
            <div class="features-grid">
                <div class="card feature-card">
                    <div class="icon">🚀</div>
                    <h3>Avoid Confusion</h3>
                    <p>Don't wait until Class 12 to decide. Explore options now to make informed choices.</p>
                </div>
                <div class="card feature-card">
                    <div class="icon">💡</div>
                    <h3>Know Yourself</h3>
                    <p>Understand your strengths and interests before picking a stream.</p>
                </div>
                <div class="card feature-card">
                    <div class="icon">🔓</div>
                    <h3>Unlock Opportunities</h3>
                    <p>Discover careers you didn't even know existed.</p>
                </div>
            </div>
        </section>
        
        <section class="section-container">
             <h2 class="section-title">Success Stories</h2>
             <div class="stories-preview">
                ${state.stories.slice(0, 2).map(story => `
                    <div class="story-card-mini">
                        <div class="story-content">
                            <h4>${story.name}</h4>
                            <p class="role">${story.role}</p>
                            <p class="quote">"${story.quote}"</p>
                        </div>
                    </div>
                `).join('')}
             </div>
             <div style="text-align:center; margin-top: 1rem;">
                <button class="btn btn-text" data-action="navigate" data-payload="stories">Read More Stories &rarr;</button>
             </div>
        </section>
    `;
}

function renderDiscovery() {
    return `
        <section class="page-header">
            <h1>Explore Careers</h1>
            <p>Browse through various streams and career options.</p>
        </section>

        <div class="search-bar-container">
            <input type="text" id="career-search" placeholder="Search careers (e.g., 'Science', 'Design')..." />
        </div>

        <div id="career-grid" class="careers-grid">
            ${state.careers.map(renderCareerCard).join('')}
        </div>
    `;
}

function renderCareerCard(career) {
    return `
        <div class="card career-card">
            <div class="card-badge ${career.stream.toLowerCase()}">${career.stream}</div>
            <h3>${career.title}</h3>
            <p class="career-desc">${career.description}</p>
            
            <div class="career-details">
                <p><strong>🎓 Eligibility:</strong> ${career.eligibility}</p>
                <p><strong>🛠 Skills:</strong> ${career.skills.join(', ')}</p>
            </div>
        </div>
    `;
}

function setupSearchListener() {
    const input = document.getElementById('career-search');
    const grid = document.getElementById('career-grid');

    if (!input) return;

    input.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = state.careers.filter(c =>
            c.title.toLowerCase().includes(query) ||
            c.stream.toLowerCase().includes(query) ||
            c.tags.some(t => t.includes(query))
        );
        grid.innerHTML = filtered.map(renderCareerCard).join('');
    });
}

function renderStories() {
    return `
         <section class="page-header">
            <h1>Role Models</h1>
            <p>Real stories from people who found their path.</p>
        </section>
        <div class="stories-grid">
            ${state.stories.map(story => `
                <div class="card story-card">
                     <div class="story-header">
                        <h3>${story.name}</h3>
                        <span class="role-badge">${story.role}</span>
                     </div>
                     <p class="story-text">${story.story}</p>
                     <p class="story-quote">"${story.quote}"</p>
                </div>
            `).join('')}
        </div>
    `;
}

// --- Quiz Logic ---

function renderQuiz() {
    const question = state.quiz[state.currentQuizStep];

    if (!question) {
        return renderResults(); // Quiz done
    }

    const progress = ((state.currentQuizStep) / state.quiz.length) * 100;

    return `
        <section class="quiz-container">
            <div class="quiz-progress-bar">
                <div class="quiz-progress-fill" style="width: ${progress}%"></div>
            </div>
            
            <h2 class="quiz-question">${question.question}</h2>
            
            <div class="quiz-options">
                ${question.options.map((opt, idx) => `
                    <button class="card quiz-option-card" 
                        onclick="window.handleQuizSelection(${state.currentQuizStep}, ${idx})">
                        ${opt.text}
                    </button>
                `).join('')}
            </div>
            
            <p class="quiz-hint">Select the option that matches you best.</p>
        </section>
    `;
}

// Helper exposed to window for the onclick above
window.handleQuizSelection = (stepIdx, optionIdx) => {
    const question = state.quiz[stepIdx];
    const selectedOption = question.options[optionIdx];

    state.quizAnswers[question.id] = selectedOption.tags;

    state.currentQuizStep++;
    navigate('quiz');
};

function renderResults() {
    const tagCounts = {};
    Object.values(state.quizAnswers).flat().forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });

    const scoredCareers = state.careers.map(career => {
        let score = 0;
        career.tags.forEach(t => {
            if (tagCounts[t]) score += tagCounts[t];
        });
        return { ...career, score };
    });

    scoredCareers.sort((a, b) => b.score - a.score);
    const topMatches = scoredCareers.slice(0, 3);

    return `
        <section class="results-container">
            <h1>Your Career Matches!</h1>
            <p>Based on your answers, these paths might suit you well:</p>
            
            <div class="careers-grid">
                ${topMatches.map(c => `
                    <div class="card career-card highlighted">
                         <div class="card-badge ${c.stream.toLowerCase()}">${c.stream}</div>
                         <h3>${c.title}</h3>
                         <p>${c.description}</p>
                         <div class="match-score">Match Score: ${c.score} points</div>
                    </div>
                `).join('')}
            </div>
            
            <div class="results-actions">
                <button class="btn btn-primary" data-action="navigate" data-payload="discovery">Browse All Careers</button>
                <button class="btn btn-secondary" onclick="window.resetQuiz()">Retake Quiz</button>
            </div>
        </section>
    `;
}

window.resetQuiz = () => {
    state.currentQuizStep = 0;
    state.quizAnswers = {};
    navigate('quiz');
};

// Global helper for button clicks
window.navigateState = navigate;
