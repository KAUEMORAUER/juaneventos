// public/js/main.js

// ===============================================
// ELEMENTOS GLOBAIS
// ===============================================

// Modais
const modalLogin = document.getElementById('modalLogin');
const modalRegistro = document.getElementById('modalRegistro');

// Botões da Navbar
const btnLogin = document.getElementById('btnLogin');
const btnRegistro = document.getElementById('btnRegistro');

// Botões e Links de Alternância
const btnFecharLogin = document.querySelector('#modalLogin .btnFecharLogin');
const btnFecharRegistro = document.querySelector('#modalRegistro .btnFecharRegistro');
const linkCadastroNoLogin = document.querySelector('.linkCadastro'); // Link no modal de Login
const linkLoginNoRegistro = document.querySelector('.linkLogin'); // Link no modal de Registro

// Formulário e Erros
const formRegistro = document.getElementById('formRegistro');
const formLogin = document.getElementById('formLogin'); // Adicionei a referência ao formulário de Login
const registroErrorDiv = document.getElementById('registroError');
const loginErrorDiv = document.getElementById('loginError'); // Adicionei a referência ao erro de Login

// Carregamento de Equipamentos
const loadingDiv = document.getElementById('loading');
const equipamentosGrid = document.getElementById('equipamentosGrid');


// ===============================================
// FUNÇÕES AUXILIARES DE MODAL
// ===============================================

const showModal = (modal) => {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
};

const hideModal = (modal) => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
};

const showRegistroError = (message) => {
    registroErrorDiv.textContent = message;
    registroErrorDiv.classList.remove('hidden');
};

// ===============================================
// LÓGICA DE ABERTURA E FECHAMENTO DE MODAIS
// ===============================================

// Abre o modal de Login
if (btnLogin) {
    btnLogin.addEventListener('click', () => showModal(modalLogin));
}

// Abre o modal de Registro
if (btnRegistro) {
    btnRegistro.addEventListener('click', () => showModal(modalRegistro));
}

// Fecha o modal de Registro
if (btnFecharRegistro) {
    btnFecharRegistro.addEventListener('click', () => {
        hideModal(modalRegistro);
        registroErrorDiv.classList.add('hidden'); // Limpa a mensagem de erro
    });
}

// Fecha o modal de Login
if (btnFecharLogin) {
    btnFecharLogin.addEventListener('click', () => {
        hideModal(modalLogin);
        loginErrorDiv.classList.add('hidden'); // Limpa a mensagem de erro
    });
}

// Alterna de Login para Cadastro
if (linkCadastroNoLogin) {
    linkCadastroNoLogin.addEventListener('click', (e) => {
        e.preventDefault();
        hideModal(modalLogin);
        showModal(modalRegistro);
    });
}

// Alterna de Cadastro para Login
if (linkLoginNoRegistro) {
    linkLoginNoRegistro.addEventListener('click', (e) => {
        e.preventDefault();
        hideModal(modalRegistro);
        showModal(modalLogin);
    });
}


// ===============================================
// LÓGICA DE ENVIO DO FORMULÁRIO DE CADASTRO (POST /api/usuarios)
// ===============================================

if (formRegistro) {
    formRegistro.addEventListener('submit', async (e) => {
        e.preventDefault();

        registroErrorDiv.classList.add('hidden');

        // 1. Coleta os dados
        const nome = document.getElementById('registroNome').value;
        const email = document.getElementById('registroEmail').value;
        const telefone = document.getElementById('registroTelefone').value;
        const senha = document.getElementById('registroSenha').value;
        const tipo_usuario = document.getElementById('registroTipo').value;

        const dadosCadastro = {
            nome,
            email,
            telefone,
            senha,
            tipo_usuario
        };

        try {
            // 2. Faz a requisição POST
            const response = await fetch('/api/usuarios', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dadosCadastro)
            });
            
            const data = await response.json();

            // 3. Verifica a resposta da API
            if (response.ok) {
                alert("Cadastro realizado com sucesso! Faça login para continuar.");
                
                // Fecha o registro e abre o login
                hideModal(modalRegistro);
                showModal(modalLogin);
            } else {
                showRegistroError(data.message || 'Ocorreu um erro no servidor ao cadastrar.');
            }

        } catch (error) {
            console.error('Erro de rede ou na requisição:', error);
            showRegistroError('Erro de conexão. Verifique se o servidor está ativo.');
        }
    });
}

