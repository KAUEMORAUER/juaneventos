// controllers/authController.js
// Controller para autenticação (registro e login)
import jwt from 'jsonwebtoken';
import { findUserByEmail, createUser, verifyPassword } from '../models/usuarioModel.js';

/**
 * Gerar token JWT
 */
const generateToken = (user) => {
    return jwt.sign(
        { 
            userId: user.id, 
            email: user.email,
            tipo_usuario: user.tipo_usuario,
            nome: user.nome
        },
        process.env.JWT_SECRET || 'seu_segredo_super_secreto',
        { expiresIn: '24h' }
    );
};

/**
 * Registrar novo usuário
 * POST /api/auth/register
 */
export const registrar = async (req, res) => {
    try {
        const { nome, email, telefone, senha, tipo_usuario } = req.body;

        // Validações básicas
        if (!nome || !email || !senha) {
            return res.status(400).json({
                success: false,
                message: 'Nome, email e senha são obrigatórios.'
            });
        }

        // Validar tipo de usuário
        const tiposValidos = ['cliente', 'fornecedor', 'administrador'];
        if (tipo_usuario && !tiposValidos.includes(tipo_usuario)) {
            return res.status(400).json({
                success: false,
                message: 'Tipo de usuário inválido.'
            });
        }

        // Verificar se o email já existe
        const usuarioExistente = await findUserByEmail(email);
        if (usuarioExistente) {
            return res.status(409).json({
                success: false,
                message: 'Este email já está cadastrado.'
            });
        }

        // Criar novo usuário
        const novoUsuario = await createUser({
            nome,
            email,
            telefone,
            senha,
            tipo_usuario: tipo_usuario || 'cliente'
        });

        // Gerar token
        const token = generateToken(novoUsuario);

        res.status(201).json({
            success: true,
            message: 'Usuário registrado com sucesso!',
            data: {
                token,
                user: {
                    id: novoUsuario.id,
                    nome: novoUsuario.nome,
                    email: novoUsuario.email,
                    telefone: novoUsuario.telefone,
                    tipo_usuario: novoUsuario.tipo_usuario
                }
            }
        });

    } catch (error) {
        console.error('Erro no registro:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Login de usuário
 * POST /api/auth/login
 */
export const login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        // 1. Buscar usuário
        const usuario = await findUserByEmail(email);

        // 📢 ADICIONE ESTA LINHA 📢
        console.log('🔎 Resultado da busca por email:', usuario ? 'Usuário encontrado!' : 'Usuário NÃO encontrado!');

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'Email ou senha incorretos.'
            });
        }

        // 2. Verificar senha
        const senhaValida = await verifyPassword(senha, usuario.senha);

        // Gerar token
        const token = generateToken(usuario);

        res.status(200).json({
            success: true,
            message: 'Login realizado com sucesso!',
            data: {
                token,
                user: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                    telefone: usuario.telefone,
                    tipo_usuario: usuario.tipo_usuario
                }
            }
        });

    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Verificar token (rota protegida de teste)
 * GET /api/auth/verify
 */
export const verificarToken = async (req, res) => {
    try {
        // O middleware já validou o token e adicionou req.user
        res.status(200).json({
            success: true,
            message: 'Token válido!',
            data: {
                user: req.user
            }
        });
    } catch (error) {
        console.error('Erro na verificação:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};
