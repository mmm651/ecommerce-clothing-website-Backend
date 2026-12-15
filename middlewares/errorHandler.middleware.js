const logger = require('../utils/logger.util');
const AppError = require('../utils/appError.util');

// turn the known mongoose / multer / body-parser errors into AppError
const handleKnownErrors = (err)=>{
    if(err.code === 11000){
        return new AppError('duplicate value already exists',409);
    }
    if(err.code === 'LIMIT_FILE_SIZE'){
        return new AppError('image must be 2MB or less',400);
    }
    if(err.name === 'MulterError'){
        return new AppError(err.message,400);
    }
    if(err.name === 'CastError'){
        return new AppError(`invalid ${err.path}`,400);
    }
    if(err.name === 'ValidationError'){
        return new AppError(err.message,400);
    }
    if(err.type === 'entity.parse.failed'){
        return new AppError('invalid json body',400);
    }
    return err;
}

module.exports = (err,req,res,next)=>{
    err = handleKnownErrors(err);
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    const logLevel = err.statusCode >= 500 ? 'error' : 'warn';
    logger[logLevel](`Error occured | ${req.method} ${req.originalUrl} : ${err.message}`,{
        stack:err.stack,
        user:req.user?._id,
        statusCode:err.statusCode
    })

    if(process.env.ENV_STAGE == 'development'){
        return res.status(err.statusCode).json({
            status:err.status,
            message:err.message,
            error:err.message,
            details:err.details,
            stack:err.stack
        });
    }
    if(err.isOperational){
        return res.status(err.statusCode).json({
            status:err.status,
            message:err.message,
            error:err.message,
            details:err.details
        });
    }
    res.status(500).json({
        status:'error',
        message:'something went wrong',
        error:'something went wrong'
    });
}
