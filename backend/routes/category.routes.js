const express = require('express');
const { check } = require('express-validator');
const {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory
} = require('../controllers/categoryController');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validationMiddleware');

const router = express.Router();

// All routes are protected
router.use(protect);

router
    .route('/')
    .get(getCategories)
    .post(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            validate
        ],
        createCategory
    );

router
    .route('/:id')
    .get(getCategory)
    .put(
        [
            check('name', 'El nombre es requerido').not().isEmpty(),
            validate
        ],
        updateCategory
    )
    .delete(deleteCategory);

module.exports = router;
