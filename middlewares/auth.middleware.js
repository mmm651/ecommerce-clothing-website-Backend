const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');

const getToken = (req)=>{
    const authHeader = req.headers.authorization;
    if(authHeader?.startsWith('Bearer ')){
        return authHeader.split(' ')[1];
    }
    return null;
}

exports.authenticate = asyncError(async (req,res,next)=>{
    const token = getToken(req);
    if(!token){
        return next(new AppError('no token provided',401));
    }
    let decoded;
    try{
        decoded = jwt.verify(token,process.env.JWT_SECRET);
    }catch{
        return next(new AppError('invalid or expired token',401));
    }
    const myUser = await User.findById(decoded.id);
    if(!myUser){
        return next(new AppError('invalid or expired token',401));
    }
    req.user = myUser;
    next();
})

// for public routes that show more data to the admin
exports.optionalAuth = asyncError(async (req,res,next)=>{
    const token = getToken(req);
    if(!token){
        return next();
    }
    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        const myUser = await User.findById(decoded.id);
        if(myUser){
            req.user = myUser;
        }
    }catch{}
    next();
})
