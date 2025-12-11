const { sequelize, User } = require('./models');
require('dotenv').config();

const syncDatabase = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connected');

        // Sync all models
        // force: true will DROP TABLES and recreate them (use with caution)
        // alter: true will update tables to match models
        await sequelize.sync({ alter: true });
        console.log('✅ Database synced successfully');

        // Create Admin User if not exists
        const adminExists = await User.findOne({ where: { role: 'admin' } });

        if (!adminExists) {
            await User.create({
                username: 'admin',
                email: 'admin@novasalud.com',
                password: 'admin123', // Will be hashed by hook
                fullName: 'Administrador Sistema',
                role: 'admin',
                status: 'activo'
            });
            console.log('👤 Admin user created: admin / admin123');
        } else {
            console.log('👤 Admin user already exists');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error syncing database:', error);
        process.exit(1);
    }
};

syncDatabase();
