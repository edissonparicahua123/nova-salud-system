const express = require('express');
const { check } = require('express-validator');
const {
    getSuppliers,
    getSupplier,
    createSupplier,
    updateSupplier,
    deleteSupplier
} = require('../controllers/supplierController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validationMiddleware');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(getSuppliers)
    .post(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            validate
        ],
        createSupplier
    );

router
    .route('/:id')
    .get(getSupplier)
    .put(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            validate
        ],
        updateSupplier
    )
    .delete(deleteSupplier);

module.exports = router;
