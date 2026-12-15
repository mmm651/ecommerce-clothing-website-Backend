const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema({
    sectionTag:{type:String,default:'About Us'},
    title:{type:String,default:'100% Egyptian Cotton'},
    description:{type:String,default:'Egyptian Local Brand'},
    stats:[{
        id:Number,
        value:String,
        label:String
    }]
},{
    timestamps:true
});

module.exports = mongoose.model('About',aboutSchema);
