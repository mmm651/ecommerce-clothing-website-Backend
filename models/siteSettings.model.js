const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
    socialLinks:[{
        platform:{type:String,required:true,trim:true},
        url:{type:String,required:true,trim:true},
        isActive:{type:Boolean,default:true}
    }]
},{
    timestamps:true
});

module.exports = mongoose.model('SiteSettings',siteSettingsSchema);
