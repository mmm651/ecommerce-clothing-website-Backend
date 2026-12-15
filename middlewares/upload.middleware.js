const multer = require('multer');
const path = require('path');
const AppError = require('../utils/appError.util');

const fileFilter = (req,file,cb)=>{
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = ['.jpg','.jpeg','.png','.webp'];
    const allowedTypes = ['image/jpeg','image/png','image/webp'];
    if(!allowedExt.includes(ext) || !allowedTypes.includes(file.mimetype)){
        return cb(new AppError('only jpg, png, webp images are allowed',400),false)
    }
    cb(null,true);
}

const storage = multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,path.join(__dirname,'..','uploads'));
    },
    filename:(req,file,cb)=>{
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null,`${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
})

const MB = 1024 * 1024;
const upload = multer({
    storage,
    fileFilter,
    limits:{fileSize:2 * MB}
})

module.exports = {upload};
