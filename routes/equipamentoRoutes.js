// routes/equipamentoRoutes.js
// Rotas de equipamentos
import express from 'express';
import {
    criarEquipamento,
    buscarEquipamento,
    listarEquipamentos,
    listarEquipamentosDisponiveis,
    buscarPorCategoria,
    atualizarEquipamento,
    deletarEquipamento
} from '../controllers/equipamentoController.js';
import { authMiddleware, checkUserType } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @route GET /api/equipamentos/disponiveis
 * @description Listar equipamentos disponíveis
 * @access Public
 */
router.get('/disponiveis', listarEquipamentosDisponiveis);

/**
 * @route GET /api/equipamentos/categoria/:categoria
 * @description Buscar equipamentos por categoria
 * @access Public
 */
router.get('/categoria/:categoria', buscarPorCategoria);

/**
 * @route GET /api/equipamentos
 * @description Listar todos os equipamentos (com filtros opcionais)
 * @access Public
 */
router.get('/', listarEquipamentos);

/**
 * @route GET /api/equipamentos/:id
 * @description Buscar equipamento por ID
 * @access Public
 */
router.get('/:id', buscarEquipamento);

/**
 * @route POST /api/equipamentos
 * @description Criar novo equipamento (apenas admin/fornecedor)
 * @access Private (Admin/Fornecedor)
 */
router.post('/', authMiddleware, checkUserType(['administrador', 'fornecedor']), criarEquipamento);

/**
 * @route PUT /api/equipamentos/:id
 * @description Atualizar equipamento (apenas admin/fornecedor)
 * @access Private (Admin/Fornecedor)
 */
router.put('/:id', authMiddleware, checkUserType(['administrador', 'fornecedor']), atualizarEquipamento);

/**
 * @route DELETE /api/equipamentos/:id
 * @description Deletar equipamento (apenas admin)
 * @access Private (Admin)
 */
router.delete('/:id', authMiddleware, checkUserType(['administrador']), deletarEquipamento);

export default router;
