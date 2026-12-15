const AppError = require('../utils/appError.util');

exports.authorize = (...allowedRoles)=>{
    return (req,res,next)=>{
        const myUser = req.user;
        if(!myUser || !allowedRoles.includes(myUser.role)){
            return next(new AppError('access denied',403));
        }
        next();
    }
}
