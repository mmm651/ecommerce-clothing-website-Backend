const mongoose = require('mongoose');
const softDelete = require('../utils/softDelete.plugin');

const faqSchema = new mongoose.Schema({
    question:{type:String,required:true,trim:true},
    answer:{type:String,required:true},
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
});

faqSchema.plugin(softDelete);

module.exports = mongoose.model('FAQ',faqSchema);
