document.addEventListener('DOMContentLoaded', () => {
    // 1. Seleciona todos os itens do menu e todas as seções de conteúdo
    const menuItems = document.querySelectorAll('.menu-item');
    const secoesConteudo = document.querySelectorAll('.secao-conteudo');
    const menuSair = document.getElementById('menuSair'); // Botão Sair

    /**
     * Esconde todas as seções de conteúdo.
     */
    const hideAllSections = () => {
        secoesConteudo.forEach(secao => {
            secao.classList.add('hidden');
        });
    };

    /**
     * Remove a classe de ativação visual de todos os itens do menu.
     */
    const deactivateAllMenuItems = () => {
        menuItems.forEach(item => {
            // Adapte a classe conforme o seu design (ex: mude a cor de fundo)
            item.classList.remove('bg-purple-700', 'text-white'); 
            item.classList.add('bg-purple-800', 'text-gray-300'); 
        });
    };

    /**
     * Adiciona o ouvinte de evento (listener) para cada item do menu.
     */
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Pega o ID da seção alvo (ex: 'secaoPerfil')
            const targetId = item.getAttribute('data-target');

            // 1. Limpa o estado visual dos outros itens do menu
            deactivateAllMenuItems();
            
            // 2. Ativa visualmente o item clicado
            item.classList.add('bg-purple-700', 'text-white');
            item.classList.remove('bg-purple-800', 'text-gray-300');
            
            // 3. Esconde todas as seções e mostra apenas a seção alvo
            if (targetId) {
                hideAllSections();
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.classList.remove('hidden');
                }
            }
        });
    });

    // 4. Lógica de Logout (exige que você tenha um token)
    if (menuSair) {
        menuSair.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove o token de autenticação
            localStorage.removeItem('token'); 
            // Redireciona para a página inicial
            window.location.href = '/'; 
        });
    }

    // Opcional: Ativar a aba de Perfil por padrão no carregamento
    const perfilItem = document.getElementById('menuPerfil');
    if (perfilItem) {
         perfilItem.classList.add('bg-purple-700', 'text-white');
         perfilItem.classList.remove('bg-purple-800', 'text-gray-300');
    }
});