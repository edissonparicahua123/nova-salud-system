const express = require('express');
const { check } = require('express-validator');
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getLowStockAlerts
} = require('../controllers/productController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validationMiddleware');

const router = express.Router();

router.use(protect);

router.get('/alerts/low-stock', getLowStockAlerts);

router
    .route('/')
    .get(getProducts)
    .post(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            check('price', 'El precio es requerido y debe ser numérico').isNumeric(),
            check('stock', 'El stock es requerido y debe ser numérico').isNumeric(),
            validate
        ],
        createProduct
    );

router
    .route('/:id')
    .get(getProduct)
    .put(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            validate
        ],
        updateProduct
    )
    .delete(deleteProduct);

module.exports = router;
