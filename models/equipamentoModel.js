// models/equipamentoModel.js
// Model para operações relacionadas a equipamentos
import { pool } from '../config/db.js';

/**
 * Criar novo equipamento
 */
export const createEquipamento = async (equipamentoData) => {
    const { nome, descricao, categoria, preco, estoque } = equipamentoData;
    
    try {
        const [result] = await pool.execute(
            `INSERT INTO equipamentos (nome, descricao, categoria, preco, estoque, disponivel) 
             VALUES (?, ?, ?, ?, ?, TRUE)`,
            [nome, descricao, categoria, preco, estoque || 0]
        );
        
        return {
            id: result.insertId,
            nome,
            descricao,
            categoria,
            preco,
            estoque: estoque || 0,
            disponivel: true
        };
    } catch (error) {
        throw error;
    }
};

/**
 * Buscar equipamento por ID
 */
export const findEquipamentoById = async (id) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM equipamentos WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    } catch (error) {
        throw error;
    }
};

/**
 * Listar todos os equipamentos
 */
export const getAllEquipamentos = async () => {
    try {
        const [rows] = await pool.execute(
            // 🎯 ALTERAÇÃO: Adicionar DISTINCT aqui.
            'SELECT DISTINCT id, nome, descricao, categoria, preco, estoque, disponivel FROM equipamentos ORDER BY categoria, nome'
        );
        return rows;
    } catch (error) {
        throw error;
    }
};

/**
 * Listar equipamentos disponíveis
 */
export const getEquipamentosDisponiveis = async () => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM equipamentos WHERE disponivel = TRUE AND estoque > 0 ORDER BY categoria, nome'
        );
        return rows;
    } catch (error) {
        throw error;
    }
};

/**
 * Buscar equipamentos por categoria
 */
export const findEquipamentosByCategoria = async (categoria) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM equipamentos WHERE categoria = ? ORDER BY nome',
            [categoria]
        );
        return rows;
    } catch (error) {
        throw error;
    }
};

/**
 * Atualizar equipamento
 */
export const updateEquipamento = async (id, equipamentoData) => {
    const { nome, descricao, categoria, preco, estoque, disponivel } = equipamentoData;
    
    try {
        await pool.execute(
            `UPDATE equipamentos 
             SET nome = ?, descricao = ?, categoria = ?, preco = ?, estoque = ?, disponivel = ?
             WHERE id = ?`,
            [nome, descricao, categoria, preco, estoque, disponivel, id]
        );
        
        return await findEquipamentoById(id);
    } catch (error) {
        throw error;
    }
};

/**
 * Deletar equipamento
 */
export const deleteEquipamento = async (id) => {
    try {
        await pool.execute('DELETE FROM equipamentos WHERE id = ?', [id]);
        return true;
    } catch (error) {
        throw error;
    }
};

/**
 * Atualizar estoque do equipamento
 */
export const updateEstoque = async (id, quantidade) => {
    try {
        await pool.execute(
            'UPDATE equipamentos SET estoque = estoque + ? WHERE id = ?',
            [quantidade, id]
        );
        
        return await findEquipamentoById(id);
    } catch (error) {
        throw error;
    }
};

/**
 * Buscar equipamentos (com filtros)
 */
export const searchEquipamentos = async (filters) => {
    let query = 'SELECT * FROM equipamentos WHERE 1=1';
    const params = [];
    
    if (filters.categoria) {
        query += ' AND categoria = ?';
        params.push(filters.categoria);
    }
    
    if (filters.disponivel !== undefined) {
        query += ' AND disponivel = ?';
        params.push(filters.disponivel);
    }
    
    if (filters.precoMin) {
        query += ' AND preco >= ?';
        params.push(filters.precoMin);
    }
    
    if (filters.precoMax) {
        query += ' AND preco <= ?';
        params.push(filters.precoMax);
    }
    
    if (filters.busca) {
        query += ' AND (nome LIKE ? OR descricao LIKE ?)';
        const searchTerm = `%${filters.busca}%`;
        params.push(searchTerm, searchTerm);
    }
    
    query += ' ORDER BY categoria, nome';
    
    try {
        const [rows] = await pool.execute(query, params);
        return rows;
    } catch (error) {
        throw error;
    }
};
