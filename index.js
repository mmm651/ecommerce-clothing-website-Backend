const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const app = express();
const port = process.env.PORT || 3000;
const {connectDB} = require('./config/db.config');
connectDB();

app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors());
app.use(express.json());
// //http://localhost:3000/uploads/../../passwords.txt
// app.use('/uploads',express.static('./uploads')); ---> wrong
app.use('/uploads',express.static(path.join(__dirname,'uploads')));

app.use('/api/v1/users',require('./routes/user.route'));
app.use('/api/v1/categories',require('./routes/category.route'));
app.use('/api/v1/subcategories',require('./routes/subCategory.route'));
app.use('/api/v1/products',require('./routes/product.route'));
app.use('/api/v1/cart',require('./routes/cart.route'));
app.use('/api/v1/orders',require('./routes/order.route'));
app.use('/api/v1/testimonials',require('./routes/testimonial.route'));
app.use('/api/v1/contact',require('./routes/contact.route'));
app.use('/api/v1/faq',require('./routes/faq.route'));
app.use('/api/v1/pages',require('./routes/page.route'));
app.use('/api/v1/home',require('./routes/home.route'));
app.use('/api/v1/about',require('./routes/about.route'));
app.use('/api/v1/settings',require('./routes/settings.route'));
app.use('/api/v1/dashboard',require('./routes/dashboard.route'));

const AppError = require('./utils/appError.util');
app.use((req,res,next)=>{
    next(new AppError(`can't find ${req.originalUrl} on this server`,404))
})
const errorHandler = require('./middlewares/errorHandler.middleware');
app.use(errorHandler);
app.listen(port,_=> console.log(`server started at port:${port}`));
