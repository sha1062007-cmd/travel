const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection (Optional if user hasn't provided details yet)
let pool;
const initDB = async () => {
    try {
        if (process.env.DATABASE_URL) {
            pool = mysql.createPool(process.env.DATABASE_URL);

            // Create Tables if not exist
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS User (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    name VARCHAR(255),
                    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);

            await pool.execute(`
                CREATE TABLE IF NOT EXISTS Trip (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    userId INT,
                    name VARCHAR(255) NOT NULL,
                    description TEXT,
                    startDate DATETIME,
                    endDate DATETIME,
                    coverImage VARCHAR(255),
                    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
                )
            `);

            await pool.execute(`
                CREATE TABLE IF NOT EXISTS Stop (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    tripId INT,
                    city VARCHAR(255) NOT NULL,
                    country VARCHAR(255),
                    arrivalDate DATETIME,
                    departureDate DATETIME,
                    \`order\` INT,
                    FOREIGN KEY (tripId) REFERENCES Trip(id) ON DELETE CASCADE
                )
            `);

            await pool.execute(`
                CREATE TABLE IF NOT EXISTS Activity (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    stopId INT,
                    name VARCHAR(255) NOT NULL,
                    cost DECIMAL(10,2) DEFAULT 0,
                    category VARCHAR(100),
                    description TEXT,
                    FOREIGN KEY (stopId) REFERENCES Stop(id) ON DELETE CASCADE
                )
            `);

            console.log('MySQL Connected & Schema Verified 🚀');
        }
    } catch (err) {
        console.error('MySQL Connection/Schema Error:', err.message);
    }
};

// Auth Endpoints
app.post('/api/auth/signup', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const [result] = await pool.execute(
            'INSERT INTO User (name, email, password) VALUES (?, ?, ?)',
            [name, email, password]
        );
        res.json({ success: true, userId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await pool.execute(
            'SELECT * FROM User WHERE email = ? AND password = ?',
            [email, password]
        );
        if (users.length > 0) {
            res.json({ success: true, user: users[0] });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Trip Management
app.get('/api/trips', async (req, res) => {
    try {
        const [trips] = await pool.execute('SELECT * FROM Trip');
        res.json(trips);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/trips', async (req, res) => {
    const { name, userId, startDate, endDate, description } = req.body;
    try {
        const [result] = await pool.execute(
            'INSERT INTO Trip (name, userId, startDate, endDate, description) VALUES (?, ?, ?, ?, ?)',
            [name, userId, new Date(startDate), new Date(endDate), description]
        );
        res.json({ success: true, tripId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/trips/:id', async (req, res) => {
    try {
        const [trips] = await pool.execute('SELECT * FROM Trip WHERE id = ?', [req.params.id]);
        if (trips.length === 0) return res.status(404).json({ error: 'Trip not found' });

        const [stops] = await pool.execute('SELECT * FROM Stop WHERE tripId = ?', [req.params.id]);

        // Populate activities for each stop
        for (let stop of stops) {
            const [activities] = await pool.execute('SELECT * FROM Activity WHERE stopId = ?', [stop.id]);
            stop.activities = activities;
        }

        res.json({ ...trips[0], stops });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Stops & Activities
app.post('/api/stops', async (req, res) => {
    const { tripId, city, country, arrivalDate, departureDate, order } = req.body;
    try {
        const [result] = await pool.execute(
            'INSERT INTO Stop (tripId, city, country, arrivalDate, departureDate, `order`) VALUES (?, ?, ?, ?, ?, ?)',
            [tripId, city, country || '', new Date(arrivalDate), new Date(departureDate), order || 0]
        );
        res.json({ success: true, stopId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/activities', async (req, res) => {
    const { stopId, name, cost, category, description } = req.body;
    try {
        const [result] = await pool.execute(
            'INSERT INTO Activity (stopId, name, cost, category, description) VALUES (?, ?, ?, ?, ?)',
            [stopId, name, cost || 0, category || '', description || '']
        );
        res.json({ success: true, activityId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`GlobeTrotter running on http://localhost:${PORT} 🌏`);
    initDB();
});
