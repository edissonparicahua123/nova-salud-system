const { Sale, Product, Customer, SaleDetail, Category, sequelize } = require('../models');
const { Op } = require('sequelize');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
    try {
        // Robust Date Calculation for Local Time
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

        console.log('DEBUG DATES:', { now, startOfDay, startOfMonth });

        // 1. Sales Today
        const salesToday = await Sale.sum('totalAmount', {
            where: {
                createdAt: { [Op.gte]: startOfDay },
                status: 'completada'
            }
        }) || 0;

        // 2. Sales This Month
        const salesMonth = await Sale.sum('totalAmount', {
            where: {
                createdAt: { [Op.gte]: startOfMonth },
                status: 'completada'
            }
        }) || 0;

        // 3. Total Products
        const totalProducts = await Product.count({
            where: { status: 'activo' }
        });

        // 4. Low Stock Count
        const lowStockCount = await Product.count({
            where: {
                status: 'activo',
                stock: { [Op.lte]: sequelize.col('minStock') }
            }
        });

        // 5. Recent Sales (Last 5)
        const recentSales = await Sale.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            include: [{ model: Customer, as: 'customer', attributes: ['name'] }]
        });

        // 6. Top Selling Products (This Month)
        const topProducts = await SaleDetail.findAll({
            attributes: [
                'productId',
                'productName',
                [sequelize.fn('SUM', sequelize.col('quantity')), 'totalSold']
            ],
            include: [{
                model: Sale,
                as: 'sale',
                attributes: [],
                where: {
                    createdAt: { [Op.gte]: startOfMonth },
                    status: 'completada'
                }
            }],
            group: ['productId', 'productName'],
            order: [[sequelize.literal('totalSold'), 'DESC']],
            limit: 5
        });

        // 7. Sales by Category (This Month) - JS Aggregation
        const categoryDetails = await SaleDetail.findAll({
            attributes: ['subtotal'],
            include: [{
                model: Product,
                as: 'product',
                attributes: ['id'],
                include: [{
                    model: Category,
                    as: 'category',
                    attributes: ['name']
                }]
            }, {
                model: Sale,
                as: 'sale',
                attributes: [],
                where: {
                    createdAt: { [Op.gte]: startOfMonth },
                    status: 'completada'
                }
            }]
        });

        const categoryMap = {};
        categoryDetails.forEach(detail => {
            const categoryName = detail.product?.category?.name || 'Sin Categoría';
            const amount = parseFloat(detail.subtotal || 0);
            if (!categoryMap[categoryName]) {
                categoryMap[categoryName] = 0;
            }
            categoryMap[categoryName] += amount;
        });

        const salesByCategory = Object.entries(categoryMap)
            .map(([name, total]) => ({ categoryName: name, totalSales: total }))
            .sort((a, b) => b.totalSales - a.totalSales);

        console.log('--- DASHBOARD DEBUG ---');
        console.log('Date Range Today:', startOfDay);
        console.log('Date Range Month:', startOfMonth);
        console.log('Sales Today:', salesToday);
        console.log('Sales Month:', salesMonth);
        console.log('Total Products:', totalProducts);
        console.log('Recent Sales Count:', recentSales.length);
        console.log('-----------------------');

        res.status(200).json({
            success: true,
            data: {
                salesToday,
                salesMonth,
                totalProducts,
                lowStockCount,
                recentSales,
                topProducts,
                salesByCategory
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get sales chart data
// @route   GET /api/dashboard/chart
// @access  Private
exports.getSalesChart = async (req, res, next) => {
    try {
        const { range = '7days' } = req.query;
        const endDate = new Date();
        const startDate = new Date();

        if (range === '7days') {
            startDate.setDate(endDate.getDate() - 7);
        } else if (range === '30days') {
            startDate.setDate(endDate.getDate() - 30);
        }

        const sales = await Sale.findAll({
            attributes: [
                [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
                [sequelize.fn('SUM', sequelize.col('totalAmount')), 'total']
            ],
            where: {
                createdAt: { [Op.between]: [startDate, endDate] },
                status: 'completada'
            },
            group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
            order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']]
        });

        res.status(200).json({
            success: true,
            data: sales
        });
    } catch (error) {
        next(error);
    }
};
