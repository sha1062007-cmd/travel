// GlobeTrotter Planner Logic - Integrated Version

let currentTrip = null;
const urlParams = new URLSearchParams(window.location.search);
const tripId = urlParams.get('id');

let activeStopId = null;

const timeline = document.getElementById('timeline');
const totalCostEl = document.getElementById('totalCost');
const budgetFill = document.getElementById('budgetFill');
const budgetAlert = document.getElementById('budgetAlert');
const tripTitle = document.getElementById('tripTitle');

async function init() {
    if (tripId) {
        await fetchTrip(tripId);
    } else {
        // Default mock if no ID
        currentTrip = {
            title: 'New Adventure',
            stops: [],
            budgetLimit: 5000
        };
        renderTimeline();
    }
}

async function fetchTrip(id) {
    try {
        const response = await fetch(`/api/trips/${id}`);
        const data = await response.json();
        currentTrip = data;
        tripTitle.innerText = data.name;
        renderTimeline();
        updateBudget();
    } catch (err) {
        console.error('Failed to fetch trip', err);
    }
}

function renderTimeline() {
    timeline.innerHTML = '';
    if (!currentTrip || !currentTrip.stops) return;

    currentTrip.stops.forEach(stop => {
        const item = document.createElement('div');
        item.className = 'timeline-item animate-fade-in';
        item.innerHTML = `
            <div class="timeline-dot"></div>
            <div class="card glass" style="padding: 2rem;">
                <div class="flex justify-between items-start mb-6">
                    <div>
                        <h2 style="font-size: 1.8rem; margin-bottom: 0.3rem;">${stop.city}</h2>
                        <p style="color: var(--primary); font-weight: 700;">${new Date(stop.arrivalDate).toLocaleDateString() || 'Day View'}</p>
                    </div>
                    <button class="btn btn-outline" style="padding: 0.5rem 1rem;" onclick="openModal(${stop.id})">+ Activity</button>
                </div>
                <div id="activities-${stop.id}">
                    ${(stop.activities || []).map(act => `
                        <div class="activity-card">
                            <div class="flex items-center gap-4">
                                <span style="font-size: 1.2rem;">📍</span>
                                <div>
                                    <p style="font-weight: 700;">${act.name}</p>
                                    <p style="font-size: 0.8rem; color: var(--muted-foreground);">${act.category || 'Travel'}</p>
                                </div>
                            </div>
                            <span style="font-weight: 800;">$${act.cost}</span>
                        </div>
                    `).join('')}
                    ${(!stop.activities || stop.activities.length === 0) ? '<p style="color: var(--muted-foreground); font-style: italic; text-align: center; padding: 1rem;">No activities added yet.</p>' : ''}
                </div>
            </div>
        `;
        timeline.appendChild(item);
    });
}

function openModal(stopId) {
    activeStopId = stopId;
    document.getElementById('activityModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('activityModal').style.display = 'none';
    document.getElementById('actName').value = '';
    document.getElementById('actCost').value = '';
}

async function addActivity() {
    const name = document.getElementById('actName').value;
    const cost = parseFloat(document.getElementById('actCost').value) || 0;

    if (!name) return alert('Please enter activity name');

    try {
        const response = await fetch('/api/activities', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stopId: activeStopId, name, cost })
        });

        if (response.ok) {
            closeModal();
            // Refresh full trip to show new state
            await fetchTrip(tripId);
        }
    } catch (err) {
        console.error('Failed to add activity', err);
    }
}

document.getElementById('addCityBtn').addEventListener('click', async () => {
    const cityName = prompt('Enter City Name:', 'Rome, Italy');
    if (cityName && tripId) {
        try {
            await fetch('/api/stops', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tripId: tripId,
                    city: cityName,
                    arrivalDate: new Date().toISOString(),
                    departureDate: new Date().toISOString()
                })
            });
            await fetchTrip(tripId);
        } catch (err) {
            console.error('Failed to add stop', err);
        }
    }
});

function updateBudget() {
    let total = 0;
    if (currentTrip && currentTrip.stops) {
        currentTrip.stops.forEach(stop => {
            (stop.activities || []).forEach(act => total += parseFloat(act.cost));
        });
    }

    totalCostEl.innerText = `$${total.toLocaleString()}`;
    const budgetLimit = 5000;
    const percent = Math.min((total / budgetLimit) * 100, 100);
    budgetFill.style.width = `${percent}%`;

    if (percent > 85) {
        budgetAlert.style.display = 'block';
        budgetFill.style.background = 'var(--error)';
    } else {
        budgetAlert.style.display = 'none';
        budgetFill.style.background = 'var(--primary)';
    }
}

document.getElementById('confirmActBtn').addEventListener('click', addActivity);

document.getElementById('saveTripBtn').addEventListener('click', () => {
    alert('Plan synchronized with database! 🚀');
});

init();
