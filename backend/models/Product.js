const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    sku: {
        type: DataTypes.STRING(50),
        allowNull: true,
        unique: true
    },
    barcode: {
        type: DataTypes.STRING(50),
        allowNull: true,
        unique: true
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    cost: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    minStock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 5,
        validate: {
            min: 0
        }
    },
    maxStock: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    expiryDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    categoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'categories',
            key: 'id'
        }
    },
    supplierId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'suppliers',
            key: 'id'
        }
    },
    image: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    location: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Ubicación en estante'
    },
    unit: {
        type: DataTypes.STRING(20),
        allowNull: true,
        defaultValue: 'unidad',
        comment: 'Unidad de medida: unidad, caja, blister, etc.'
    },
    status: {
        type: DataTypes.ENUM('activo', 'inactivo'),
        defaultValue: 'activo'
    }
}, {
    tableName: 'products',
    timestamps: true
});

// Virtual field for low stock alert
Product.prototype.isLowStock = function () {
    return this.stock <= this.minStock;
};

// Virtual field for expired check
Product.prototype.isExpired = function () {
    if (!this.expiryDate) return false;
    return new Date(this.expiryDate) < new Date();
};

// Virtual field for near expiry check (30 days)
Product.prototype.isNearExpiry = function () {
    if (!this.expiryDate) return false;
    const today = new Date();
    const expiryDate = new Date(this.expiryDate);
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 30;
};

module.exports = Product;
