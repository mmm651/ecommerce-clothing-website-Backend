const mongoose = require('mongoose');
const softDelete = require('../utils/softDelete.plugin');

const testimonialSchema = new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    rank:{type:Number,required:true,min:1,max:5},
    message:{type:String,required:true,maxlength:1000},
    status:{
        type:String,
        required:true,
        enum:['pending','accepted','rejected'],
        default:'pending'
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Product',
        required:true
    },
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
});

testimonialSchema.index({product:1,status:1});

testimonialSchema.plugin(softDelete);

module.exports = mongoose.model('Testimonial',testimonialSchema);
