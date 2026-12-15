const mongoose = require('mongoose');
const softDelete = require('../utils/softDelete.plugin');

const contactSchema = new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,trim:true,lowercase:true},
    message:{type:String,required:true},
    isSeen:{type:Boolean,default:false},
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
});

contactSchema.plugin(softDelete);

module.exports = mongoose.model('Contact',contactSchema);
