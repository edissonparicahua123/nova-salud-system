const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Sale = sequelize.define('Sale', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    saleNumber: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    customerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'customers',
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
    subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
    },
    discount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0
    },
    tax: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0
    },
    totalAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    paymentMethod: {
        type: DataTypes.ENUM('efectivo', 'tarjeta', 'yape', 'plin', 'transferencia'),
        defaultValue: 'efectivo'
    },
    paymentReference: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Reference number for card/digital payments'
    },
    amountPaid: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    change: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('completada', 'pendiente', 'anulada'),
        defaultValue: 'completada'
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    saleDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'sales',
    timestamps: true
});

// Generate unique sale number
Sale.generateSaleNumber = async function () {
    const today = new Date();
    const year = today.getFullYear().toString().slice(-2);
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const prefix = `V${year}${month}${day}`;

    const lastSale = await Sale.findOne({
        where: {
            saleNumber: {
                [require('sequelize').Op.like]: `${prefix}%`
            }
        },
        order: [['saleNumber', 'DESC']]
    });

    let nextNumber = 1;
    if (lastSale) {
        const lastNumber = parseInt(lastSale.saleNumber.slice(-4));
        nextNumber = lastNumber + 1;
    }

    return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
};

module.exports = Sale;
