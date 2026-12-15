const Joi = require('joi');

exports.signup = Joi.object({
    name:Joi.string().trim().min(2).max(50).required(),
    email:Joi.string().trim().lowercase().email().required(),
    phone:Joi.string().pattern(/^01[0-9]{9}$/).required(),
    password:Joi.string().min(8).max(64).required()
});

exports.login = Joi.object({
    email:Joi.string().trim().lowercase().email().required(),
    password:Joi.string().required()
});