// ===============================================
// LÓGICA DE LOGIN (ESBOÇO)
// ===============================================

if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginErrorDiv.classList.add('hidden');

        const email = document.getElementById('loginEmail').value;
        const senha = document.getElementById('loginSenha').value;

        try {
            const response = await fetch('/api/auth/login', { // Rota comum de login
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, senha })
            });

            const data = await response.json();

            if (response.ok) {
                // Sucesso no login
                alert('Login efetuado com sucesso!');
                // Armazena o token (geralmente em localStorage)
                localStorage.setItem('token', data.token); 
                // Redireciona para o dashboard
                window.location.href = '/dashboard'; 
            } else {
                loginErrorDiv.textContent = data.message || 'Erro ao fazer login.';
                loginErrorDiv.classList.remove('hidden');
            }
        } catch (error) {
             console.error('Erro de rede:', error);
             loginErrorDiv.textContent = 'Erro de conexão. Servidor indisponível.';
             loginErrorDiv.classList.remove('hidden');
        }
    });
}


// ===============================================
// LÓGICA DE CARREGAMENTO DE EQUIPAMENTOS (GET /api/equipamentos)
// ===============================================

async function carregarEquipamentos() {
    // Garante que o indicador de loading esteja visível
    loadingDiv.removeAttribute('hidden');
    equipamentosGrid.setAttribute('hidden', true);

    try {
        const response = await fetch('/api/equipamentos'); 
        
        if (!response.ok) {
            // Se o servidor estiver respondendo, mas a rota der erro (ex: 404 ou 500)
            throw new Error('Erro ao buscar dados da API. Status: ' + response.status);
        }
        
        const data = await response.json();
        const equipamentos = data.data; // A API retorna { success: true, data: [...] }

        // 1. Limpa o grid
        equipamentosGrid.innerHTML = '';
        
        // 2. Cria cards para cada equipamento
        if (equipamentos && equipamentos.length > 0) {
            equipamentos.forEach(equipamento => {
                const card = document.createElement('div');
                card.className = 'bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300';
                card.innerHTML = `
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${equipamento.nome}</h3>
                    <p class="text-gray-600 mb-4">${equipamento.descricao || 'Sem descrição.'}</p>
                    <div class="flex justify-between items-center">
                        <span class="text-2xl font-bold text-purple-600">R$ ${parseFloat(equipamento.preco).toFixed(2).replace('.', ',')}</span>
                        <span class="px-3 py-1 text-sm font-semibold text-white ${equipamento.disponivel ? 'bg-green-500' : 'bg-red-500'} rounded-full">${equipamento.disponivel ? 'Disponível' : 'Alugado'}</span>
                    </div>
                `;
                equipamentosGrid.appendChild(card);
            });
        } else {
             equipamentosGrid.innerHTML = '<p class="text-center text-gray-500 col-span-full">Nenhum equipamento encontrado na base de dados.</p>';
        }

        // 3. Esconde o loading e mostra o grid
        loadingDiv.setAttribute('hidden', true);
        equipamentosGrid.removeAttribute('hidden');

    } catch (error) {
        console.error("Falha ao carregar equipamentos:", error);
        // Exibe a mensagem de erro no lugar do loading
        loadingDiv.innerHTML = '<p class="text-red-600">Erro ao carregar equipamentos. Verifique a conexão com a API e se o servidor Node.js está ativo.</p>';
        loadingDiv.removeAttribute('hidden');
    }
}

// Chama a função ao carregar a página
document.addEventListener('DOMContentLoaded', carregarEquipamentos);