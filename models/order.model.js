const mongoose = require('mongoose');
const {STATUSES} = require('../utils/orderStatus.util');

const orderSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    items:[{
        product:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'Product',
            required:true
        },
        name:String,
        qty:{type:Number,required:true,min:1},
        price:{type:Number,required:true}
    }],
    addressId:{type:mongoose.Schema.Types.ObjectId},
    address:{type:String,required:true},
    phone:{type:String,required:true},
    total:{type:Number,required:true},
    status:{
        type:String,
        enum:STATUSES,
        default:'pending'
    }
},{
    timestamps:true
});

module.exports = mongoose.model('Order',orderSchema);
