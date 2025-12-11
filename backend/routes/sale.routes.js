const express = require('express');
const { check } = require('express-validator');
const {
    createSale,
    getSales,
    getSale
} = require('../controllers/saleController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validationMiddleware');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(getSales)
    .post(
        [
            check('products', 'Debe incluir al menos un producto').isArray({ min: 1 }),
            check('totalAmount', 'El monto total es requerido').isNumeric(),
            validate
        ],
        createSale
    );

router.route('/:id').get(getSale);

module.exports = router;
