const Joi = require('joi');

exports.updateAbout = Joi.object({
    sectionTag:Joi.string().trim().max(100),
    title:Joi.string().trim().max(150),
    description:Joi.string().trim().max(1000),
    stats:Joi.array().items(Joi.object({
        id:Joi.number(),
        value:Joi.string().trim().required(),
        label:Joi.string().trim().required()
    }))
}).min(1);
