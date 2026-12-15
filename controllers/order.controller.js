const mongoose = require('mongoose');
const Order = require('../models/order.model');
const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const {RELEASING} = require('../utils/orderStatus.util');
const {getPagination,paginated} = require('../utils/pagination.util');

const takeStock = async (items,session)=>{
    for(const item of items){
        const myProduct = await Product.findOneAndUpdate(
            {_id:item.product,stock:{$gte:item.qty}},
            {$inc:{stock:-item.qty}},
            {session,new:true}
        );
        if(!myProduct){
            throw new AppError('some items are out of stock',409,{productId:item.product});
        }
    }
}

const returnStock = async (items,session)=>{
    for(const item of items){
        await Product.updateOne({_id:item.product},{$inc:{stock:item.qty}},{session});
    }
}

exports.placeOrder = asyncError(async (req,res,next)=>{
    const myCart = await Cart.findOne({user:req.user._id});
    if(!myCart || myCart.items.length === 0){
        return next(new AppError('cart is empty',400));
    }
    const myAddress = req.user.getDeliveryAddress(req.body.addressId);
    if(!myAddress){
        return next(new AppError('no delivery address found',400));
    }

    const session = await mongoose.startSession();
    let myOrder;
    try{
        await session.withTransaction(async ()=>{
            const orderItems = [];
            let total = 0;
            for(const item of myCart.items){
                // the user buys with the current price, and the first buyer takes the last pieces
                const myProduct = await Product.findOneAndUpdate(
                    {_id:item.product,isAvailable:true,stock:{$gte:item.qty}},
                    {$inc:{stock:-item.qty}},
                    {session,new:true}
                );
                if(!myProduct){
                    throw new AppError('some items are out of stock',409,{productId:item.product});
                }
                orderItems.push({
                    product:myProduct._id,
                    name:myProduct.name,
                    qty:item.qty,
                    price:myProduct.price
                });
                total += myProduct.price * item.qty;
            }
            const created = await Order.create([{
                user:req.user._id,
                items:orderItems,
                addressId:myAddress._id,
                address:`${myAddress.street}, ${myAddress.city}`,
                phone:myAddress.phone || req.user.phone,
                total
            }],{session});
            myOrder = created[0];
            myCart.items = [];
            await myCart.save({session});
        });
    }finally{
        session.endSession();
    }
    res.status(201).json({message:'order placed',data:myOrder});
})

exports.myOrders = asyncError(async (req,res)=>{
    const myOrders = await Order.find({user:req.user._id}).populate('items.product','slug imgURL').sort('-createdAt');
    res.status(200).json({message:'list my orders',data:myOrders});
})

exports.getOrder = asyncError(async (req,res,next)=>{
    const filter = {_id:req.params.id};
    if(req.user.role !== 'admin'){
        filter.user = req.user._id;
    }
    const myOrder = await Order.findOne(filter)
        .populate('items.product','slug imgURL')
        .populate('user','name email phone');
    if(!myOrder){
        return next(new AppError('order not found',404));
    }
    res.status(200).json({message:'order details',data:myOrder});
})

exports.cancelOrder = asyncError(async (req,res)=>{
    const session = await mongoose.startSession();
    let myOrder;
    try{
        await session.withTransaction(async ()=>{
            myOrder = await Order.findOne({_id:req.params.id,user:req.user._id}).session(session);
            if(!myOrder){
                throw new AppError('order not found',404);
            }
            if(myOrder.status !== 'pending'){
                throw new AppError('only pending orders can be cancelled',409);
            }
            await returnStock(myOrder.items,session);
            myOrder.status = 'cancelled_by_user';
            await myOrder.save({session});
        });
    }finally{
        session.endSession();
    }
    res.status(200).json({message:'order cancelled',data:myOrder});
})

exports.getAllOrders = asyncError(async (req,res)=>{
    const {status,from,to} = req.query;
    const {page,limit,skip} = getPagination(req.query,20);
    const filter = {};
    if(status){
        filter.status = status;
    }
    if(from || to){
        filter.createdAt = {};
        if(from){
            filter.createdAt.$gte = new Date(from);
        }
        if(to){
            const end = new Date(to);
            end.setHours(23,59,59,999);
            filter.createdAt.$lte = end;
        }
    }
    const [myOrders,total] = await Promise.all([
        Order.find(filter).populate('user','name email phone').sort('-createdAt').skip(skip).limit(limit),
        Order.countDocuments(filter)
    ]);
    res.status(200).json({message:'list all orders',data:paginated(myOrders,total,page,limit)});
})

// the admin can change the status to any status at any time
// the stock goes back when the order is rejected/cancelled/refunded, and is taken again if it comes back
exports.updateStatus = asyncError(async (req,res)=>{
    const {status} = req.body;
    const session = await mongoose.startSession();
    let myOrder;
    try{
        await session.withTransaction(async ()=>{
            myOrder = await Order.findById(req.params.id).session(session);
            if(!myOrder){
                throw new AppError('order not found',404);
            }
            const wasReleased = RELEASING.includes(myOrder.status);
            const willRelease = RELEASING.includes(status);
            if(!wasReleased && willRelease){
                await returnStock(myOrder.items,session);
            }
            if(wasReleased && !willRelease){
                await takeStock(myOrder.items,session);
            }
            myOrder.status = status;
            await myOrder.save({session});
        });
    }finally{
        session.endSession();
    }
    res.status(200).json({message:'order status updated',data:myOrder});
})
