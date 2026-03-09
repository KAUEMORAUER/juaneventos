// models/eventoModel.js
// Model para operações relacionadas a eventos
import { pool } from '../config/db.js';

/**
 * Criar novo evento
 */
export const createEvento = async (eventoData) => {
    const { cliente_id, tipo_evento, localizacao, data_evento, convidados, orcamento_total } = eventoData;
    
    try {
        const [result] = await pool.execute(
            `INSERT INTO eventos (cliente_id, tipo_evento, localizacao, data_evento, convidados, orcamento_total, status_evento) 
             VALUES (?, ?, ?, ?, ?, ?, 'rascunho')`,
            [cliente_id, tipo_evento, localizacao, data_evento, convidados, orcamento_total || 0]
        );
        
        return {
            id: result.insertId,
            cliente_id,
            tipo_evento,
            localizacao,
            data_evento,
            convidados,
            orcamento_total: orcamento_total || 0,
            status_evento: 'rascunho'
        };
    } catch (error) {
        throw error;
    }
};

/**
 * Buscar evento por ID
 */
export const findEventoById = async (id) => {
    try {
        const [rows] = await pool.execute(
            `SELECT e.*, u.nome as cliente_nome, u.email as cliente_email 
             FROM eventos e 
             JOIN usuarios u ON e.cliente_id = u.id 
             WHERE e.id = ?`,
            [id]
        );
        return rows[0] || null;
    } catch (error) {
        throw error;
    }
};

/**
 * Listar eventos de um cliente
 */
export const findEventosByCliente = async (cliente_id) => {
    try {
        const [rows] = await pool.execute(
            `SELECT * FROM eventos WHERE cliente_id = ? ORDER BY data_evento DESC`,
            [cliente_id]
        );
        return rows;
    } catch (error) {
        throw error;
    }
};

/**
 * Listar todos os eventos (admin)
 */
export const getAllEventos = async () => {
    try {
        const [rows] = await pool.execute(
            `SELECT e.*, u.nome as cliente_nome, u.email as cliente_email 
             FROM eventos e 
             JOIN usuarios u ON e.cliente_id = u.id 
             ORDER BY e.data_evento DESC`
        );
        return rows;
    } catch (error) {
        throw error;
    }
};

/**
 * Atualizar evento
 */
export const updateEvento = async (id, eventoData) => {
    const { tipo_evento, localizacao, data_evento, convidados, orcamento_total, status_evento } = eventoData;
    
    try {
        await pool.execute(
            `UPDATE eventos 
             SET tipo_evento = ?, localizacao = ?, data_evento = ?, convidados = ?, orcamento_total = ?, status_evento = ?
             WHERE id = ?`,
            [tipo_evento, localizacao, data_evento, convidados, orcamento_total, status_evento, id]
        );
        
        return await findEventoById(id);
    } catch (error) {
        throw error;
    }
};

/**
 * Deletar evento
 */
export const deleteEvento = async (id) => {
    try {
        // Primeiro deletar os itens do evento
        await pool.execute('DELETE FROM evento_itens WHERE evento_id = ?', [id]);
        
        // Depois deletar o evento
        await pool.execute('DELETE FROM eventos WHERE id = ?', [id]);
        
        return true;
    } catch (error) {
        throw error;
    }
};

/**
 * Adicionar item ao evento
 */
export const addItemEvento = async (itemData) => {
    const { evento_id, item_tipo, item_id, quantidade, preco_unitario } = itemData;
    
    try {
        const [result] = await pool.execute(
            `INSERT INTO evento_itens (evento_id, item_tipo, item_id, quantidade, preco_unitario) 
             VALUES (?, ?, ?, ?, ?)`,
            [evento_id, item_tipo, item_id, quantidade, preco_unitario]
        );
        
        // Atualizar orçamento total do evento
        await updateOrcamentoEvento(evento_id);
        
        return result.insertId;
    } catch (error) {
        throw error;
    }
};

/**
 * Listar itens de um evento
 */
export const getItensEvento = async (evento_id) => {
    try {
        const [rows] = await pool.execute(
            `SELECT * FROM evento_itens WHERE evento_id = ?`,
            [evento_id]
        );
        return rows;
    } catch (error) {
        throw error;
    }
};

/**
 * Remover item do evento
 */
export const removeItemEvento = async (item_id) => {
    try {
        // Buscar evento_id antes de deletar
        const [rows] = await pool.execute(
            'SELECT evento_id FROM evento_itens WHERE id = ?',
            [item_id]
        );
        
        if (rows.length === 0) {
            throw new Error('Item não encontrado');
        }
        
        const evento_id = rows[0].evento_id;
        
        // Deletar item
        await pool.execute('DELETE FROM evento_itens WHERE id = ?', [item_id]);
        
        // Atualizar orçamento total do evento
        await updateOrcamentoEvento(evento_id);
        
        return true;
    } catch (error) {
        throw error;
    }
};

/**
 * Atualizar orçamento total do evento
 */
const updateOrcamentoEvento = async (evento_id) => {
    try {
        const [rows] = await pool.execute(
            `SELECT SUM(quantidade * preco_unitario) as total FROM evento_itens WHERE evento_id = ?`,
            [evento_id]
        );
        
        const total = rows[0].total || 0;
        
        await pool.execute(
            'UPDATE eventos SET orcamento_total = ? WHERE id = ?',
            [total, evento_id]
        );
    } catch (error) {
        throw error;
    }
};
