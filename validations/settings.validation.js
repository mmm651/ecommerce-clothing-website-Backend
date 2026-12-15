const Joi = require('joi');

exports.updateSettings = Joi.object({
    socialLinks:Joi.array().items(Joi.object({
        platform:Joi.string().trim().required(),
        url:Joi.string().trim().uri().required(),
        isActive:Joi.boolean()
    })).required()
});
