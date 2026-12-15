const Contact = require('../models/contact.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const {getPagination,paginated} = require('../utils/pagination.util');

exports.sendMessage = asyncError(async (req,res)=>{
    const {name,email,message} = req.body;
    await Contact.create({name,email,message});
    res.status(201).json({message:'message sent'});
})

exports.getAllMessages = asyncError(async (req,res)=>{
    const {isSeen} = req.query;
    const {page,limit,skip} = getPagination(req.query,20);
    const filter = {};
    if(isSeen){
        filter.isSeen = isSeen === 'true';
    }
    const [myMessages,total] = await Promise.all([
        Contact.find(filter).sort('-createdAt').skip(skip).limit(limit),
        Contact.countDocuments(filter)
    ]);
    res.status(200).json({message:'list all messages',data:paginated(myMessages,total,page,limit)});
})

exports.getMessage = asyncError(async (req,res,next)=>{
    const myMessage = await Contact.findById(req.params.id);
    if(!myMessage){
        return next(new AppError('message not found',404));
    }
    if(!myMessage.isSeen){
        myMessage.isSeen = true;
        await myMessage.save();
    }
    res.status(200).json({message:'message details',data:myMessage});
})

exports.deleteMessage = asyncError(async (req,res,next)=>{
    const myMessage = await Contact.findById(req.params.id);
    if(!myMessage){
        return next(new AppError('message not found',404));
    }
    myMessage.isDeleted = true;
    await myMessage.save();
    res.status(200).json({message:'message deleted'});
})
