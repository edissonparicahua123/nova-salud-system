const { sequelize } = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Supplier = require('./Supplier');
const Product = require('./Product');
const Customer = require('./Customer');
const Sale = require('./Sale');
const SaleDetail = require('./SaleDetail');
const StockMovement = require('./StockMovement');

// ==================== ASSOCIATIONS ====================

// Category <-> Product (One to Many)
Category.hasMany(Product, {
    foreignKey: 'categoryId',
    as: 'products'
});
Product.belongsTo(Category, {
    foreignKey: 'categoryId',
    as: 'category'
});

// Supplier <-> Product (One to Many)
Supplier.hasMany(Product, {
    foreignKey: 'supplierId',
    as: 'products'
});
Product.belongsTo(Supplier, {
    foreignKey: 'supplierId',
    as: 'supplier'
});

// Customer <-> Sale (One to Many)
Customer.hasMany(Sale, {
    foreignKey: 'customerId',
    as: 'sales'
});
Sale.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer'
});

// User <-> Sale (One to Many)
User.hasMany(Sale, {
    foreignKey: 'userId',
    as: 'sales'
});
Sale.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// Sale <-> SaleDetail (One to Many)
Sale.hasMany(SaleDetail, {
    foreignKey: 'saleId',
    as: 'details',
    onDelete: 'CASCADE'
});
SaleDetail.belongsTo(Sale, {
    foreignKey: 'saleId',
    as: 'sale'
});

// Product <-> SaleDetail (One to Many)
Product.hasMany(SaleDetail, {
    foreignKey: 'productId',
    as: 'saleDetails'
});
SaleDetail.belongsTo(Product, {
    foreignKey: 'productId',
    as: 'product'
});

// Product <-> StockMovement (One to Many)
Product.hasMany(StockMovement, {
    foreignKey: 'productId',
    as: 'stockMovements'
});
StockMovement.belongsTo(Product, {
    foreignKey: 'productId',
    as: 'product'
});

// User <-> StockMovement (One to Many)
User.hasMany(StockMovement, {
    foreignKey: 'userId',
    as: 'stockMovements'
});
StockMovement.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// ==================== EXPORT ====================

module.exports = {
    sequelize,
    User,
    Category,
    Supplier,
    Product,
    Customer,
    Sale,
    SaleDetail,
    StockMovement
};
