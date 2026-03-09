// server.js
// Ponto de entrada da aplicação
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Importar rotas
import authRoutes from './routes/authRoutes.js';
import usuarioRoutes from './routes/usuarioRoutes.js';
import eventoRoutes from './routes/eventoRoutes.js';
import equipamentoRoutes from './routes/equipamentoRoutes.js';

// Configurar __dirname para ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carregar variáveis de ambiente
dotenv.config();

// Criar aplicação Express
const app = express();

// ========================================
// MIDDLEWARES
// ========================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// ========================================
// ROTAS DA API
// ========================================
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/eventos', eventoRoutes);
app.use('/api/equipamentos', equipamentoRoutes);

// ========================================
// ROTA DE TESTE
// ========================================
app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'API Juan Eventos está funcionando!',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            usuarios: '/api/usuarios',
            eventos: '/api/eventos',
            equipamentos: '/api/equipamentos'
        }
    });
});

// ========================================
// ROTA PROTEGIDA DE TESTE
// ========================================
import { authMiddleware } from './middlewares/authMiddleware.js';

app.get('/api/protegida', authMiddleware, (req, res) => {
    res.json({
        success: true,
        message: 'Acesso autorizado! Esta é uma rota protegida.',
        user: req.user
    });
});

// ========================================
// ROTAS DO FRONTEND (SPA)
// ========================================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// ========================================
// TRATAMENTO DE ERROS 404
// ========================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Rota não encontrada.'
    });
});

// ========================================
// TRATAMENTO DE ERROS GLOBAL
// ========================================
app.use((err, req, res, next) => {
    console.error('Erro:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Erro interno no servidor.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// ========================================
// INICIALIZAR SERVIDOR
// ========================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log('========================================');
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🌐 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log('========================================');
});

export default app;
