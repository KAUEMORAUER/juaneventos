// routes/eventoRoutes.js
// Rotas de eventos
import express from 'express';
import {
    criarEvento,
    buscarEvento,
    listarEventos,
    atualizarEvento,
    deletarEvento,
    adicionarItemEvento,
    removerItemEvento
} from '../controllers/eventoController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @route POST /api/eventos
 * @description Criar novo evento
 * @access Private
 */
router.post('/', authMiddleware, criarEvento);

/**
 * @route GET /api/eventos
 * @description Listar eventos do usuário (ou todos se admin)
 * @access Private
 */
router.get('/', authMiddleware, listarEventos);

/**
 * @route GET /api/eventos/:id
 * @description Buscar evento por ID
 * @access Private
 */
router.get('/:id', authMiddleware, buscarEvento);

/**
 * @route PUT /api/eventos/:id
 * @description Atualizar evento
 * @access Private
 */
router.put('/:id', authMiddleware, atualizarEvento);

/**
 * @route DELETE /api/eventos/:id
 * @description Deletar evento
 * @access Private
 */
router.delete('/:id', authMiddleware, deletarEvento);

/**
 * @route POST /api/eventos/:id/itens
 * @description Adicionar item ao evento
 * @access Private
 */
router.post('/:id/itens', authMiddleware, adicionarItemEvento);

/**
 * @route DELETE /api/eventos/itens/:itemId
 * @description Remover item do evento
 * @access Private
 */
router.delete('/itens/:itemId', authMiddleware, removerItemEvento);

export default router;
