// controllers/eventoController.js
// Controller para operações de eventos
import {
    createEvento,
    findEventoById,
    findEventosByCliente,
    getAllEventos,
    updateEvento,
    deleteEvento as deleteEventoModel,
    addItemEvento,
    getItensEvento,
    removeItemEvento
} from '../models/eventoModel.js';

/**
 * Criar novo evento
 * POST /api/eventos
 */
export const criarEvento = async (req, res) => {
    try {
        const { tipo_evento, localizacao, data_evento, convidados, orcamento_total } = req.body;
        const cliente_id = req.user.userId;

        // Validações
        if (!tipo_evento || !localizacao || !data_evento || !convidados) {
            return res.status(400).json({
                success: false,
                message: 'Tipo de evento, localização, data e número de convidados são obrigatórios.'
            });
        }

        const novoEvento = await createEvento({
            cliente_id,
            tipo_evento,
            localizacao,
            data_evento,
            convidados,
            orcamento_total
        });

        res.status(201).json({
            success: true,
            message: 'Evento criado com sucesso!',
            data: novoEvento
        });

    } catch (error) {
        console.error('Erro ao criar evento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Buscar evento por ID
 * GET /api/eventos/:id
 */
export const buscarEvento = async (req, res) => {
    try {
        const { id } = req.params;
        const evento = await findEventoById(id);

        if (!evento) {
            return res.status(404).json({
                success: false,
                message: 'Evento não encontrado.'
            });
        }

        // Verificar permissão (apenas o cliente dono ou admin)
        if (req.user.tipo_usuario !== 'administrador' && evento.cliente_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado.'
            });
        }

        // Buscar itens do evento
        const itens = await getItensEvento(id);
        evento.itens = itens;

        res.status(200).json({
            success: true,
            data: evento
        });

    } catch (error) {
        console.error('Erro ao buscar evento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Listar eventos do usuário
 * GET /api/eventos
 */
export const listarEventos = async (req, res) => {
    try {
        let eventos;

        if (req.user.tipo_usuario === 'administrador') {
            // Admin vê todos os eventos
            eventos = await getAllEventos();
        } else {
            // Cliente vê apenas seus eventos
            eventos = await findEventosByCliente(req.user.userId);
        }

        res.status(200).json({
            success: true,
            data: eventos
        });

    } catch (error) {
        console.error('Erro ao listar eventos:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Atualizar evento
 * PUT /api/eventos/:id
 */
export const atualizarEvento = async (req, res) => {
    try {
        const { id } = req.params;
        const { tipo_evento, localizacao, data_evento, convidados, orcamento_total, status_evento } = req.body;

        // Verificar se o evento existe e se o usuário tem permissão
        const eventoExistente = await findEventoById(id);
        
        if (!eventoExistente) {
            return res.status(404).json({
                success: false,
                message: 'Evento não encontrado.'
            });
        }

        if (req.user.tipo_usuario !== 'administrador' && eventoExistente.cliente_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado.'
            });
        }

        const eventoAtualizado = await updateEvento(id, {
            tipo_evento,
            localizacao,
            data_evento,
            convidados,
            orcamento_total,
            status_evento
        });

        res.status(200).json({
            success: true,
            message: 'Evento atualizado com sucesso!',
            data: eventoAtualizado
        });

    } catch (error) {
        console.error('Erro ao atualizar evento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Deletar evento
 * DELETE /api/eventos/:id
 */
export const deletarEvento = async (req, res) => {
    try {
        const { id } = req.params;

        // Verificar se o evento existe e se o usuário tem permissão
        const eventoExistente = await findEventoById(id);
        
        if (!eventoExistente) {
            return res.status(404).json({
                success: false,
                message: 'Evento não encontrado.'
            });
        }

        if (req.user.tipo_usuario !== 'administrador' && eventoExistente.cliente_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado.'
            });
        }

        await deleteEventoModel(id);

        res.status(200).json({
            success: true,
            message: 'Evento deletado com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao deletar evento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Adicionar item ao evento
 * POST /api/eventos/:id/itens
 */
export const adicionarItemEvento = async (req, res) => {
    try {
        const { id } = req.params;
        const { item_tipo, item_id, quantidade, preco_unitario } = req.body;

        // Verificar se o evento existe e se o usuário tem permissão
        const eventoExistente = await findEventoById(id);
        
        if (!eventoExistente) {
            return res.status(404).json({
                success: false,
                message: 'Evento não encontrado.'
            });
        }

        if (req.user.tipo_usuario !== 'administrador' && eventoExistente.cliente_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado.'
            });
        }

        // Validações
        if (!item_tipo || !item_id || !quantidade || !preco_unitario) {
            return res.status(400).json({
                success: false,
                message: 'Tipo de item, ID, quantidade e preço são obrigatórios.'
            });
        }

        const itemId = await addItemEvento({
            evento_id: id,
            item_tipo,
            item_id,
            quantidade,
            preco_unitario
        });

        res.status(201).json({
            success: true,
            message: 'Item adicionado ao evento com sucesso!',
            data: { id: itemId }
        });

    } catch (error) {
        console.error('Erro ao adicionar item ao evento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Remover item do evento
 * DELETE /api/eventos/itens/:itemId
 */
export const removerItemEvento = async (req, res) => {
    try {
        const { itemId } = req.params;

        await removeItemEvento(itemId);

        res.status(200).json({
            success: true,
            message: 'Item removido do evento com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao remover item do evento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};
