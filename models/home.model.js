const mongoose = require('mongoose');

const homeSchema = new mongoose.Schema({
    tag:{type:String,default:'ATELIER OF DAILY USE'},
    title:{type:String,default:'Naked Panther'},
    subtitle:{type:String,default:'explore our collection'}
},{
    timestamps:true
});

module.exports = mongoose.model('Home',homeSchema);
