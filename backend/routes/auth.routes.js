const express = require('express');
const { check } = require('express-validator');
const { register, login, getMe, getUsers } = require('../controllers/authController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validationMiddleware');

const router = express.Router();

router.post(
    '/register',
    [
        protect,
        authorize('admin'),
        check('username', 'El nombre de usuario es requerido').not().isEmpty(),
        check('email', 'Por favor incluye un email válido').isEmail(),
        check('password', 'La contraseña debe tener 6 o más caracteres').isLength({ min: 6 }),
        validate
    ],
    register
);

router.post(
    '/login',
    [
        check('login', 'El usuario o email es requerido').not().isEmpty(),
        check('password', 'La contraseña es requerida').exists(),
        validate
    ],
    login
);

router.get('/me', protect, getMe);

router.get('/users', [protect, authorize('admin')], getUsers);

module.exports = router;
