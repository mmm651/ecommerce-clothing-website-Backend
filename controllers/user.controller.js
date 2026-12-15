const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');

const signToken = (user)=>{
    return jwt.sign(
        {id:user._id,role:user.role},
        process.env.JWT_SECRET,
        {expiresIn:process.env.JWT_EXPIRES_IN}
    )
}

const userData = (user)=>{
    return {_id:user._id,name:user.name,email:user.email,phone:user.phone,role:user.role};
}

exports.signup = asyncError(async (req,res,next)=>{
    const {name,email,phone,password} = req.body;
    const oldUser = await User.findOne({email});
    if(oldUser){
        return next(new AppError('email already exists',409));
    }
    const myUser = await User.create({name,email,phone,password});
    res.status(201).json({message:'signup success',token:signToken(myUser),data:userData(myUser)});
})

exports.login = asyncError(async (req,res,next)=>{
    const {email,password} = req.body;
    const myUser = await User.findOne({email}).select('+password');
    if(!myUser || !(await myUser.isCorrectPassword(password))){
        return next(new AppError('email or password is not correct',401));
    }
    res.status(200).json({message:'login success',token:signToken(myUser),data:userData(myUser)});
})

exports.me = asyncError(async (req,res)=>{
    res.status(200).json({message:'current user',data:req.user});
})

exports.addUser = asyncError(async (req,res)=>{
    const {name,email,phone,password,role,addresses} = req.body;
    const myUser = await User.create({name,email,phone,password,role,addresses});
    res.status(201).json({message:'user added',data:userData(myUser)});
})

exports.getAllUsers = asyncError(async (req,res)=>{
    const myUsers = await User.find();
    res.status(200).json({message:'list all users',data:myUsers});
})

exports.getAddresses = asyncError(async (req,res)=>{
    res.status(200).json({message:'list addresses',data:req.user.addresses});
})

exports.addAddress = asyncError(async (req,res)=>{
    const {label,street,city,phone} = req.body;
    const isDefault = req.user.addresses.length === 0;
    req.user.addresses.push({label,street,city,phone,isDefault});
    await req.user.save();
    res.status(201).json({message:'address added',data:req.user.addresses});
})

exports.updateAddress = asyncError(async (req,res,next)=>{
    const myAddress = req.user.addresses.id(req.params.addressId);
    if(!myAddress){
        return next(new AppError('address not found',404));
    }
    myAddress.set(req.body);
    await req.user.save();
    res.status(200).json({message:'address updated',data:req.user.addresses});
})

exports.deleteAddress = asyncError(async (req,res,next)=>{
    const myAddress = req.user.addresses.id(req.params.addressId);
    if(!myAddress){
        return next(new AppError('address not found',404));
    }
    const wasDefault = myAddress.isDefault;
    req.user.addresses.pull(myAddress._id);
    if(wasDefault && req.user.addresses.length > 0){
        req.user.addresses[0].isDefault = true;
    }
    await req.user.save();
    res.status(200).json({message:'address deleted',data:req.user.addresses});
})

exports.setDefaultAddress = asyncError(async (req,res,next)=>{
    if(!req.user.addresses.id(req.params.addressId)){
        return next(new AppError('address not found',404));
    }
    await req.user.setDefaultAddress(req.params.addressId);
    res.status(200).json({message:'default address updated',data:req.user.addresses});
})
