const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const {toPublic} = require('../utils/product.util');

const getMyCart = async (userId)=>{
    let myCart = await Cart.findOne({user:userId});
    if(!myCart){
        myCart = await Cart.create({user:userId,items:[]});
    }
    return myCart;
}

// compare the saved price with the current price every time the cart is shown
const showCart = async (myCart)=>{
    await myCart.populate('items.product');
    const items = [];
    for(const item of [...myCart.items]){
        const product = item.product;
        if(!product || !product.isAvailable){
            myCart.items.pull(item._id);
            continue;
        }
        item.isPriceChanged = item.priceAtAdd !== product.price;
        items.push({
            _id:item._id,
            product:toPublic(product),
            qty:item.qty,
            priceAtAdd:item.priceAtAdd,
            currentPrice:product.price,
            isPriceChanged:item.isPriceChanged
        });
    }
    await myCart.save();
    let total = 0;
    for(const i of items){
        total += i.currentPrice * i.qty;
    }
    return {items,total,hasPriceChanges:items.some((i)=> i.isPriceChanged)};
}

const checkStock = (product,qty)=>{
    if(product.stock === 0){
        throw new AppError('out of stock',409);
    }
    if(qty > product.stock){
        throw new AppError(`only ${product.stock} left in stock`,409);
    }
}

exports.getCart = asyncError(async (req,res)=>{
    const myCart = await getMyCart(req.user._id);
    res.status(200).json({message:'get cart',data:await showCart(myCart)});
})

exports.addItem = asyncError(async (req,res,next)=>{
    const {productId,qty} = req.body;
    const myProduct = await Product.findOne({_id:productId,isAvailable:true});
    if(!myProduct){
        return next(new AppError('product not found',404));
    }
    const myCart = await getMyCart(req.user._id);
    const oldItem = myCart.items.find((i)=> i.product.equals(myProduct._id));
    const newQty = oldItem ? oldItem.qty + qty : qty;
    checkStock(myProduct,newQty);
    if(oldItem){
        oldItem.qty = newQty;
    }else{
        myCart.items.push({product:myProduct._id,qty,priceAtAdd:myProduct.price});
    }
    await myCart.save();
    res.status(201).json({message:'item added',data:await showCart(myCart)});
})

exports.updateItem = asyncError(async (req,res,next)=>{
    const myCart = await getMyCart(req.user._id);
    const myItem = myCart.items.id(req.params.itemId);
    if(!myItem){
        return next(new AppError('item not found',404));
    }
    const myProduct = await Product.findOne({_id:myItem.product,isAvailable:true});
    if(!myProduct){
        return next(new AppError('product not found',404));
    }
    checkStock(myProduct,req.body.qty);
    myItem.qty = req.body.qty;
    await myCart.save();
    res.status(200).json({message:'item updated',data:await showCart(myCart)});
})

exports.removeItem = asyncError(async (req,res,next)=>{
    const myCart = await getMyCart(req.user._id);
    const myItem = myCart.items.id(req.params.itemId);
    if(!myItem){
        return next(new AppError('item not found',404));
    }
    myCart.items.pull(myItem._id);
    await myCart.save();
    res.status(200).json({message:'item removed',data:await showCart(myCart)});
})

exports.clearCart = asyncError(async (req,res)=>{
    const myCart = await getMyCart(req.user._id);
    myCart.items = [];
    await myCart.save();
    res.status(200).json({message:'cart cleared'});
})

// the user accepts the new prices, so the saved price becomes the current price
exports.acceptPrices = asyncError(async (req,res)=>{
    const myCart = await getMyCart(req.user._id);
    await myCart.populate('items.product');
    for(const item of myCart.items){
        if(item.product){
            item.priceAtAdd = item.product.price;
            item.isPriceChanged = false;
        }
    }
    await myCart.save();
    res.status(200).json({message:'prices updated',data:await showCart(myCart)});
})

// the local storage cart is merged with the cart in the database after login
exports.mergeCart = asyncError(async (req,res)=>{
    const myCart = await getMyCart(req.user._id);
    for(const {productId,qty} of req.body.items){
        const myProduct = await Product.findOne({_id:productId,isAvailable:true});
        if(!myProduct || myProduct.stock === 0){
            continue;
        }
        const oldItem = myCart.items.find((i)=> i.product.equals(myProduct._id));
        const newQty = Math.min(oldItem ? oldItem.qty + qty : qty,myProduct.stock);
        if(oldItem){
            oldItem.qty = newQty;
        }else{
            myCart.items.push({product:myProduct._id,qty:newQty,priceAtAdd:myProduct.price});
        }
    }
    await myCart.save();
    res.status(200).json({message:'cart merged',data:await showCart(myCart)});
})
