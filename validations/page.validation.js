const Joi = require('joi');

exports.updatePage = Joi.object({
    title:Joi.string().trim().min(2).max(100).required(),
    content:Joi.string().min(2).required()
});
