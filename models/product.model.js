const mongoose = require('mongoose');
const slugify = require('slugify');
const softDelete = require('../utils/softDelete.plugin');

const productSchema = new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    desc:{type:String,required:true},
    price:{type:Number,required:true,min:0},
    imgURL:String,
    stock:{type:Number,required:true,min:0,default:0},
    slug:{
        type:String,
        unique:true,
        required:true
    },
    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Category',
        required:true
    },
    subCategory:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'SubCategory',
        required:true
    },
    season:{type:String,enum:['winter','summer','all'],default:'all'},
    isAvailable:{type:Boolean,default:true},
    newArrival:{type:Boolean,default:false},
    bestSeller:{type:Boolean,default:false},
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
});

productSchema.pre('validate',function (){
    if(this.isModified('name') && !this.slug){
        this.slug = `${slugify(this.name,{lower:true,strict:true})}-${Date.now().toString(36)}`;
    }
})

productSchema.plugin(softDelete);

module.exports = mongoose.model('Product',productSchema);
