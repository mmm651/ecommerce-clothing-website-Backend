const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

exports.updateHome = Joi.object({
    tag:Joi.string().trim().max(100),
    title:Joi.string().trim().max(100),
    subtitle:Joi.string().trim().max(200)
}).min(1);

exports.setSections = Joi.object({
    newArrivals:Joi.array().items(objectId),
    bestSellers:Joi.array().items(objectId)
}).min(1);
