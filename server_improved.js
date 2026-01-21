const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { performSearch } = require('./search_china_bidding_improved');

const app = express();
const PORT = 3000;

// Create public directories
const publicDir = path.join(__dirname, 'public');
const screenshotDir = path.join(publicDir, 'screenshots');

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir);
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir);

app.use(bodyParser.json());
app.use(express.static(publicDir));

// API Endpoint for search
app.post('/api/search', async (req, res) => {
    const { keywords } = req.body;

    if (!keywords) {
        return res.status(400).json({ error: 'Keywords are required' });
    }

    try {
        const results = await performSearch(keywords);
        res.json(results);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Search failed', message: error.message });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
