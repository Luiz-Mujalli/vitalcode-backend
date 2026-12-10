// Imports
const { isIP } = require('node:net');
const { ipKeyGenerator } = require('express-rate-limit');

// =====================================================================================

// Rate Limit Key Generator
function rateLimitKeyGenerator(req) {
    let clientIP = req.ip;

    // Railway Public HTTP Proxy
    if (process.env.TRUST_RAILWAY_PROXY === 'true') {
        const forwardedIP = req.get('X-Real-IP');

        if (forwardedIP && isIP(forwardedIP)) {
            clientIP = forwardedIP;
        }
    }

    // Normalize IPv4 and IPv6 Addresses
    return ipKeyGenerator(
        clientIP || req.socket.remoteAddress || 'unknown'
    );
}

// =====================================================================================

// Export
module.exports = rateLimitKeyGenerator;