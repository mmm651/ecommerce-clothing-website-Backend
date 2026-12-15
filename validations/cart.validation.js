const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

exports.addItem = Joi.object({
    productId:objectId.required(),
    qty:Joi.number().integer().min(1).max(20).default(1)
});

exports.updateItem = Joi.object({
    qty:Joi.number().integer().min(1).max(20).required()
});

exports.mergeCart = Joi.object({
    items:Joi.array().max(50).items(Joi.object({
        productId:objectId.required(),
        qty:Joi.number().integer().min(1).max(20).default(1)
    })).required()
});
