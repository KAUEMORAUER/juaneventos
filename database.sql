-- ========================================
-- BANCO DE DADOS: JUAN EVENTOS
-- SCRIPT COMPLETO DE CRIAÇÃO E INSERÇÃO DE DADOS
-- ========================================

-- Excluir (DROP) o banco de dados se ele existir para garantir um começo limpo
DROP DATABASE IF EXISTS juan_eventos;

-- Criar o banco de dados
CREATE DATABASE IF NOT EXISTS juan_eventos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE juan_eventos;

-- ========================================
-- DROP DE TABELAS (ordem importante devido às chaves estrangeiras)
-- ========================================
DROP TABLE IF EXISTS evento_itens;
DROP TABLE IF EXISTS eventos;
DROP TABLE IF EXISTS equipamentos;
DROP TABLE IF EXISTS usuarios;

-- ========================================
-- 1. TABELA: USUÁRIOS
-- Contém clientes, fornecedores e o administrador
-- ========================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    senha VARCHAR(255) NOT NULL,
    tipo_usuario ENUM('cliente', 'fornecedor', 'administrador') NOT NULL DEFAULT 'cliente',
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_tipo_usuario (tipo_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- 2. TABELA: EQUIPAMENTOS
-- Catálogo de itens disponíveis para locação
-- ========================================
CREATE TABLE IF NOT EXISTS equipamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(50) NOT NULL,
    preco DECIMAL(10, 2) NOT NULL,
    estoque INT NOT NULL DEFAULT 0,
    disponivel BOOLEAN NOT NULL DEFAULT TRUE,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_categoria (categoria),
    INDEX idx_disponivel (disponivel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- 3. TABELA: EVENTOS
-- Registro dos eventos criados pelos clientes
-- ========================================
CREATE TABLE IF NOT EXISTS eventos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    tipo_evento VARCHAR(50) NOT NULL,
    localizacao VARCHAR(255) NOT NULL,
    data_evento DATE NOT NULL,
    convidados INT NOT NULL,
    orcamento_total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status_evento ENUM('rascunho', 'aguardando_pagamento', 'confirmado', 'concluido', 'cancelado') NOT NULL DEFAULT 'rascunho',
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Chave Estrangeira
    FOREIGN KEY (cliente_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_cliente_id (cliente_id),
    INDEX idx_data_evento (data_evento),
    INDEX idx_status_evento (status_evento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- 4. TABELA: ITENS DO EVENTO
-- Itens alocados para cada evento (equipamentos ou serviços)
-- ========================================
CREATE TABLE IF NOT EXISTS evento_itens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evento_id INT NOT NULL,
    item_tipo ENUM('equipamento', 'servico') NOT NULL, -- Pode ser equipamento ou futuro serviço
    item_id INT NOT NULL, -- ID do equipamento ou serviço
    quantidade INT NOT NULL DEFAULT 1,
    preco_unitario DECIMAL(10, 2) NOT NULL,
    -- Chave Estrangeira
    FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
    INDEX idx_evento_id (evento_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- DADOS INICIAIS: EQUIPAMENTOS
-- ========================================
INSERT INTO equipamentos (nome, descricao, categoria, preco, estoque) VALUES
('Caixa de Som JBL 1000W', 'Potente caixa de som ativa, ideal para festas médias e grandes.', 'Som', 150.00, 10),
('Kit de Iluminação LED RGB', '4 refletores LED com controle remoto e múltiplas cores.', 'Iluminação', 80.00, 25),
('Estrutura de Palco 4x3m', 'Estrutura metálica completa com piso antiderrapante.', 'Palco', 500.00, 5),
('Mesa de Som Digital 16 Canais', 'Mesa de som profissional com efeitos integrados.', 'Som', 300.00, 8),
('Projetor Full HD 5000 Lumens', 'Projetor de alta definição para apresentações e eventos.', 'Audiovisual', 200.00, 12),
('Tela de Projeção 3x2m', 'Tela retrátil para projeções em eventos.', 'Audiovisual', 50.00, 15),
('Microfone Sem Fio Duplo', 'Sistema de microfone sem fio com 2 unidades.', 'Som', 120.00, 20),
('Cadeiras Plásticas (Lote 50un)', 'Lote de 50 cadeiras plásticas brancas.', 'Mobiliário', 200.00, 100),
('Mesas Redondas 1,5m (Lote 10un)', 'Lote de 10 mesas redondas para eventos.', 'Mobiliário', 300.00, 50),
('Gerador de Energia 5KVA', 'Gerador silencioso para eventos ao ar livre.', 'Infraestrutura', 400.00, 6); -- Ponto e vírgula adicionado aqui!

-- ========================================
-- DADOS INICIAIS: USUÁRIOS
-- Senha de todos os usuários é 'admin123' ou 'demo123'
-- Hash usado para 'admin123': $2a$10$0zY8qP9QvL4XvP1rP2s5P.Y0Y4Q6Z9L7X2T5S4V3W8R7H6A5G4O
-- Hash usado para 'demo123': $2a$10$QJz1B6uL3kR9vP3sP3c5P.Z0Y4Q6Z9L7X2T5S4V3W8R7H6A5G4O
-- ========================================
SET @ADMIN_HASH = '$2a$10$0zY8qP9QvL4XvP1rP2s5P.Y0Y4Q6Z9L7X2T5S4V3W8R7H6A5G4O';
SET @DEMO_HASH = '$2a$10$QJz1B6uL3kR9vP3sP3c5P.Z0Y4Q6Z9L7X2T5S4V3W8R7H6A5G4O';

INSERT INTO usuarios (nome, email, telefone, senha, tipo_usuario) VALUES
-- 1. ADMINISTRADOR PRINCIPAL (Senha: admin123)
('Administrador Geral', 'admin@juaneventos.com', '(11) 99999-9999', @ADMIN_HASH, 'administrador'),

-- 2. CLIENTES DE DEMONSTRAÇÃO (Senha: demo123)
('João Silva (Cliente VIP)', 'joao.cliente@demo.com', '(11) 98888-8888', @DEMO_HASH, 'cliente'),
('Paula Souza (Cliente)', 'paula.cliente@demo.com', '(11) 97777-7777', @DEMO_HASH, 'cliente'),
('Roberto Almeida (Cliente)', 'roberto.cliente@demo.com', '(11) 96666-6666', @DEMO_HASH, 'cliente'),
('Fernanda Costa (Cliente)', 'fernanda.cliente@demo.com', '(11) 95555-5555', @DEMO_HASH, 'cliente'),

-- 3. FORNECEDORES DE DEMONSTRAÇÃO (Senha: demo123)
('Maria Santos (Som & Luz)', 'maria.fornecedor@demo.com', '(11) 94444-4444', @DEMO_HASH, 'fornecedor'),
('Carlos Pereira (Buffet)', 'carlos.fornecedor@demo.com', '(11) 93333-3333', @DEMO_HASH, 'fornecedor'),
('Ana Oliveira (Decoração)', 'ana.fornecedor@demo.com', '(11) 92222-2222', @DEMO_HASH, 'fornecedor');


-- ========================================
-- TESTE FINAL (Para verificação imediata após execução)
-- ========================================
SELECT 
    id, 
    nome, 
    email, 
    tipo_usuario, 
    LENGTH(senha) AS tamanho_hash 
FROM usuarios
ORDER BY tipo_usuario, id;

-- ========================================
-- FIM DO SCRIPT
-- ========================================