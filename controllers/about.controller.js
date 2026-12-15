const About = require('../models/about.model');
const asyncError = require('../utils/catchAsync.util');
const cache = require('../utils/memoryCache.util');

const cacheKey = 'aboutCache';

exports.getAbout = asyncError(async (req,res)=>{
    const cachedAbout = cache.get(cacheKey);
    if(cachedAbout){
        return res.status(200).json({message:'about us cached',data:cachedAbout});
    }
    let myAbout = await About.findOne().lean();
    if(!myAbout){
        myAbout = (await About.create({})).toObject();
    }
    cache.set(cacheKey,myAbout);
    res.status(200).json({message:'about us',data:myAbout});
})

exports.updateAbout = asyncError(async (req,res)=>{
    const myAbout = await About.findOneAndUpdate({},req.body,{new:true,upsert:true,setDefaultsOnInsert:true});
    cache.del(cacheKey);
    res.status(200).json({message:'about updated',data:myAbout});
})
