const Category = require('../models/category.model');
const SubCategory = require('../models/subCategory.model');
const Product = require('../models/product.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');

exports.getAllCategories = asyncError(async (req,res)=>{
    const filter = {};
    if(req.user?.role !== 'admin'){
        filter.isAvailable = true;
    }
    const myCategories = await Category.find(filter).sort('createdAt');
    res.status(200).json({message:'list all categories',data:myCategories});
})

exports.getCategoryBySlug = asyncError(async (req,res,next)=>{
    const slug = req.params.slug;
    const isAdmin = req.user?.role === 'admin';
    const filter = {slug};
    if(!isAdmin){
        filter.isAvailable = true;
    }
    const myCategory = await Category.findOne(filter).lean();
    if(!myCategory){
        return next(new AppError(`can't find category with slug:${slug}`,404));
    }
    const subFilter = {category:myCategory._id};
    if(!isAdmin){
        subFilter.isAvailable = true;
    }
    const subCategories = await SubCategory.find(subFilter).lean();
    res.status(200).json({message:`get category by slug:${slug}`,data:{...myCategory,subCategories}});
})

exports.addCategory = asyncError(async (req,res)=>{
    const {name,desc} = req.body;
    const imgURL = req.file ? req.file.filename : undefined;
    const myCategory = await Category.create({name,desc,imgURL});
    res.status(201).json({message:'category added',data:myCategory});
})

exports.updateCategory = asyncError(async (req,res,next)=>{
    const myCategory = await Category.findOne({slug:req.params.slug});
    if(!myCategory){
        return next(new AppError('category not found',404));
    }
    myCategory.set(req.body);
    if(req.file){
        myCategory.imgURL = req.file.filename;
    }
    await myCategory.save();
    res.status(200).json({message:'category updated',data:myCategory});
})

exports.deleteCategory = asyncError(async (req,res,next)=>{
    const myCategory = await Category.findOne({slug:req.params.slug});
    if(!myCategory){
        return next(new AppError('category not found',404));
    }
    myCategory.isDeleted = true;
    await myCategory.save();
    await SubCategory.updateMany({category:myCategory._id},{isDeleted:true});
    await Product.updateMany({category:myCategory._id},{isDeleted:true});
    res.status(200).json({message:'category deleted'});
})
