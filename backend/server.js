const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const { nanoid } = require('nanoid');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Setup
const dbPath = path.resolve(__dirname, 'urls.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS urls (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            original_url TEXT NOT NULL,
            short_code TEXT NOT NULL UNIQUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error creating table:', err.message);
            }
        });
    }
});

// Routes

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Shorten URL
app.post('/api/shorten', (req, res) => {
    const { originalUrl } = req.body;

    if (!originalUrl) {
        return res.status(400).json({ error: 'Original URL is required' });
    }

    // Simple validation
    try {
        new URL(originalUrl);
    } catch (e) {
        return res.status(400).json({ error: 'Invalid URL format' });
    }

    const shortCode = nanoid(6);

    const sql = `INSERT INTO urls (original_url, short_code) VALUES (?, ?)`;

    db.run(sql, [originalUrl, shortCode], function (err) {
        if (err) {
            console.error('Error inserting into DB:', err.message);
            return res.status(500).json({ error: 'Database error' });
        }

        const shortUrl = `http://localhost:${PORT}/${shortCode}`;
        res.json({ originalUrl, shortCode, shortUrl });
    });
});

// Redirect
app.get('/:code', (req, res) => {
    const { code } = req.params;

    const sql = `SELECT original_url FROM urls WHERE short_code = ?`;

    db.get(sql, [code], (err, row) => {
        if (err) {
            return res.status(500).send('Database error');
        }

        if (row) {
            res.redirect(row.original_url);
        } else {
            res.status(404).send('URL not found');
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
