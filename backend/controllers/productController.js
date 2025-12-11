const { Product, Category, Supplier, StockMovement, sequelize } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all products with filtering and pagination
// @route   GET /api/products
// @access  Private
exports.getProducts = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            category,
            status,
            lowStock,
            expiring
        } = req.query;

        const offset = (page - 1) * limit;
        const whereClause = {};

        // Search by name, SKU or barcode
        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { sku: { [Op.like]: `%${search}%` } },
                { barcode: { [Op.like]: `%${search}%` } }
            ];
        }

        // Filter by category
        if (category) {
            whereClause.categoryId = category;
        }

        // Filter by status
        if (status) {
            whereClause.status = status;
        } else {
            whereClause.status = 'activo';
        }

        // Filter low stock
        if (lowStock === 'true') {
            whereClause.stock = { [Op.lte]: sequelize.col('minStock') };
        }

        // Filter expiring soon (next 30 days)
        if (expiring === 'true') {
            const today = new Date();
            const next30Days = new Date();
            next30Days.setDate(today.getDate() + 30);

            whereClause.expiryDate = {
                [Op.between]: [today, next30Days]
            };
        }

        const { count, rows } = await Product.findAndCountAll({
            where: whereClause,
            include: [
                { model: Category, as: 'category', attributes: ['id', 'name'] },
                { model: Supplier, as: 'supplier', attributes: ['id', 'name'] }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['name', 'ASC']]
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

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
exports.getProduct = async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [
                { model: Category, as: 'category' },
                { model: Supplier, as: 'supplier' }
            ]
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private
exports.createProduct = async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
        const product = await Product.create(req.body, { transaction: t });

        // Register initial stock movement if stock > 0
        if (product.stock > 0) {
            await StockMovement.create({
                productId: product.id,
                userId: req.user.id,
                type: 'entrada',
                quantity: product.stock,
                previousStock: 0,
                newStock: product.stock,
                reason: 'Inventario inicial'
            }, { transaction: t });
        }

        await t.commit();

        res.status(201).json({
            success: true,
            data: product,
            message: 'Producto creado exitosamente'
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
        let product = await Product.findByPk(req.params.id);

        if (!product) {
            await t.rollback();
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        // Check if stock is being manually updated
        if (req.body.stock !== undefined && req.body.stock !== product.stock) {
            const diff = req.body.stock - product.stock;
            const type = diff > 0 ? 'ajuste' : 'ajuste'; // Could be refined

            await StockMovement.create({
                productId: product.id,
                userId: req.user.id,
                type: type,
                quantity: Math.abs(diff),
                previousStock: product.stock,
                newStock: req.body.stock,
                reason: 'Ajuste manual de inventario'
            }, { transaction: t });
        }

        product = await product.update(req.body, { transaction: t });

        await t.commit();

        res.status(200).json({
            success: true,
            data: product,
            message: 'Producto actualizado exitosamente'
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// @desc    Delete product (soft delete)
// @route   DELETE /api/products/:id
// @access  Private
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        await product.update({ status: 'inactivo' });

        res.status(200).json({
            success: true,
            data: {},
            message: 'Producto eliminado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get low stock products
// @route   GET /api/products/alerts/low-stock
// @access  Private
exports.getLowStockAlerts = async (req, res, next) => {
    try {
        const products = await Product.findAll({
            where: {
                status: 'activo',
                stock: { [Op.lte]: sequelize.col('minStock') }
            },
            include: [{ model: Category, as: 'category', attributes: ['name'] }]
        });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        next(error);
    }
};
