// the user sees the stock only when 3 or less are left
exports.toPublic = (product)=>{
    const obj = product.toObject ? product.toObject() : product;
    const {stock,...rest} = obj;
    return {
        ...rest,
        outOfStock:stock === 0,
        ...(stock <= 3 && {stock})
    };
}
