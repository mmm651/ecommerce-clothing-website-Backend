const mongoose = require('mongoose');
const slugify = require('slugify');
const softDelete = require('../utils/softDelete.plugin');

const subCategorySchema = new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    slug:{type:String,unique:true,index:true},
    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Category',
        required:true
    },
    imgURL:String,
    isAvailable:{type:Boolean,default:true},
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
});

subCategorySchema.pre('validate',function (){
    if(this.isModified('name')){
        this.slug = slugify(this.name,{lower:true,strict:true});
    }
})

subCategorySchema.plugin(softDelete);

module.exports = mongoose.model('SubCategory',subCategorySchema);
