const Joi = require('joi');

exports.sendMessage = Joi.object({
    name:Joi.string().trim().min(2).max(50).required(),
    email:Joi.string().trim().lowercase().email().required(),
    message:Joi.string().trim().min(2).max(1000).required()
});
