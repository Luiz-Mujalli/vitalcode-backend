// Imports
const { rateLimit } = require('express-rate-limit');
const rateLimitKeyGenerator = require('./rateLimitKeyGenerator');

// =====================================================================================

// Emergency Rate Limiter
const emergencyRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,

    keyGenerator: rateLimitKeyGenerator,

    standardHeaders: 'draft-7',
    legacyHeaders: false,

    message: {
        error: 'Muitas solicitações. Tente novamente em instantes.'
    }
});

// =====================================================================================

// Export
module.exports = emergencyRateLimiter;