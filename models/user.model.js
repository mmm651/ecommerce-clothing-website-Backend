const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const softDelete = require('../utils/softDelete.plugin');
const AppError = require('../utils/appError.util');

const userSchema = new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,unique:true,trim:true,lowercase:true},
    password:{type:String,required:true,select:false},
    role:{
        type:String,
        enum:['admin','user'],
        default:'user'
    },
    phone:{type:String,required:true},
    addresses:[{
        label:String,
        street:{type:String,required:true},
        city:{type:String,required:true},
        phone:String,
        isDefault:{type:Boolean,default:false}
    }],
    isDeleted:{type:Boolean,default:false}
},{
    timestamps:true
});

userSchema.pre('save',async function (){
    if(this.isModified('password')){
        this.password = await bcrypt.hash(this.password,11);
    }
})

userSchema.methods.isCorrectPassword = async function (inputPassword) {
    return await bcrypt.compare(inputPassword,this.password)
}

userSchema.methods.getDeliveryAddress = function (addressId) {
    if(!addressId){
        return this.addresses.find((a)=> a.isDefault);
    }
    return this.addresses.id(addressId) || null;
}

userSchema.methods.setDefaultAddress = async function (addressId) {
    const target = this.addresses.id(addressId);
    if(!target){
        throw new AppError('address not found',404);
    }
    this.addresses.forEach((a)=>{
        a.isDefault = false;
    });
    target.isDefault = true;
    return this.save();
}

userSchema.plugin(softDelete);

module.exports = mongoose.model('User',userSchema);
