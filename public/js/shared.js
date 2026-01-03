// GlobeTrotter Shared View Logic

const urlParams = new URLSearchParams(window.location.search);
const tripId = urlParams.get('id');

const timeline = document.querySelector('.timeline');
const tripTitle = document.querySelector('h1');
const tripDesc = document.querySelector('p');
const tripCover = document.querySelector('img[alt="Cover"]');

async function init() {
    if (tripId) {
        await fetchSharedTrip(tripId);
    } else {
        console.error('No trip ID provided for sharing');
    }
}

async function fetchSharedTrip(id) {
    try {
        const response = await fetch(`/api/trips/${id}`);
        if (!response.ok) throw new Error('Trip not found');

        const trip = await response.json();

        // Update Header
        tripTitle.innerText = trip.name;
        tripDesc.innerText = trip.description || 'A beautiful journey planned with GlobeTrotter.';
        if (trip.coverImage) {
            tripCover.src = trip.coverImage;
        }

        // Render Timeline
        renderTimeline(trip.stops);
    } catch (err) {
        console.error('Failed to fetch shared trip', err);
        document.body.innerHTML = `
            <div style="height: 100vh; display: flex; align-items: center; justify-content: center; text-align: center; padding: 2rem;">
                <div>
                    <h1 style="font-size: 3rem; margin-bottom: 1rem;">Oops! ✈️</h1>
                    <p style="font-size: 1.2rem; color: var(--muted-foreground);">We couldn't find this itinerary. It might have been deleted or made private.</p>
                    <a href="index.html" class="btn btn-primary" style="margin-top: 2rem;">Go Back Home</a>
                </div>
            </div>
        `;
    }
}

function renderTimeline(stops) {
    timeline.innerHTML = '';
    if (!stops || stops.length === 0) {
        timeline.innerHTML = '<p style="text-align: center; color: var(--muted-foreground);">This trip has no stops yet.</p>';
        return;
    }

    stops.forEach(stop => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML = `
            <div class="timeline-dot"></div>
            <div class="card">
                <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">${stop.city}</h2>
                <p style="color: var(--primary); font-weight: 700; margin-bottom: 2rem;">${new Date(stop.arrivalDate).toLocaleDateString()}</p>
                <div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
                    ${(stop.activities || []).map(act => `
                        <div class="activity-card" style="margin-top: 0;">
                            <p style="font-weight: 700;">${act.name}</p>
                            <span>$${act.cost}</span>
                        </div>
                    `).join('')}
                    ${(!stop.activities || stop.activities.length === 0) ? '<p style="color: var(--muted-foreground); font-style: italic;">No activities listed.</p>' : ''}
                </div>
            </div>
        `;
        timeline.appendChild(item);
    });
}

init();
