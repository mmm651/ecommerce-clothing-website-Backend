const AppError = require('../utils/appError.util');

module.exports = (schema)=> (req,res,next)=>{
    const {error,value} = schema.validate(req.body || {},{
        abortEarly:false,
        stripUnknown:true
    });
    if(error){
        return next(new AppError('validation error',400,error.details.map(d=> d.message)));
    }
    req.body = value;
    next();
}
