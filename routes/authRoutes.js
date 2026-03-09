// routes/authRoutes.js
// Rotas de autenticação
import express from 'express';
import { registrar, login, verificarToken } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @description Registrar novo usuário
 * @access Public
 */
router.post('/register', registrar);

/**
 * @route POST /api/auth/login
 * @description Login de usuário
 * @access Public
 */
router.post('/login', login);

/**
 * @route GET /api/auth/verify
 * @description Verificar se o token é válido
 * @access Private
 */
router.get('/verify', authMiddleware, verificarToken);

export default router;
