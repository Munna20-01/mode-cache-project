const themeToggle = document.getElementById('themeToggle');
const authSection = document.getElementById('authSection');
const appSection = document.getElementById('appSection');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const loginMessage = document.getElementById('loginMessage');
const vibeForm = document.getElementById('vibeForm');
const vibeMessage = document.getElementById('vibeMessage');
const cardsContainer = document.getElementById('cardsContainer');
const entryCount = document.getElementById('entryCount');
const apiQuote = document.getElementById('apiQuote');
const moodSelect = document.getElementById('moodSelect');
const avatarContainer = document.getElementById('avatarContainer');
const currentModeLabel = document.getElementById('currentModeLabel');
let entries = JSON.parse(localStorage.getItem('modeCacheData')) || [];
themeToggle.addEventListener('click', () => { document.body.classList.toggle('dark'); });
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    if (!email || !password) {
        loginMessage.textContent = 'Authentication fields cannot be blank.';
        loginMessage.style.color = 'var(--danger)';
        return;
    }
    if (!email.includes('@')) {
        loginMessage.textContent = 'Invalid credential format.';
        loginMessage.style.color = 'var(--danger)';
        return;
    }
    loginMessage.textContent = 'Access Granted.';
    loginMessage.style.color = 'var(--accent)';
    setTimeout(() => {
        authSection.style.display = 'none';
        appSection.style.display = 'block';
        logoutBtn.style.display = 'block';
        renderCards();
        fetchQuote();
    }, 800);
});
logoutBtn.addEventListener('click', () => {
    appSection.style.display = 'none';
    logoutBtn.style.display = 'none';
    authSection.style.display = 'block';
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    loginMessage.textContent = '';
});
moodSelect.addEventListener('change', () => {
    const mood = moodSelect.value;
    currentModeLabel.textContent = mood;
    avatarContainer.className = '';
    if (mood.includes('Optimal')) avatarContainer.classList.add('optimal');
    else if (mood.includes('Content')) avatarContainer.classList.add('content');
    else if (mood.includes('Procrastinating')) avatarContainer.classList.add('procrastinating');
    else if (mood.includes('Anxious')) avatarContainer.classList.add('anxious');
    else if (mood.includes('Stressed')) avatarContainer.classList.add('stressed');
    else if (mood.includes('Exhausted')) avatarContainer.classList.add('exhausted');
});
vibeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('entryTitle').value;
    const mood = moodSelect.value;
    const energy = document.querySelector('input[name="energy"]:checked');
    const checkedFactors = Array.from(document.querySelectorAll('#factorsGroup input:checked')).map(cb => cb.value);
    if (!title || !mood || mood === 'Neutral / Autopilot' || !energy) {
        vibeMessage.textContent = 'Description, specific mode, and energy level are required.';
        vibeMessage.style.color = 'var(--danger)';
        return;
    }
    const newEntry = { id: Date.now(), title, mood, energy: energy.value, factors: checkedFactors };
    entries.unshift(newEntry);
    localStorage.setItem('modeCacheData', JSON.stringify(entries));
    vibeMessage.textContent = 'State cached successfully.';
    vibeMessage.style.color = 'var(--accent)';
    vibeForm.reset();
    avatarContainer.className = '';
    currentModeLabel.textContent = 'Neutral / Autopilot';
    renderCards();
    setTimeout(() => vibeMessage.textContent = '', 2500);
});

function getCardClass(mood) {
    if (mood.includes('Optimal')) return 'optimal';
    if (mood.includes('Stressed')) return 'stressed';
    if (mood.includes('Anxious')) return 'anxious';
    if (mood.includes('Exhausted')) return 'exhausted';
    return '';
}

function renderCards() {
    cardsContainer.innerHTML = '';
    entryCount.textContent = entries.length;
    entries.forEach(entry => {
        const card = document.createElement('div');
        card.className = `card ${getCardClass(entry.mood)}`;
        const factorsHtml = entry.factors.map(f => `<span class="factor-tag">${f}</span>`).join('');
        card.innerHTML = `
<h3>${entry.title}</h3>
<p><strong>Mode:</strong> ${entry.mood}</p>
<p><strong>Energy:</strong> ${entry.energy}</p>
<p class="factors-list">${factorsHtml||'<span class="factor-tag">No specific factors logged</span>'}</p>
<button onclick="deleteEntry(${entry.id})">Purge Cache</button>
`;
        cardsContainer.appendChild(card);
    });
}
window.deleteEntry = function(id) {
    entries = entries.filter(e => e.id !== id);
    localStorage.setItem('modeCacheData', JSON.stringify(entries));
    renderCards();
};
async function fetchQuote() {
    try {
        const res = await fetch('https://api.adviceslip.com/advice');
        const data = await res.json();
        apiQuote.textContent = `System Note: "${data.slip.advice}"`;
    } catch (err) { apiQuote.textContent = 'System Note: Cache operating perfectly.'; }
}