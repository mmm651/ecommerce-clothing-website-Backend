const Joi = require('joi');

exports.addTestimonial = Joi.object({
    name:Joi.string().trim().min(2).max(50),
    rank:Joi.number().integer().min(1).max(5).required(),
    message:Joi.string().trim().min(2).max(1000).required()
});

exports.updateTestimonialStatus = Joi.object({
    status:Joi.string().valid('pending','accepted','rejected').required()
});
