const { Sale, SaleDetail, Product, Customer, User, StockMovement, sequelize } = require('../models');
const { Op } = require('sequelize');

// @desc    Create new sale (POS)
// @route   POST /api/sales
// @access  Private
exports.createSale = async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
        const {
            customerId,
            products, // Array of { id, quantity, price, discount }
            paymentMethod,
            amountPaid,
            notes
        } = req.body;

        // 1. Calculate totals and validate stock
        let subtotal = 0;
        let totalDiscount = 0;
        let totalAmount = 0;
        const saleDetailsData = [];

        for (const item of products) {
            const product = await Product.findByPk(item.id, { transaction: t });

            if (!product) {
                throw new Error(`Producto con ID ${item.id} no encontrado`);
            }

            if (product.stock < item.quantity) {
                throw new Error(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}`);
            }

            const itemSubtotal = (item.price * item.quantity) - (item.discount || 0);
            subtotal += item.price * item.quantity;
            totalDiscount += item.discount || 0;

            saleDetailsData.push({
                productId: product.id,
                productName: product.name,
                quantity: item.quantity,
                unitPrice: item.price,
                discount: item.discount || 0,
                subtotal: itemSubtotal
            });
        }

        totalAmount = subtotal - totalDiscount;
        const tax = totalAmount * 0.18; // IGV 18% included in price usually, but let's calculate it for record
        // Note: Logic depends on if price includes tax. Assuming price includes tax for simplicity in retail.

        // 2. Generate Sale Number
        const saleNumber = await Sale.generateSaleNumber();

        // 3. Create Sale Header
        const sale = await Sale.create({
            saleNumber,
            customerId,
            userId: req.user.id,
            subtotal,
            discount: totalDiscount,
            tax,
            totalAmount,
            paymentMethod,
            amountPaid,
            change: amountPaid ? amountPaid - totalAmount : 0,
            status: 'completada',
            notes
        }, { transaction: t });

        // 4. Create Sale Details and Update Stock
        for (const detail of saleDetailsData) {
            // Create detail
            await SaleDetail.create({
                saleId: sale.id,
                ...detail
            }, { transaction: t });

            // Get current product to update stock
            const product = await Product.findByPk(detail.productId, { transaction: t });
            const previousStock = product.stock;
            const newStock = previousStock - detail.quantity;

            // Update product stock
            await product.update({ stock: newStock }, { transaction: t });

            // Create stock movement
            await StockMovement.create({
                productId: product.id,
                userId: req.user.id,
                type: 'salida',
                quantity: detail.quantity,
                previousStock,
                newStock,
                reason: `Venta ${saleNumber}`,
                referenceId: sale.id,
                referenceType: 'sale'
            }, { transaction: t });
        }

        await t.commit();

        res.status(201).json({
            success: true,
            data: sale,
            message: 'Venta registrada exitosamente'
        });

    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
exports.getSales = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, startDate, endDate, search } = req.query;
        const offset = (page - 1) * limit;
        const whereClause = {};

        // Date filter
        if (startDate && endDate) {
            whereClause.createdAt = {
                [Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }

        // Search by sale number
        if (search) {
            whereClause.saleNumber = { [Op.like]: `%${search}%` };
        }

        const { count, rows } = await Sale.findAndCountAll({
            where: whereClause,
            include: [
                { model: Customer, as: 'customer', attributes: ['name'] },
                { model: User, as: 'user', attributes: ['username'] }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            count,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page),
            data: rows
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single sale details
// @route   GET /api/sales/:id
// @access  Private
exports.getSale = async (req, res, next) => {
    try {
        const sale = await Sale.findByPk(req.params.id, {
            include: [
                { model: Customer, as: 'customer' },
                { model: User, as: 'user', attributes: ['username', 'fullName'] },
                { model: SaleDetail, as: 'details' }
            ]
        });

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Venta no encontrada'
            });
        }

        res.status(200).json({
            success: true,
            data: sale
        });
    } catch (error) {
        next(error);
    }
};
