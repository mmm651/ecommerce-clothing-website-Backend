const SubCategory = require('../models/subCategory.model');
const Category = require('../models/category.model');
const Product = require('../models/product.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');

exports.getAllSubCategories = asyncError(async (req,res,next)=>{
    const filter = {};
    if(req.user?.role !== 'admin'){
        filter.isAvailable = true;
    }
    if(req.query.category){
        const myCategory = await Category.findOne({slug:req.query.category});
        if(!myCategory){
            return next(new AppError('category not found',404));
        }
        filter.category = myCategory._id;
    }
    const mySubCategories = await SubCategory.find(filter).populate('category','name slug').sort('createdAt');
    res.status(200).json({message:'list all subcategories',data:mySubCategories});
})

exports.getSubCategoryBySlug = asyncError(async (req,res,next)=>{
    const slug = req.params.slug;
    const filter = {slug};
    if(req.user?.role !== 'admin'){
        filter.isAvailable = true;
    }
    const mySubCategory = await SubCategory.findOne(filter).populate('category','name slug');
    if(!mySubCategory){
        return next(new AppError(`can't find subcategory with slug:${slug}`,404));
    }
    res.status(200).json({message:`get subcategory by slug:${slug}`,data:mySubCategory});
})

exports.addSubCategory = asyncError(async (req,res,next)=>{
    const {name,category} = req.body;
    const myCategory = await Category.findById(category);
    if(!myCategory){
        return next(new AppError('category not found',404));
    }
    const imgURL = req.file ? req.file.filename : undefined;
    const mySubCategory = await SubCategory.create({name,category,imgURL});
    res.status(201).json({message:'subcategory added',data:mySubCategory});
})

exports.updateSubCategory = asyncError(async (req,res,next)=>{
    const mySubCategory = await SubCategory.findOne({slug:req.params.slug});
    if(!mySubCategory){
        return next(new AppError('subcategory not found',404));
    }
    if(req.body.category){
        const myCategory = await Category.findById(req.body.category);
        if(!myCategory){
            return next(new AppError('category not found',404));
        }
    }
    mySubCategory.set(req.body);
    if(req.file){
        mySubCategory.imgURL = req.file.filename;
    }
    await mySubCategory.save();
    res.status(200).json({message:'subcategory updated',data:mySubCategory});
})

exports.deleteSubCategory = asyncError(async (req,res,next)=>{
    const mySubCategory = await SubCategory.findOne({slug:req.params.slug});
    if(!mySubCategory){
        return next(new AppError('subcategory not found',404));
    }
    mySubCategory.isDeleted = true;
    await mySubCategory.save();
    await Product.updateMany({subCategory:mySubCategory._id},{isDeleted:true});
    res.status(200).json({message:'subcategory deleted'});
})
