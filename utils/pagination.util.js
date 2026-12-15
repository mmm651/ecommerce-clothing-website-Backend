exports.getPagination = (query,defaultLimit = 12)=>{
    const page = Math.max(parseInt(query.page) || 1,1);
    const limit = Math.min(Math.max(parseInt(query.limit) || defaultLimit,1),100);
    return {page,limit,skip:(page - 1) * limit};
}

exports.paginated = (items,total,page,limit)=>{
    return {items,total,page,pages:Math.ceil(total / limit)};
}
