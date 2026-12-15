const SiteSettings = require('../models/siteSettings.model');
const asyncError = require('../utils/catchAsync.util');
const cache = require('../utils/memoryCache.util');

const cacheKey = 'settingsCache';

exports.getSettings = asyncError(async (req,res)=>{
    const cachedSettings = cache.get(cacheKey);
    if(cachedSettings){
        return res.status(200).json({message:'site settings cached',data:cachedSettings});
    }
    let mySettings = await SiteSettings.findOne().lean();
    if(!mySettings){
        mySettings = (await SiteSettings.create({socialLinks:[]})).toObject();
    }
    cache.set(cacheKey,mySettings);
    res.status(200).json({message:'site settings',data:mySettings});
})

exports.updateSettings = asyncError(async (req,res)=>{
    const mySettings = await SiteSettings.findOneAndUpdate({},{socialLinks:req.body.socialLinks},{new:true,upsert:true});
    cache.del(cacheKey);
    res.status(200).json({message:'settings updated',data:mySettings});
})
