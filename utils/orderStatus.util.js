exports.STATUSES = [
    'pending',
    'preparing',
    'shipped',
    'delivered',
    'rejected',
    'cancelled_by_admin',
    'cancelled_by_user',
    'refund'
];

// these statuses give the stock back to the product
exports.RELEASING = ['rejected','cancelled_by_admin','cancelled_by_user','refund'];
