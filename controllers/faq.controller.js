const FAQ = require('../models/faq.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const cache = require('../utils/memoryCache.util');

const cacheKey = 'faqsCache';

exports.getAllFaqs = asyncError(async (req,res)=>{
    const cachedFaqs = cache.get(cacheKey);
    if(cachedFaqs){
        return res.status(200).json({message:'list all cached faqs',data:cachedFaqs});
    }
    const myFaqs = await FAQ.find().sort('createdAt').lean();
    cache.set(cacheKey,myFaqs);
    res.status(200).json({message:'list all faqs',data:myFaqs});
})

exports.addFaq = asyncError(async (req,res)=>{
    const {question,answer} = req.body;
    const myFaq = await FAQ.create({question,answer});
    cache.del(cacheKey);
    res.status(201).json({message:'faq added',data:myFaq});
})

exports.updateFaq = asyncError(async (req,res,next)=>{
    const myFaq = await FAQ.findById(req.params.id);
    if(!myFaq){
        return next(new AppError('faq not found',404));
    }
    myFaq.set(req.body);
    await myFaq.save();
    cache.del(cacheKey);
    res.status(200).json({message:'faq updated',data:myFaq});
})

exports.deleteFaq = asyncError(async (req,res,next)=>{
    const myFaq = await FAQ.findById(req.params.id);
    if(!myFaq){
        return next(new AppError('faq not found',404));
    }
    myFaq.isDeleted = true;
    await myFaq.save();
    cache.del(cacheKey);
    res.status(200).json({message:'faq deleted'});
})
