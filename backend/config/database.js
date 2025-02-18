import { Sequelize } from "sequelize";

// process.loadEnvFile();

const sequelize = new Sequelize(process.env.DATABASE, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    dialectModule: import('mysql2'),
    logging: false,
});

sequelize.authenticate().then(() => {
    console.log('✅ Connection has been established successfully.');
}).catch((error) => {
    console.error('❌ Unable to connect to the database:', error);
});

export default sequelize;