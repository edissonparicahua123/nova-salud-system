const { Customer, Sale } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
exports.getCustomers = async (req, res, next) => {
    try {
        const { search } = req.query;
        const whereClause = {};

        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { dni: { [Op.like]: `%${search}%` } }
            ];
        }

        const customers = await Customer.findAll({
            where: whereClause,
            order: [['name', 'ASC']]
        });

        res.status(200).json({
            success: true,
            data: customers
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
exports.getCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findByPk(req.params.id, {
            include: [{
                model: Sale,
                as: 'sales',
                limit: 5,
                order: [['createdAt', 'DESC']]
            }]
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Cliente no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            data: customer
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private
exports.createCustomer = async (req, res, next) => {
    try {
        const { dni } = req.body;

        // Check if DNI exists
        if (dni) {
            const exists = await Customer.findOne({ where: { dni } });
            if (exists) {
                return res.status(400).json({
                    success: false,
                    message: 'Ya existe un cliente con este DNI'
                });
            }
        }

        const customer = await Customer.create(req.body);

        res.status(201).json({
            success: true,
            data: customer,
            message: 'Cliente registrado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
exports.updateCustomer = async (req, res, next) => {
    try {
        let customer = await Customer.findByPk(req.params.id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Cliente no encontrado'
            });
        }

        customer = await customer.update(req.body);

        res.status(200).json({
            success: true,
            data: customer,
            message: 'Cliente actualizado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
exports.deleteCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findByPk(req.params.id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Cliente no encontrado'
            });
        }

        await customer.destroy();

        res.status(200).json({
            success: true,
            data: {},
            message: 'Cliente eliminado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};
