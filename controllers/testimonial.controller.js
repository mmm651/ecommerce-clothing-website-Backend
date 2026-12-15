const Testimonial = require('../models/testimonial.model');
const Product = require('../models/product.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const {getPagination,paginated} = require('../utils/pagination.util');

exports.addTestimonial = asyncError(async (req,res,next)=>{
    const {name,rank,message} = req.body;
    const myProduct = await Product.findOne({slug:req.params.slug,isAvailable:true});
    if(!myProduct){
        return next(new AppError('product not found',404));
    }
    const myTestimonial = await Testimonial.create({
        name:name || req.user.name,
        rank,
        message,
        product:myProduct._id,
        user:req.user._id
    });
    res.status(201).json({message:'testimonial sent, waiting for admin approval',data:myTestimonial});
})

exports.getProductTestimonials = asyncError(async (req,res,next)=>{
    const myProduct = await Product.findOne({slug:req.params.slug,isAvailable:true});
    if(!myProduct){
        return next(new AppError('product not found',404));
    }
    const myTestimonials = await Testimonial.find({product:myProduct._id,status:'accepted'})
        .select('name rank message createdAt')
        .sort('-createdAt');
    res.status(200).json({message:'list product testimonials',data:myTestimonials});
})

exports.getAllTestimonials = asyncError(async (req,res)=>{
    const {status} = req.query;
    const {page,limit,skip} = getPagination(req.query,20);
    const filter = {};
    if(status){
        filter.status = status;
    }
    const [myTestimonials,total] = await Promise.all([
        Testimonial.find(filter)
            .populate('product','name slug')
            .populate('user','name email')
            .sort('-createdAt')
            .skip(skip)
            .limit(limit),
        Testimonial.countDocuments(filter)
    ]);
    res.status(200).json({message:'list all testimonials',data:paginated(myTestimonials,total,page,limit)});
})

exports.updateTestimonialStatus = asyncError(async (req,res,next)=>{
    const myTestimonial = await Testimonial.findById(req.params.id);
    if(!myTestimonial){
        return next(new AppError('testimonial not found',404));
    }
    myTestimonial.status = req.body.status;
    await myTestimonial.save();
    res.status(200).json({message:'testimonial status updated',data:myTestimonial});
})

exports.deleteTestimonial = asyncError(async (req,res,next)=>{
    const myTestimonial = await Testimonial.findById(req.params.id);
    if(!myTestimonial){
        return next(new AppError('testimonial not found',404));
    }
    myTestimonial.isDeleted = true;
    await myTestimonial.save();
    res.status(200).json({message:'testimonial deleted'});
})
