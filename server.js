// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Link = require('./models/Link');

const app = express();
app.use(express.json());
app.use(cors()); // Crucial: Allows the Browser Extension frontend to talk to this API

// Connect to local MongoDB instance
mongoose.connect('mongodb://127.0.0.1:27017/scamShieldDB')
    .then(() => console.log('Connected to MongoDB successfully.'))
    .catch(err => console.error('MongoDB connection error:', err));

// Main API Routing for Scam/Link verification
app.post('/api/verify-link', async (req, res) => {
    let { rawUrl } = req.body;
    if (!rawUrl) return res.status(400).json({ error: 'No URL provided' });

    try {
        // Ensure URLs have protocols for valid parsing
        if (!/^https?:\/\//i.test(rawUrl)) {
            rawUrl = 'http://' + rawUrl;
        }

        const urlObj = new URL(rawUrl);
        const domain = urlObj.hostname;

        // STEP 1: Check if this link has already been verified in MongoDB cache
        const cachedResult = await Link.findOne({ url: rawUrl });
        if (cachedResult) {
            return res.json({
                status: cachedResult.status,
                scamType: cachedResult.scamType,
                riskScore: cachedResult.riskScore,
                source: 'Database Cache'
            });
        }

        // STEP 2: Basic Heuristics Engine (Simulating GenAI / Live Threat Analysis)
        let status = 'safe';
        let scamType = 'None';
        let riskScore = 5;

        // Custom real-time patterns for GenAI fraud indicators (Lookalikes, fake urgent updates, fake jobs)
        const highRiskKeywords = ['secure-login', 'verify-wallet', 'free-job-offer', 'ai-giveaway', 'claim-bonus'];
        const isSuspiciousKeyword = highRiskKeywords.some(keyword => rawUrl.toLowerCase().includes(keyword));

        if (isSuspiciousKeyword || domain.includes('.xyz') || domain.includes('.info')) {
            status = 'malicious';
            scamType = 'Phishing / Fake AI Offer';
            riskScore = 92;
        }

        // STEP 3: Store results to MongoDB for future instant automated checks
        const savedLink = new Link({
            url: rawUrl,
            domain: domain,
            status: status,
            scamType: scamType,
            riskScore: riskScore
        });
        await savedLink.save();

        return res.json({
            status: status,
            scamType: scamType,
            riskScore: riskScore,
            source: 'Live Engine Analysis'
        });

    } catch (error) {
        return res.status(400).json({ status: 'malicious', scamType: 'Malformed / Invalid Link Structure', riskScore: 80 });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Scam Shield API Gateway running on port ${PORT}`));