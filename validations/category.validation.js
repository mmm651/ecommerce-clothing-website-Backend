const Joi = require('joi');

exports.addCategory = Joi.object({
    name:Joi.string().trim().min(2).max(50).required(),
    desc:Joi.string().trim().min(2).max(500).required()
});

exports.updateCategory = Joi.object({
    name:Joi.string().trim().min(2).max(50),
    desc:Joi.string().trim().min(2).max(500),
    isAvailable:Joi.boolean()
});
