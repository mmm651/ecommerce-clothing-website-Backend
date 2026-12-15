const rateLimit = require('express-rate-limit');

exports.authLimiter = rateLimit({
    windowMs:15 * 60 * 1000,
    limit:10,
    message:{status:'fail',message:'too many attempts, try again later',error:'too many attempts, try again later'}
});

exports.contactLimiter = rateLimit({
    windowMs:60 * 60 * 1000,
    limit:5,
    message:{status:'fail',message:'too many messages, try again later',error:'too many messages, try again later'}
});
