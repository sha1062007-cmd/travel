// GlobeTrotter Profile Logic

const avatar = document.querySelector('.avatar-lg');
const nameEl = document.querySelector('h1');
const bioEl = document.querySelector('p[style*="font-size: 1.2rem"]');

async function init() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (user) {
        // Update UI with stored user data
        nameEl.innerText = user.name || 'Traveler';
        avatar.innerText = (user.name || 'T').substring(0, 2).toUpperCase();

        // Fetch additional stats if needed
        await fetchUserStats(user.id);
    } else {
        window.location.href = 'login.html';
    }
}

async function fetchUserStats(userId) {
    try {
        const response = await fetch('/api/trips');
        const trips = await response.json();

        // Mocking some stats based on trip count
        const citiesVisited = document.querySelector('div[style*="color: var(--primary)"]');
        const countriesVisited = document.querySelector('div[style*="color: var(--secondary)"]');

        citiesVisited.innerText = trips.length * 3; // Mock multiplier
        countriesVisited.innerText = Math.ceil(trips.length / 2); // Mock multiplier
    } catch (err) {
        console.error('Failed to fetch stats', err);
    }
}

init();
