const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

exports.addSubCategory = Joi.object({
    name:Joi.string().trim().min(2).max(50).required(),
    category:objectId.required()
});

exports.updateSubCategory = Joi.object({
    name:Joi.string().trim().min(2).max(50),
    category:objectId,
    isAvailable:Joi.boolean()
});
