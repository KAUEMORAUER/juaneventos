// middlewares/authMiddleware.js
// Middleware para autenticação JWT
import jwt from 'jsonwebtoken';

/**
 * Middleware de autenticação
 * Verifica se o token JWT é válido e adiciona os dados do usuário na requisição
 */
export const authMiddleware = (req, res, next) => {
    try {
        // 1. Obter o token do cabeçalho Authorization
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                success: false,
                message: 'Acesso negado. Token não fornecido ou formato inválido.' 
            });
        }

        // 2. Extrair o token
        const token = authHeader.split(' ')[1];

        // 3. Verificar e decodificar o token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'seu_segredo_super_secreto');
        
        // 4. Adicionar os dados do usuário na requisição
        req.user = decoded;
        
        // 5. Continuar para a próxima função
        next();

    } catch (error) {
        console.error('Erro de autenticação:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false,
                message: 'Token expirado. Faça login novamente.' 
            });
        }
        
        return res.status(401).json({ 
            success: false,
            message: 'Token inválido.' 
        });
    }
};

/**
 * Middleware para verificar tipo de usuário
 * @param {Array} tiposPermitidos - Array com os tipos de usuário permitidos
 */
export const checkUserType = (tiposPermitidos) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false,
                message: 'Usuário não autenticado.' 
            });
        }

        if (!tiposPermitidos.includes(req.user.tipo_usuario)) {
            return res.status(403).json({ 
                success: false,
                message: 'Acesso negado. Você não tem permissão para acessar este recurso.' 
            });
        }

        next();
    };
};
