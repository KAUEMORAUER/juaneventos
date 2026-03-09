// routes/usuarioRoutes.js
// Rotas de usuários
import express from 'express';
import {
    getPerfilUsuario,
    atualizarPerfil,
    atualizarSenha,
    deletarUsuario,
    listarUsuarios,
    buscarUsuarioPorId,
    createUser // Função de cadastro importada
} from '../controllers/usuarioController.js';
import { authMiddleware, checkUserType } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ===========================================
// ROTA PÚBLICA: CADASTRO/REGISTRO DE NOVO USUÁRIO
// ===========================================
/**
 * @route POST /api/usuarios
 * @description Criar um novo usuário (Cadastro/Registro Público)
 * @access Public
 */
router.post('/', createUser); // Rota de cadastro implementada

// ===========================================
// ROTAS PRIVADAS (Requerem autenticação)
// ===========================================

/**
 * @route GET /api/usuarios/profile
 * @description Obter perfil do usuário autenticado
 * @access Private
 */
router.get('/profile', authMiddleware, getPerfilUsuario);

/**
 * @route PUT /api/usuarios/profile
 * @description Atualizar perfil do usuário
 * @access Private
 */
router.put('/profile', authMiddleware, atualizarPerfil);

/**
 * @route PUT /api/usuarios/password
 * @description Atualizar senha do usuário
 * @access Private
 */
router.put('/password', authMiddleware, atualizarSenha);

/**
 * @route DELETE /api/usuarios/delete
 * @description Deletar conta do usuário
 * @access Private
 */
router.delete('/delete', authMiddleware, deletarUsuario);

// ===========================================
// ROTAS PRIVADAS (Requerem Admin)
// ===========================================

/**
 * @route GET /api/usuarios/all
 * @description Listar todos os usuários (apenas admin)
 * @access Private (Admin)
 */
router.get('/all', authMiddleware, checkUserType(['administrador']), listarUsuarios);

/**
 * @route GET /api/usuarios/:id
 * @description Buscar usuário por ID
 * @access Private
 */
router.get('/:id', authMiddleware, buscarUsuarioPorId);

export default router;