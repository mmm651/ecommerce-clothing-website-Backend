const Home = require('../models/home.model');
const Product = require('../models/product.model');
const asyncError = require('../utils/catchAsync.util');
const {toPublic} = require('../utils/product.util');

exports.getHome = asyncError(async (req,res)=>{
    let myHome = await Home.findOne();
    if(!myHome){
        myHome = await Home.create({});
    }
    const [newArrivals,bestSellers] = await Promise.all([
        Product.find({newArrival:true,isAvailable:true}).limit(8).lean(),
        Product.find({bestSeller:true,isAvailable:true}).limit(8).lean()
    ]);
    res.status(200).json({
        message:'home page',
        data:{
            ...myHome.toObject(),
            newArrivals:newArrivals.map(toPublic),
            bestSellers:bestSellers.map(toPublic)
        }
    });
})

exports.updateHome = asyncError(async (req,res)=>{
    const myHome = await Home.findOneAndUpdate({},req.body,{new:true,upsert:true,setDefaultsOnInsert:true});
    res.status(200).json({message:'home updated',data:myHome});
})

// the admin chooses the products of new arrivals and best sellers
exports.setSections = asyncError(async (req,res)=>{
    const {newArrivals,bestSellers} = req.body;
    if(newArrivals){
        await Product.updateMany({},{newArrival:false});
        await Product.updateMany({_id:{$in:newArrivals}},{newArrival:true});
    }
    if(bestSellers){
        await Product.updateMany({},{bestSeller:false});
        await Product.updateMany({_id:{$in:bestSellers}},{bestSeller:true});
    }
    res.status(200).json({message:'home sections updated'});
})
