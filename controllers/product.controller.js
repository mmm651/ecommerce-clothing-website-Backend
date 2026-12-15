const Product = require('../models/product.model');
const Category = require('../models/category.model');
const SubCategory = require('../models/subCategory.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const {toPublic} = require('../utils/product.util');
const {getPagination,paginated} = require('../utils/pagination.util');

exports.getAllProducts = asyncError(async (req,res,next)=>{
    const {category,subCategory,season,newArrival,bestSeller} = req.query;
    const {page,limit,skip} = getPagination(req.query,12);
    const isAdmin = req.user?.role === 'admin';
    const filter = {};
    if(!isAdmin){
        filter.isAvailable = true;
    }
    if(category){
        const myCategory = await Category.findOne({slug:category});
        if(!myCategory){
            return next(new AppError('category not found',404));
        }
        filter.category = myCategory._id;
    }
    if(subCategory){
        const mySubCategory = await SubCategory.findOne({slug:subCategory});
        if(!mySubCategory){
            return next(new AppError('subcategory not found',404));
        }
        filter.subCategory = mySubCategory._id;
    }
    if(season){
        filter.season = {$in:[season,'all']};
    }
    if(newArrival === 'true'){
        filter.newArrival = true;
    }
    if(bestSeller === 'true'){
        filter.bestSeller = true;
    }

    const [myProducts,total] = await Promise.all([
        Product.find(filter)
            .populate('category','name slug')
            .populate('subCategory','name slug')
            .sort('-createdAt')
            .skip(skip)
            .limit(limit)
            .lean(),
        Product.countDocuments(filter)
    ]);
    res.status(200).json({
        message:'list all products',
        data:paginated(isAdmin ? myProducts : myProducts.map(toPublic),total,page,limit)
    });
})

exports.addProduct = asyncError(async (req,res,next)=>{
    if(!req.file){
        return next(new AppError('product image is required',400));
    }
    const {name,desc,price,stock,season,category,subCategory,newArrival,bestSeller} = req.body;
    const mySubCategory = await SubCategory.findOne({_id:subCategory,category});
    if(!mySubCategory){
        return next(new AppError('subcategory does not belong to this category',400));
    }
    const imgURL = req.file.filename;
    const myProduct = await Product.create({name,desc,price,stock,season,category,subCategory,newArrival,bestSeller,imgURL});
    res.status(201).json({message:'product added',data:myProduct});
})

exports.getProductBySlug = asyncError(async (req,res,next)=>{
    const slug = req.params.slug;
    const isAdmin = req.user?.role === 'admin';
    const filter = {slug};
    if(!isAdmin){
        filter.isAvailable = true;
    }
    const myProduct = await Product.findOne(filter)
        .populate('category','name slug')
        .populate('subCategory','name slug')
        .lean();
    if(!myProduct){
        return next(new AppError(`can't find product with slug:${slug}`,404));
    }
    res.status(200).json({message:`get product by slug:${slug}`,data:isAdmin ? myProduct : toPublic(myProduct)});
})

exports.relatedProducts = asyncError(async (req,res,next)=>{
    const slug = req.params.slug;
    const myProduct = await Product.findOne({slug,isAvailable:true});
    if(!myProduct){
        return next(new AppError(`can't find product with slug:${slug}`,404));
    }
    const myProducts = await Product.find({
        subCategory:myProduct.subCategory,
        _id:{$ne:myProduct._id},
        isAvailable:true
    }).limit(4).lean();
    res.status(200).json({message:`products related to ${slug}`,data:myProducts.map(toPublic)});
})

exports.updateProduct = asyncError(async (req,res,next)=>{
    const myProduct = await Product.findOne({slug:req.params.slug});
    if(!myProduct){
        return next(new AppError('product not found',404));
    }
    myProduct.set(req.body);
    if(req.body.category || req.body.subCategory){
        const mySubCategory = await SubCategory.findOne({_id:myProduct.subCategory,category:myProduct.category});
        if(!mySubCategory){
            return next(new AppError('subcategory does not belong to this category',400));
        }
    }
    if(req.file){
        myProduct.imgURL = req.file.filename;
    }
    await myProduct.save();
    res.status(200).json({message:'product updated',data:myProduct});
})

exports.deleteProduct = asyncError(async (req,res,next)=>{
    const myProduct = await Product.findOne({slug:req.params.slug});
    if(!myProduct){
        return next(new AppError('product not found',404));
    }
    myProduct.isDeleted = true;
    await myProduct.save();
    res.status(200).json({message:'product deleted'});
})
