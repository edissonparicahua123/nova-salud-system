const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Register a new user (Admin only)
// @route   POST /api/auth/register
// @access  Private/Admin
exports.register = async (req, res, next) => {
    try {
        const { username, email, password, fullName, role } = req.body;

        // Check if user exists
        const userExists = await User.findOne({
            where: {
                [require('sequelize').Op.or]: [{ email }, { username }]
            }
        });

        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'El usuario o email ya existe'
            });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password,
            fullName,
            role: role || 'vendedor'
        });

        res.status(201).json({
            success: true,
            data: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                fullName: user.fullName
            },
            message: 'Usuario registrado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { login, password } = req.body;

        // Validate email/username & password
        if (!login || !password) {
            return res.status(400).json({
                success: false,
                message: 'Por favor ingrese usuario/email y contraseña'
            });
        }

        // Check for user
        const user = await User.findByCredentials(login, password);

        // Create token
        const token = generateToken(user.id);

        res.status(200).json({
            success: true,
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                fullName: user.fullName
            }
        });
    } catch (error) {
        // If error is from findByCredentials (invalid credentials)
        if (error.message === 'Credenciales inválidas') {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }
        next(error);
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all users (Admin only)
// @route   GET /api/auth/users
// @access  Private/Admin
exports.getUsers = async (req, res, next) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        });

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
};
