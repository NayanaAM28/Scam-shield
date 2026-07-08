// models/Link.js
const mongoose = require('mongoose');

const LinkSchema = new mongoose.Schema({
    url: { type: String, required: true, unique: true },
    domain: { type: String, required: true },
    status: { type: String, enum: ['safe', 'malicious'], required: true },
    scamType: { type: String, default: 'None' }, 
    riskScore: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now, expires: '7d' } // Automatically clears cache after 7 days
});

module.exports = mongoose.model('Link', LinkSchema);