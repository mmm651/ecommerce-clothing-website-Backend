const Joi = require('joi');

exports.addUser = Joi.object({
    name:Joi.string().trim().min(2).max(50).required(),
    email:Joi.string().trim().lowercase().email().required(),
    phone:Joi.string().pattern(/^01[0-9]{9}$/).required(),
    password:Joi.string().min(8).max(64).required(),
    role:Joi.string().valid('admin','user'),
    addresses:Joi.array().items(Joi.object({
        label:Joi.string().trim().max(30),
        street:Joi.string().trim().min(3).max(150).required(),
        city:Joi.string().trim().min(2).max(50).required(),
        phone:Joi.string().pattern(/^01[0-9]{9}$/),
        isDefault:Joi.boolean()
    }))
});

exports.addAddress = Joi.object({
    label:Joi.string().trim().max(30),
    street:Joi.string().trim().min(3).max(150).required(),
    city:Joi.string().trim().min(2).max(50).required(),
    phone:Joi.string().pattern(/^01[0-9]{9}$/)
});

exports.updateAddress = Joi.object({
    label:Joi.string().trim().max(30),
    street:Joi.string().trim().min(3).max(150),
    city:Joi.string().trim().min(2).max(50),
    phone:Joi.string().pattern(/^01[0-9]{9}$/)
}).min(1);
