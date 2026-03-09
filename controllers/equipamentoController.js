// controllers/equipamentoController.js
// Controller para operações de equipamentos
import {
    createEquipamento,
    findEquipamentoById,
    getAllEquipamentos,
    getEquipamentosDisponiveis,
    findEquipamentosByCategoria,
    updateEquipamento,
    deleteEquipamento as deleteEquipamentoModel,
    searchEquipamentos
} from '../models/equipamentoModel.js';

/**
 * Criar novo equipamento (apenas admin/fornecedor)
 * POST /api/equipamentos
 */
export const criarEquipamento = async (req, res) => {
    try {
        // Verificar permissão
        if (!['administrador', 'fornecedor'].includes(req.user.tipo_usuario)) {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado. Apenas administradores e fornecedores podem criar equipamentos.'
            });
        }

        const { nome, descricao, categoria, preco, estoque } = req.body;

        // Validações
        if (!nome || !categoria || !preco) {
            return res.status(400).json({
                success: false,
                message: 'Nome, categoria e preço são obrigatórios.'
            });
        }

        const novoEquipamento = await createEquipamento({
            nome,
            descricao,
            categoria,
            preco,
            estoque
        });

        res.status(201).json({
            success: true,
            message: 'Equipamento criado com sucesso!',
            data: novoEquipamento
        });

    } catch (error) {
        console.error('Erro ao criar equipamento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Buscar equipamento por ID
 * GET /api/equipamentos/:id
 */
export const buscarEquipamento = async (req, res) => {
    try {
        const { id } = req.params;
        const equipamento = await findEquipamentoById(id);

        if (!equipamento) {
            return res.status(404).json({
                success: false,
                message: 'Equipamento não encontrado.'
            });
        }

        res.status(200).json({
            success: true,
            data: equipamento
        });

    } catch (error) {
        console.error('Erro ao buscar equipamento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Listar equipamentos
 * GET /api/equipamentos
 */
export const listarEquipamentos = async (req, res) => {
    try {
        const { categoria, disponivel, precoMin, precoMax, busca } = req.query;

        let equipamentos;

        // Se houver filtros, usar busca
        if (categoria || disponivel !== undefined || precoMin || precoMax || busca) {
            equipamentos = await searchEquipamentos({
                categoria,
                disponivel: disponivel === 'true',
                precoMin: precoMin ? parseFloat(precoMin) : undefined,
                precoMax: precoMax ? parseFloat(precoMax) : undefined,
                busca
            });
        } else {
            // Senão, listar todos
            equipamentos = await getAllEquipamentos();
        }

        res.status(200).json({
            success: true,
            data: equipamentos
        });

    } catch (error) {
        console.error('Erro ao listar equipamentos:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Listar equipamentos disponíveis
 * GET /api/equipamentos/disponiveis
 */
export const listarEquipamentosDisponiveis = async (req, res) => {
    try {
        const equipamentos = await getEquipamentosDisponiveis();

        res.status(200).json({
            success: true,
            data: equipamentos
        });

    } catch (error) {
        console.error('Erro ao listar equipamentos disponíveis:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Buscar equipamentos por categoria
 * GET /api/equipamentos/categoria/:categoria
 */
export const buscarPorCategoria = async (req, res) => {
    try {
        const { categoria } = req.params;
        const equipamentos = await findEquipamentosByCategoria(categoria);

        res.status(200).json({
            success: true,
            data: equipamentos
        });

    } catch (error) {
        console.error('Erro ao buscar equipamentos por categoria:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Atualizar equipamento (apenas admin/fornecedor)
 * PUT /api/equipamentos/:id
 */
export const atualizarEquipamento = async (req, res) => {
    try {
        // Verificar permissão
        if (!['administrador', 'fornecedor'].includes(req.user.tipo_usuario)) {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado.'
            });
        }

        const { id } = req.params;
        const { nome, descricao, categoria, preco, estoque, disponivel } = req.body;

        // Verificar se o equipamento existe
        const equipamentoExistente = await findEquipamentoById(id);
        
        if (!equipamentoExistente) {
            return res.status(404).json({
                success: false,
                message: 'Equipamento não encontrado.'
            });
        }

        const equipamentoAtualizado = await updateEquipamento(id, {
            nome,
            descricao,
            categoria,
            preco,
            estoque,
            disponivel
        });

        res.status(200).json({
            success: true,
            message: 'Equipamento atualizado com sucesso!',
            data: equipamentoAtualizado
        });

    } catch (error) {
        console.error('Erro ao atualizar equipamento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Deletar equipamento (apenas admin)
 * DELETE /api/equipamentos/:id
 */
export const deletarEquipamento = async (req, res) => {
    try {
        // Verificar permissão
        if (req.user.tipo_usuario !== 'administrador') {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado. Apenas administradores podem deletar equipamentos.'
            });
        }

        const { id } = req.params;

        // Verificar se o equipamento existe
        const equipamentoExistente = await findEquipamentoById(id);
        
        if (!equipamentoExistente) {
            return res.status(404).json({
                success: false,
                message: 'Equipamento não encontrado.'
            });
        }

        await deleteEquipamentoModel(id);

        res.status(200).json({
            success: true,
            message: 'Equipamento deletado com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao deletar equipamento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};
