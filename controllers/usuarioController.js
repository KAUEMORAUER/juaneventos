// controllers/usuarioController.js
// Controller para operações de usuários
import { 
    findUserById, 
    updateUser, 
    updatePassword, 
    deleteUser as deleteUserModel,
    getAllUsers,
    createUser as createModel // Assumindo que você terá uma função para criar no model
} from '../models/usuarioModel.js';
import bcrypt from 'bcryptjs'; // Necessário para hashing de senha

/**
 * Criar um novo usuário (Cadastro/Registro)
 * POST /api/usuarios
 */
export const createUser = async (req, res) => {
    try {
        const { nome, email, senha, tipo_usuario = 'cliente' } = req.body; // Define 'cliente' como padrão
        
        // 1. Validação básica
        if (!nome || !email || !senha) {
            return res.status(400).json({
                success: false,
                message: 'Nome, email e senha são obrigatórios para o cadastro.'
            });
        }
        
        // 2. Hashing da Senha
        const salt = await bcrypt.genSalt(10);
        const senhaHash = await bcrypt.hash(senha, salt);
        
        // 3. Chamar o Model para criar o usuário
        const novoUsuario = await createModel({ 
            nome, 
            email, 
            senha: senhaHash, 
            tipo_usuario 
        });

        // 4. Resposta de sucesso
        // NOTA: Geralmente se retorna um token JWT aqui se for login automático
        res.status(201).json({
            success: true,
            message: 'Usuário cadastrado com sucesso!',
            data: { 
                userId: novoUsuario.insertId, // Assumindo que o model retorna o ID inserido
                nome: novoUsuario.nome,
                email: novoUsuario.email
                // Não retorne a senha, mesmo a hashed
            }
        });

    } catch (error) {
        // Erro 1062 é geralmente "Duplicate entry" (email já existe)
        if (error.code === 'ER_DUP_ENTRY') {
             return res.status(409).json({
                success: false,
                message: 'Este e-mail já está cadastrado.'
            });
        }
        
        console.error('Erro ao criar usuário:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor ao tentar criar usuário.',
            error: error.message
        });
    }
};

// --------------------------------------------------

/**
 * Obter perfil do usuário autenticado
 * GET /api/usuarios/profile
 */
export const getPerfilUsuario = async (req, res) => {
    try {
        const userId = req.user.userId;
        
        const usuario = await findUserById(userId);
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado.'
            });
        }

        res.status(200).json({
            success: true,
            data: usuario
        });

    } catch (error) {
        console.error('Erro ao buscar perfil:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Atualizar perfil do usuário
 * PUT /api/usuarios/profile
 */
export const atualizarPerfil = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { nome, telefone } = req.body;

        if (!nome) {
            return res.status(400).json({
                success: false,
                message: 'Nome é obrigatório.'
            });
        }

        const usuarioAtualizado = await updateUser(userId, { nome, telefone });

        res.status(200).json({
            success: true,
            message: 'Perfil atualizado com sucesso!',
            data: usuarioAtualizado
        });

    } catch (error) {
        console.error('Erro ao atualizar perfil:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Atualizar senha do usuário
 * PUT /api/usuarios/password
 */
export const atualizarSenha = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { novaSenha } = req.body;

        if (!novaSenha || novaSenha.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'A nova senha deve ter no mínimo 6 caracteres.'
            });
        }

        // Esta função deve internamente fazer o hashing antes de chamar o Model
        await updatePassword(userId, novaSenha);

        res.status(200).json({
            success: true,
            message: 'Senha atualizada com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao atualizar senha:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Deletar conta do usuário
 * DELETE /api/usuarios/delete
 */
export const deletarUsuario = async (req, res) => {
    try {
        const userId = req.user.userId;

        await deleteUserModel(userId);

        res.status(200).json({
            success: true,
            message: 'Conta deletada com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao deletar usuário:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Listar todos os usuários (apenas admin)
 * GET /api/usuarios/all
 */
export const listarUsuarios = async (req, res) => {
    try {
        // A verificação de tipo de usuário ('administrador') já é feita no middleware
        
        const usuarios = await getAllUsers();

        res.status(200).json({
            success: true,
            data: usuarios
        });

    } catch (error) {
        console.error('Erro ao listar usuários:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};

/**
 * Buscar usuário por ID (admin ou o próprio usuário)
 * GET /api/usuarios/:id
 */
export const buscarUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;

        // Verificar se é administrador ou o próprio usuário
        if (req.user.tipo_usuario !== 'administrador' && req.user.userId !== parseInt(id)) {
            return res.status(403).json({
                success: false,
                message: 'Acesso negado.'
            });
        }

        const usuario = await findUserById(id);

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado.'
            });
        }

        res.status(200).json({
            success: true,
            data: usuario
        });

    } catch (error) {
        console.error('Erro ao buscar usuário:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno no servidor.',
            error: error.message
        });
    }
};