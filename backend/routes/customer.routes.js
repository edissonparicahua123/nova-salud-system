const express = require('express');
const { check } = require('express-validator');
const {
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer
} = require('../controllers/customerController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validationMiddleware');

const router = express.Router();

router.use(protect);

router
    .route('/')
    .get(getCustomers)
    .post(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            validate
        ],
        createCustomer
    );

router
    .route('/:id')
    .get(getCustomer)
    .put(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            validate
        ],
        updateCustomer
    )
    .delete(deleteCustomer);

module.exports = router;
