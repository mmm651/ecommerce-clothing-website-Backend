const mongoose = require('mongoose');
const softDelete = require('../utils/softDelete.plugin');

const pageSchema = new mongoose.Schema({
    slug:{
        type:String,
        required:true,
        unique:true,
        enum:['terms-and-conditions','privacy','copyrights']
    },
    title:{type:String,required:true,trim:true},
    content:{type:String,required:true},
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
});

pageSchema.plugin(softDelete);

module.exports = mongoose.model('Page',pageSchema);
