// config/db.js
// Configuração de conexão com o banco de dados MySQL
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Configuração do pool de conexões
const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Queiroz14052008/',
    database: process.env.DB_NAME || 'juan_eventos',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Criar pool de conexões
export const pool = mysql.createPool(dbConfig);

// Testar conexão
pool.getConnection()
    .then(connection => {
        console.log('✅ Conexão com o banco de dados estabelecida com sucesso!');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Erro ao conectar ao banco de dados:', err.message);
    });

export default pool;
