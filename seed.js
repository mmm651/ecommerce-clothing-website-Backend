const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const User = require('./models/user.model');
const Category = require('./models/category.model');
const SubCategory = require('./models/subCategory.model');
const Product = require('./models/product.model');
const Order = require('./models/order.model');
const Testimonial = require('./models/testimonial.model');
const Contact = require('./models/contact.model');
const Faq = require('./models/faq.model');
const Page = require('./models/page.model');
const Home = require('./models/home.model');
const About = require('./models/about.model');
const SiteSettings = require('./models/siteSettings.model');
const Cart = require('./models/cart.model');

// node seed.js          -> fills an empty database (stops if there are users already)
// node seed.js --fresh  -> deletes the old data first, then fills it
const fresh = process.argv.includes('--fresh');
const uploadsDir = path.join(__dirname,'uploads');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

// simple colored pictures, so the store does not look empty (saved inside uploads/)
const makeImage = (key,name,from,to) => {
    const words = name.split(' ');
    const middle = Math.ceil(words.length / 2);
    const line1 = words.slice(0,middle).join(' ');
    const line2 = words.slice(middle).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="800" height="1000" fill="url(#g)"/>
  <rect x="40" y="40" width="720" height="920" fill="none" stroke="#D4AF37" stroke-width="3"/>
  <text x="400" y="470" text-anchor="middle" font-family="Georgia, serif" font-size="52" fill="#F3E5AB">${line1}</text>
  <text x="400" y="535" text-anchor="middle" font-family="Georgia, serif" font-size="52" fill="#F3E5AB">${line2}</text>
  <text x="400" y="620" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#D4AF37" letter-spacing="6">EMERAUDE COUTURE</text>
</svg>`;
    const file = `seed-${key}.svg`;
    fs.writeFileSync(path.join(uploadsDir,file),svg,'utf8');
    return file;
}

const clearOldData = async () => {
    const models = [User,Category,SubCategory,Product,Order,Testimonial,Contact,Faq,Page,Home,About,SiteSettings,Cart];
    for(const model of models){
        await model.deleteMany({});
    }
    for(const file of fs.readdirSync(uploadsDir)){
        if(file.startsWith('seed-')){
            fs.unlinkSync(path.join(uploadsDir,file));
        }
    }
}

const seed = async () => {
    fs.mkdirSync(uploadsDir,{recursive:true});
    await mongoose.connect(process.env.MONGO_URI);
    console.log('mongodb connected');

    if(await User.countDocuments() > 0 && !fresh){
        console.log('The database already has data, nothing was changed.');
        console.log('Use "npm run seed:fresh" if you want to delete everything and start again.');
        return;
    }
    if(fresh){
        await clearOldData();
        console.log('old data deleted');
    }

    // ---------- users ----------
    const admin = await User.create({name:'Store Admin',email:'admin@example.com',phone:'01000000000',password:'Admin@12345',role:'admin'});
    const customer = await User.create({
        name:'Layla Mansour',
        email:'user@example.com',
        phone:'01012345678',
        password:'User@12345',
        addresses:[
            {label:'Home',street:'14 Nile Corniche, Maadi',city:'Cairo',phone:'01012345678',isDefault:true},
            {label:'Work',street:'8 Tahrir Square',city:'Giza',isDefault:false}
        ]
    });
    console.log('users created');

    // ---------- categories and subcategories ----------
    const women = await Category.create({name:'Women',desc:'Evening gowns, silk blouses and tailored coats.',imgURL:makeImage('cat-women','Women','#043927','#064E3B')});
    const men = await Category.create({name:'Men',desc:'Sharp suits, poplin shirts and fine knitwear.',imgURL:makeImage('cat-men','Men','#1E293B','#475569')});

    const subs = {};
    const subList = [
        ['Evening Dresses',women],['Silk Blouses',women],['Wool Coats',women],
        ['Tailored Suits',men],['Poplin Shirts',men],['Cashmere Knitwear',men]
    ];
    for(const [name,category] of subList){
        const colors = category === women ? ['#064E3B','#0A6847'] : ['#334155','#64748B'];
        subs[name] = await SubCategory.create({name,category:category._id,imgURL:makeImage(`sub-${name.toLowerCase().replace(/ /g,'-')}`,name,colors[0],colors[1])});
    }
    console.log('categories created');

    // ---------- products ----------
    // [name, description, price, stock, season, category, subcategory, newArrival, bestSeller]
    const productList = [
        ['Emerald Silk Gown','Floor length gown in heavy emerald silk with a hand finished gold hem.',8900,12,'all',women,'Evening Dresses',true,true],
        ['Gold Brocade Dress','Structured evening dress woven with gold thread brocade.',9500,3,'winter',women,'Evening Dresses',false,false],
        ['Ivory Silk Blouse','Light ivory blouse in pure silk with mother of pearl buttons.',2900,25,'summer',women,'Silk Blouses',true,false],
        ['Sterling Satin Blouse','Silver grey satin blouse with a relaxed collar.',2400,18,'all',women,'Silk Blouses',false,true],
        ['Camel Wool Coat','Double breasted coat in soft camel wool, fully lined.',7800,9,'winter',women,'Wool Coats',true,true],
        ['Emerald Velvet Cape','Short velvet cape with a gold clasp, made for winter evenings.',6400,0,'winter',women,'Wool Coats',false,false],
        ['Midnight Wool Suit','Two piece suit in midnight blue wool, cut slim and lined in silk.',11500,7,'winter',men,'Tailored Suits',true,true],
        ['Linen Summer Suit','Breathable stone linen suit for hot days and long dinners.',7200,2,'summer',men,'Tailored Suits',false,false],
        ['White Poplin Shirt','Classic white shirt in Egyptian cotton poplin.',1900,40,'all',men,'Poplin Shirts',false,true],
        ['Sky Poplin Shirt','Soft sky blue poplin shirt with a spread collar.',1800,30,'summer',men,'Poplin Shirts',true,false],
        ['Charcoal Cashmere Sweater','Fine knit crew neck in pure charcoal cashmere.',5200,14,'winter',men,'Cashmere Knitwear',false,true],
        ['Gold Trim Cardigan','Cashmere blend cardigan with gold trimmed edges.',4600,6,'winter',men,'Cashmere Knitwear',true,false]
    ];

    const products = [];
    for(const [name,desc,price,stock,season,category,subName,newArrival,bestSeller] of productList){
        const sub = subs[subName];
        const colors = category === women ? ['#043927','#0A6847'] : ['#1E293B','#475569'];
        products.push(await Product.create({
            name,desc,price,stock,season,newArrival,bestSeller,
            category:category._id,
            subCategory:sub._id,
            imgURL:makeImage(`product-${name.toLowerCase().replace(/ /g,'-')}`,name,colors[0],colors[1])
        }));
    }
    const byName = (name) => products.find(p => p.name === name);
    console.log('products created');

    // ---------- orders (spread over the last weeks, so the sales report has data) ----------
    const orderList = [
        [25,'delivered',[['Emerald Silk Gown',1]]],
        [20,'delivered',[['White Poplin Shirt',2],['Sky Poplin Shirt',1]]],
        [14,'delivered',[['Camel Wool Coat',1]]],
        [8,'shipped',[['Midnight Wool Suit',1],['White Poplin Shirt',1]]],
        [4,'preparing',[['Ivory Silk Blouse',2]]],
        [2,'pending',[['Charcoal Cashmere Sweater',1]]],
        [1,'pending',[['Sterling Satin Blouse',1],['Gold Trim Cardigan',1]]],
        [12,'cancelled_by_user',[['Linen Summer Suit',1]]]
    ];
    const home = customer.addresses[0];
    for(const [ago,status,lines] of orderList){
        const items = lines.map(([name,qty]) => {
            const p = byName(name);
            return {product:p._id,name:p.name,qty,price:p.price};
        });
        await Order.create({
            user:customer._id,
            items,
            addressId:home._id,
            address:`${home.street}, ${home.city}`,
            phone:home.phone,
            total:items.reduce((sum,i) => sum + i.price * i.qty,0),
            status,
            createdAt:daysAgo(ago),
            updatedAt:daysAgo(ago)
        });
    }
    console.log('orders created');

    // ---------- testimonials ----------
    const reviewList = [
        ['Emerald Silk Gown',5,'accepted','The silk is incredible and the fit was perfect for my sister\'s wedding.'],
        ['Emerald Silk Gown',4,'accepted','Beautiful colour. Delivery took two days longer than I expected.'],
        ['Camel Wool Coat',5,'accepted','Warm, soft and elegant. Worth every pound.'],
        ['White Poplin Shirt',5,'accepted','Best shirt I own. I ordered three more.'],
        ['Midnight Wool Suit',4,'pending','Great quality, waiting to see how it looks after the first wash.'],
        ['Linen Summer Suit',3,'pending','Nice linen, but the size runs a little small.'],
        ['Sky Poplin Shirt',1,'rejected','Spam message that should not be published.']
    ];
    for(const [name,rank,status,message] of reviewList){
        await Testimonial.create({name:customer.name,rank,message,status,user:customer._id,product:byName(name)._id});
    }
    console.log('testimonials created');

    // ---------- contact messages ----------
    await Contact.create([
        {name:'Mona Adel',email:'mona@example.com',message:'Hello, do you make dresses on custom measurements?',isSeen:false},
        {name:'Karim Fathy',email:'karim@example.com',message:'My order arrived with a missing button. Can you help me?',isSeen:false},
        {name:'Sara Younis',email:'sara@example.com',message:'Thank you for the quick delivery, the coat is lovely.',isSeen:true}
    ]);

    // ---------- faq ----------
    await Faq.create([
        {question:'How long does delivery take?',answer:'Orders inside Cairo and Giza arrive in 2 to 3 working days. Other cities take 3 to 5 working days.'},
        {question:'Can I cancel my order?',answer:'Yes. You can cancel any order while it is still pending, from the My Orders page.'},
        {question:'How do I know my size?',answer:'Every product page lists the fit. If you are between two sizes, we recommend the larger one.'},
        {question:'What if the price of an item in my bag changes?',answer:'We show you the new price in your bag and you must accept it before you can check out.'}
    ]);

    // ---------- legal pages ----------
    await Page.create([
        {slug:'terms-and-conditions',title:'Terms & Conditions',content:'By using this store you agree to these terms.\n\n1. Orders are confirmed when our team prepares them.\n2. Prices are in Egyptian pounds.\n3. You can cancel an order while it is pending.'},
        {slug:'privacy',title:'Privacy Policy',content:'We only keep the information we need to deliver your orders: your name, email, phone number and delivery addresses.\n\nWe never sell your data.'},
        {slug:'copyrights',title:'Copyrights',content:'All photos, texts and designs on this website belong to Emeraude Couture and cannot be copied without written permission.'}
    ]);

    // ---------- home, about, settings ----------
    await Home.create({tag:'SIGNATURE COLLECTION',title:'Emeraude Couture',subtitle:'handcrafted luxury in emerald and gold'});
    await About.create({
        sectionTag:'About Us',
        title:'100% Egyptian Cotton',
        description:'Emeraude Couture is a local brand that makes luxury garments from the finest Egyptian cotton, silk and wool.\n\nEvery piece is cut and finished by hand in our atelier.',
        stats:[
            {id:1,value:'12K+',label:'Happy clients'},
            {id:2,value:'100%',label:'Egyptian cotton'},
            {id:3,value:'8',label:'Years of craft'},
            {id:4,value:'48h',label:'Delivery in Cairo'}
        ]
    });
    await SiteSettings.create({socialLinks:[
        {platform:'Instagram',url:'https://instagram.com/emeraude.couture',isActive:true},
        {platform:'Facebook',url:'https://facebook.com/emeraude.couture',isActive:true},
        {platform:'TikTok',url:'https://tiktok.com/@emeraude.couture',isActive:false}
    ]});

    console.log('\nDone. You can log in with:');
    console.log(`  admin  ->  ${admin.email}  /  Admin@12345`);
    console.log(`  user   ->  ${customer.email}  /  User@12345`);
}

seed()
    .catch(err => {
        console.error('seed failed:',err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());