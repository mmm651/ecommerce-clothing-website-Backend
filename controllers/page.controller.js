const Page = require('../models/page.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const cache = require('../utils/memoryCache.util');

const slugs = ['terms-and-conditions','privacy','copyrights'];

exports.getPage = asyncError(async (req,res,next)=>{
    const slug = req.params.slug;
    if(!slugs.includes(slug)){
        return next(new AppError('page not found',404));
    }
    const cachedPage = cache.get(`pageCache_${slug}`);
    if(cachedPage){
        return res.status(200).json({message:`get cached page ${slug}`,data:cachedPage});
    }
    const myPage = await Page.findOne({slug}).lean();
    if(!myPage){
        return next(new AppError('page not found',404));
    }
    cache.set(`pageCache_${slug}`,myPage);
    res.status(200).json({message:`get page ${slug}`,data:myPage});
})

exports.updatePage = asyncError(async (req,res,next)=>{
    const slug = req.params.slug;
    if(!slugs.includes(slug)){
        return next(new AppError('page not found',404));
    }
    const {title,content} = req.body;
    const myPage = await Page.findOneAndUpdate({slug},{title,content},{new:true,upsert:true,runValidators:true});
    cache.del(`pageCache_${slug}`);
    res.status(200).json({message:`page ${slug} updated`,data:myPage});
})
