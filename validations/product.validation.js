const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

exports.addProduct = Joi.object({
    name:Joi.string().trim().min(2).max(100).required(),
    desc:Joi.string().trim().min(2).max(1000).required(),
    price:Joi.number().min(0).required(),
    stock:Joi.number().integer().min(0).required(),
    season:Joi.string().valid('winter','summer','all'),
    category:objectId.required(),
    subCategory:objectId.required(),
    newArrival:Joi.boolean(),
    bestSeller:Joi.boolean()
});

exports.updateProduct = Joi.object({
    name:Joi.string().trim().min(2).max(100),
    desc:Joi.string().trim().min(2).max(1000),
    price:Joi.number().min(0),
    stock:Joi.number().integer().min(0),
    season:Joi.string().valid('winter','summer','all'),
    category:objectId,
    subCategory:objectId,
    isAvailable:Joi.boolean(),
    newArrival:Joi.boolean(),
    bestSeller:Joi.boolean()
});
