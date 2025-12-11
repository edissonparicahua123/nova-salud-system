const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const StockMovement = sequelize.define('StockMovement', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'products',
            key: 'id'
        }
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    type: {
        type: DataTypes.ENUM('entrada', 'salida', 'ajuste', 'venta', 'devolucion'),
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    previousStock: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    newStock: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    reason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    referenceId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Reference to sale ID or other related entity'
    },
    referenceType: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Type of reference: sale, purchase, adjustment'
    }
}, {
    tableName: 'stock_movements',
    timestamps: true,
    updatedAt: false
});

module.exports = StockMovement;
