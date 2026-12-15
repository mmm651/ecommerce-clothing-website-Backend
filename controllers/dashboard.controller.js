const Order = require('../models/order.model');
const Testimonial = require('../models/testimonial.model');
const Contact = require('../models/contact.model');
const AppError = require('../utils/appError.util');
const asyncError = require('../utils/catchAsync.util');
const {RELEASING} = require('../utils/orderStatus.util');

// rejected / cancelled / refunded orders are not counted as sales
const getSales = async (from,to)=>{
    const match = {createdAt:{$gte:from,$lte:to},status:{$nin:RELEASING}};

    const summary = await Order.aggregate([
        {$match:match},
        {$unwind:'$items'},
        {$group:{
            _id:null,
            totalSales:{$sum:{$multiply:['$items.price','$items.qty']}},
            itemsSold:{$sum:'$items.qty'},
            orders:{$addToSet:'$_id'}
        }},
        {$project:{_id:0,totalSales:1,itemsSold:1,ordersCount:{$size:'$orders'}}}
    ]);

    const byDay = await Order.aggregate([
        {$match:match},
        {$group:{
            _id:{$dateToString:{format:'%Y-%m-%d',date:'$createdAt'}},
            sales:{$sum:'$total'},
            orders:{$sum:1}
        }},
        {$sort:{_id:1}}
    ]);

    const topProducts = await Order.aggregate([
        {$match:match},
        {$unwind:'$items'},
        {$group:{
            _id:'$items.product',
            name:{$first:'$items.name'},
            qty:{$sum:'$items.qty'},
            sales:{$sum:{$multiply:['$items.price','$items.qty']}}
        }},
        {$sort:{sales:-1}},
        {$limit:5}
    ]);

    return {...(summary[0] || {totalSales:0,itemsSold:0,ordersCount:0}),byDay,topProducts};
}

exports.getDashboard = asyncError(async (req,res)=>{
    const [pendingOrders,pendingTestimonials,unseenMessages] = await Promise.all([
        Order.countDocuments({status:'pending'}),
        Testimonial.countDocuments({status:'pending'}),
        Contact.countDocuments({isSeen:false})
    ]);
    res.status(200).json({message:'admin dashboard',data:{pendingOrders,pendingTestimonials,unseenMessages}});
})

exports.salesReport = asyncError(async (req,res,next)=>{
    const {from,to,compare} = req.query;
    const start = new Date(from);
    const end = new Date(to);
    if(!from || !to || isNaN(start) || isNaN(end) || start > end){
        return next(new AppError('from and to dates are required',400));
    }
    end.setHours(23,59,59,999);

    const current = await getSales(start,end);
    const data = {from:start,to:end,current};

    if(compare === 'true'){
        const length = end - start;
        const prevEnd = new Date(start.getTime() - 1);
        const prevStart = new Date(prevEnd.getTime() - length);
        const previous = await getSales(prevStart,prevEnd);
        data.previous = {from:prevStart,to:prevEnd,...previous};
        if(previous.totalSales){
            data.salesChangePercent = Number((((current.totalSales - previous.totalSales) / previous.totalSales) * 100).toFixed(2));
        }
    }
    res.status(200).json({message:'sales report',data});
})
