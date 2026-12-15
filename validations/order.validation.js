const Joi = require('joi');

exports.placeOrder = Joi.object({
    addressId:Joi.string().hex().length(24)
});

exports.updateStatus = Joi.object({
    status:Joi.string().valid(
        'pending',
        'preparing',
        'shipped',
        'delivered',
        'rejected',
        'cancelled_by_admin',
        'cancelled_by_user',
        'refund'
    ).required()
});
