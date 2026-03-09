// models/usuarioModel.js
// Model para operações relacionadas a usuários
import { pool } from '../config/db.js';
import bcrypt from 'bcryptjs';

/**
 * Buscar usuário por email
 */
export const findUserByEmail = async (email) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM usuarios WHERE email = ?',
            [email]
        );
        return rows[0] || null;
    } catch (error) {
        throw error;
    }
};

/**
 * Buscar usuário por ID
 */
export const findUserById = async (id) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, nome, email, telefone, tipo_usuario, data_cadastro FROM usuarios WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    } catch (error) {
        throw error;
    }
};

/**
 * Criar novo usuário
 */
export const createUser = async (userData) => {
    const { nome, email, telefone, senha, tipo_usuario } = userData;
    
    try {
        // Hash da senha
        const hashedPassword = await bcrypt.hash(senha, 10);
        
        const [result] = await pool.execute(
            'INSERT INTO usuarios (nome, email, telefone, senha, tipo_usuario) VALUES (?, ?, ?, ?, ?)',
            [nome, email, telefone || null, hashedPassword, tipo_usuario || 'cliente']
        );
        
        return {
            id: result.insertId,
            nome,
            email,
            telefone,
            tipo_usuario: tipo_usuario || 'cliente'
        };
    } catch (error) {
        throw error;
    }
};

/**
 * Atualizar perfil do usuário
 */
export const updateUser = async (id, userData) => {
    const { nome, telefone } = userData;
    
    try {
        await pool.execute(
            'UPDATE usuarios SET nome = ?, telefone = ? WHERE id = ?',
            [nome, telefone, id]
        );
        
        return await findUserById(id);
    } catch (error) {
        throw error;
    }
};

/**
 * Atualizar senha do usuário
 */
export const updatePassword = async (id, novaSenha) => {
    try {
        const hashedPassword = await bcrypt.hash(novaSenha, 10);
        
        await pool.execute(
            'UPDATE usuarios SET senha = ? WHERE id = ?',
            [hashedPassword, id]
        );
        
        return true;
    } catch (error) {
        throw error;
    }
};

/**
 * Deletar usuário
 */
export const deleteUser = async (id) => {
    try {
        await pool.execute('DELETE FROM usuarios WHERE id = ?', [id]);
        return true;
    } catch (error) {
        throw error;
    }
};

/**
 * Verificar senha
 */
export const verifyPassword = async (senhaFornecida, senhaHash) => {
    return await bcrypt.compare(senhaFornecida, senhaHash);
};

/**
 * Listar todos os usuários (apenas para admin)
 */
export const getAllUsers = async () => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, nome, email, telefone, tipo_usuario, data_cadastro FROM usuarios ORDER BY data_cadastro DESC'
        );
        return rows;
    } catch (error) {
        throw error;
    }
};
