const Joi = require('joi');

exports.addFaq = Joi.object({
    question:Joi.string().trim().min(2).max(300).required(),
    answer:Joi.string().trim().min(2).max(2000).required()
});

exports.updateFaq = Joi.object({
    question:Joi.string().trim().min(2).max(300),
    answer:Joi.string().trim().min(2).max(2000)
}).min(1);
