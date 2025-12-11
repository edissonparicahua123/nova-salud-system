const { Supplier } = require('../models');

// @desc    Get all suppliers
// @route   GET /api/suppliers
// @access  Private
exports.getSuppliers = async (req, res, next) => {
    try {
        const suppliers = await Supplier.findAll({
            where: { status: 'activo' },
            order: [['name', 'ASC']]
        });

        res.status(200).json({
            success: true,
            data: suppliers
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single supplier
// @route   GET /api/suppliers/:id
// @access  Private
exports.getSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findByPk(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Proveedor no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            data: supplier
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new supplier
// @route   POST /api/suppliers
// @access  Private
exports.createSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.create(req.body);

        res.status(201).json({
            success: true,
            data: supplier,
            message: 'Proveedor creado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update supplier
// @route   PUT /api/suppliers/:id
// @access  Private
exports.updateSupplier = async (req, res, next) => {
    try {
        let supplier = await Supplier.findByPk(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Proveedor no encontrado'
            });
        }

        supplier = await supplier.update(req.body);

        res.status(200).json({
            success: true,
            data: supplier,
            message: 'Proveedor actualizado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete supplier (soft delete)
// @route   DELETE /api/suppliers/:id
// @access  Private
exports.deleteSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findByPk(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Proveedor no encontrado'
            });
        }

        await supplier.update({ status: 'inactivo' });

        res.status(200).json({
            success: true,
            data: {},
            message: 'Proveedor eliminado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};
