import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let sequelize;

if (process.env.DATABASE_URL) {
  console.log('Connecting to PostgreSQL database via connection string...');
  // Check if using Cloud SQL Unix socket (App Engine)
  const isCloudSql = process.env.DATABASE_URL.includes('/cloudsql/');
  const dialectOptions = {
    ssl: process.env.DB_SSL === 'true' ? {
      require: true,
      rejectUnauthorized: false
    } : false
  };
  
  // For Cloud SQL Unix socket, add the socket path
  if (isCloudSql) {
    dialectOptions.host = process.env.DATABASE_URL.match(/\/cloudsql\/([^\/]+)/)[1];
  }
  
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    protocol: 'postgres',
    dialectOptions,
    logging: false
  });
} else if (process.env.DB_NAME && process.env.DB_USER) {
  console.log(`Connecting to PostgreSQL database: ${process.env.DB_NAME}...`);
  sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD || '', {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: process.env.DB_SSL === 'true' ? {
        require: true,
        rejectUnauthorized: false
      } : false
    },
    logging: false
  });
} else {
  console.log('No PostgreSQL configuration found. Falling back to local SQLite database in dev...');
  const dbPath = '/tmp/taskflow.sqlite';
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: false
  });
}

export default sequelize;
