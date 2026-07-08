document.addEventListener('DOMContentLoaded', () => {
    // Variáveis de Estado
    let clientesFiltrados = [];
    let filtroBusca = '';
    let filtroCidade = '';
    let colunaOrdenacao = 'nome'; // Ordenação padrão por nome
    let direcaoOrdenacao = 'asc'; // 'asc' ou 'desc'
    let paginaAtual = 1;
    const itensPorPagina = 10;
    let searchTimeout = null;

    // Elementos do DOM
    const inputBusca = document.getElementById('search-input');
    const selectCidade = document.getElementById('city-filter');
    const btnLimparBusca = document.getElementById('clear-search');
    const containerRelatorio = document.getElementById('relatorio');
    const badgeContagem = document.getElementById('results-count');
    
    const areaPaginacao = document.querySelector('.pagination-area');
    const containerNumerosPaginacao = document.getElementById('pagination-numbers');
    const btnAnt = document.getElementById('btn-prev');
    const btnProx = document.getElementById('btn-next');
    
    // Elementos de Estatísticas
    const statTotal = document.getElementById('stat-total');
    const statCidades = document.getElementById('stat-cidades');
    const statCidadeTop = document.getElementById('stat-cidade-top');
    const statCidadeTopCount = document.getElementById('stat-cidade-top-count');

    // Inicialização
    inicializar();

    function inicializar() {
        // Obter estatísticas e cidades consolidadas do backend PHP
        fetch('api/clientes.php?action=stats')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Erro na resposta do servidor.');
                }
                return response.json();
            })
            .then(dados => {
                // Popular estatísticas
                statTotal.textContent = dados.total_clientes;
                statCidades.textContent = dados.total_cidades;
                statCidadeTop.textContent = dados.cidade_top;
                statCidadeTopCount.textContent = `${dados.cidade_top_count} ${dados.cidade_top_count === 1 ? 'cliente' : 'clientes'}`;

                // Popular dropdown de cidades
                selectCidade.innerHTML = '<option value="">Todas as Cidades</option>';
                dados.cidades.forEach(cidade => {
                    const option = document.createElement('option');
                    option.value = cidade;
                    option.textContent = cidade;
                    selectCidade.appendChild(option);
                });

                // Configurar eventos dos filtros
                configurarFiltros();

                // Carregar lista inicial de clientes
                carregarEFiltrarClientes();
            })
            .catch(erro => {
                console.error('Falha ao carregar dados iniciais:', erro);
                exibirErro('Não foi possível carregar as informações iniciais.');
            });
    }

    // Configuração dos controles de filtragem e eventos
    function configurarFiltros() {
        // Evento do input de busca (tempo real com debounce)
        inputBusca.addEventListener('input', (e) => {
            filtroBusca = e.target.value.trim().toLowerCase();
            
            // Exibir/ocultar botão de limpar busca
            if (filtroBusca.length > 0) {
                btnLimparBusca.style.display = 'block';
            } else {
                btnLimparBusca.style.display = 'none';
            }
            
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                carregarEFiltrarClientes();
            }, 300);
        });

        // Evento para limpar busca
        btnLimparBusca.addEventListener('click', () => {
            inputBusca.value = '';
            filtroBusca = '';
            btnLimparBusca.style.display = 'none';
            inputBusca.focus();
            carregarEFiltrarClientes();
        });

        // Evento do select de cidade
        selectCidade.addEventListener('change', (e) => {
            filtroCidade = e.target.value;
            carregarEFiltrarClientes();
        });

        // Eventos de navegação da paginação
        btnAnt.addEventListener('click', () => {
            if (paginaAtual > 1) {
                paginaAtual--;
                renderizarTabela();
                document.querySelector('.report-card').scrollIntoView({ behavior: 'smooth' });
            }
        });

        btnProx.addEventListener('click', () => {
            const totalPaginas = Math.ceil(clientesFiltrados.length / itensPorPagina);
            if (paginaAtual < totalPaginas) {
                paginaAtual++;
                renderizarTabela();
                document.querySelector('.report-card').scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // Carrega clientes do backend aplicando filtros e busca
    function carregarEFiltrarClientes() {
        // Exibir loading na tabela
        containerRelatorio.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Carregando dados dos clientes...</p>
            </div>
        `;
        areaPaginacao.style.display = 'none';

        const url = `api/clientes.php?action=list&search=${encodeURIComponent(filtroBusca)}&cidade=${encodeURIComponent(filtroCidade)}`;

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Erro na resposta do servidor.');
                }
                return response.json();
            })
            .then(dados => {
                clientesFiltrados = dados;
                
                // Aplicar ordenação nos novos dados locais
                ordenarDados();

                // Resetar para a primeira página
                paginaAtual = 1;

                // Renderizar contagem
                badgeContagem.textContent = `${clientesFiltrados.length} ${clientesFiltrados.length === 1 ? 'registro encontrado' : 'registros encontrados'}`;
                badgeContagem.className = clientesFiltrados.length === 0 ? 'badge neutral' : 'badge';
                
                renderizarTabela();
            })
            .catch(erro => {
                console.error('Falha ao carregar clientes filtrados:', erro);
                exibirErro('Não foi possível carregar os dados dos clientes.');
            });
    }

    // Ordena dados localmente e renderiza a tabela sem nova requisição de rede
    function ordenarERenderizar() {
        ordenarDados();
        renderizarTabela();
    }

    // Ordenação do array clientesFiltrados
    function ordenarDados() {
        clientesFiltrados.sort((a, b) => {
            let valorA = (a[colunaOrdenacao] || '').toString().toLowerCase();
            let valorB = (b[colunaOrdenacao] || '').toString().toLowerCase();
            
            // Se for ID, comparar numericamente
            if (colunaOrdenacao === 'id') {
                valorA = Number(a[colunaOrdenacao]);
                valorB = Number(b[colunaOrdenacao]);
            }

            if (valorA < valorB) return direcaoOrdenacao === 'asc' ? -1 : 1;
            if (valorA > valorB) return direcaoOrdenacao === 'asc' ? 1 : -1;
            return 0;
        });
    }

    // Formata o número de telefone de forma elegante (XX) XXXXX-XXXX
    function formatarTelefone(telefone) {
        if (!telefone) return '-';
        const num = telefone.toString().replace(/\D/g, '');
        if (num.length === 11) {
            return `(${num.substring(0, 2)}) ${num.substring(2, 7)}-${num.substring(7)}`;
        } else if (num.length === 10) {
            return `(${num.substring(0, 2)}) ${num.substring(2, 6)}-${num.substring(6)}`;
        }
        return telefone;
    }

    // Renderização dos dados na tabela HTML
    function renderizarTabela() {
        if (clientesFiltrados.length === 0) {
            containerRelatorio.innerHTML = `
                <div class="empty-state">
                    <svg class="empty-icon" xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                    <h3>Nenhum resultado encontrado</h3>
                    <p>Tente ajustar sua busca ou limpar os filtros para visualizar outros registros.</p>
                </div>
            `;
            areaPaginacao.style.display = 'none';
            return;
        }

        // Paginação - fatiar o array
        const totalPaginas = Math.ceil(clientesFiltrados.length / itensPorPagina);
        
        // Garantir que a página atual está nos limites
        if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;
        if (paginaAtual < 1) paginaAtual = 1;

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;
        const clientesPagina = clientesFiltrados.slice(inicio, fim);

        // Criar estrutura da tabela
        let html = `
            <table>
                <thead>
                    <tr>
                        <th class="sortable ${colunaOrdenacao === 'nome' ? direcaoOrdenacao : ''}" data-coluna="nome">
                            Nome ${obterIconeOrdenacao('nome')}
                        </th>
                        <th class="sortable ${colunaOrdenacao === 'email' ? direcaoOrdenacao : ''}" data-coluna="email">
                            E-mail ${obterIconeOrdenacao('email')}
                        </th>
                        <th class="sortable ${colunaOrdenacao === 'cidade' ? direcaoOrdenacao : ''}" data-coluna="cidade">
                            Cidade ${obterIconeOrdenacao('cidade')}
                        </th>
                        <th class="sortable ${colunaOrdenacao === 'telefone' ? direcaoOrdenacao : ''}" data-coluna="telefone">
                            Telefone ${obterIconeOrdenacao('telefone')}
                        </th>
                    </tr>
                </thead>
                <tbody>
        `;

        clientesPagina.forEach(cliente => {
            html += `
                <tr>
                    <td class="col-name">${escaparHTML(cliente.nome)}</td>
                    <td class="col-email">${escaparHTML(cliente.email)}</td>
                    <td><span class="city-badge">${escaparHTML(cliente.cidade)}</span></td>
                    <td class="col-phone">${escaparHTML(formatarTelefone(cliente.telefone))}</td>
                </tr>
            `;
        });

        html += `
                </tbody>
            </table>
        `;

        containerRelatorio.innerHTML = html;

        // Adicionar eventos de clique nos cabeçalhos para ordenação
        const headers = containerRelatorio.querySelectorAll('th.sortable');
        headers.forEach(header => {
            header.addEventListener('click', () => {
                const coluna = header.getAttribute('data-coluna');
                if (colunaOrdenacao === coluna) {
                    // Alternar direção
                    direcaoOrdenacao = direcaoOrdenacao === 'asc' ? 'desc' : 'asc';
                } else {
                    // Mudar de coluna e padrão asc
                    colunaOrdenacao = coluna;
                    direcaoOrdenacao = 'asc';
                }
                ordenarERenderizar();
            });
        });

        // Configurar botões de paginação
        renderizarPaginacao(totalPaginas);
    }

    // Retorna seta indicando ordenação ativa ou inativa
    function obterIconeOrdenacao(coluna) {
        if (colunaOrdenacao !== coluna) {
            return '<span class="sort-icon"><i class="fa-solid fa-sort"></i></span>';
        }
        if (direcaoOrdenacao == 'asc') {
            return '<span class="sort-icon active"><i class="fa-solid fa-sort-up"></i></span>';
        } else {
            return '<span class="sort-icon active"><i class="fa-solid fa-sort-down"></i></span>';
        }
    }

    // Renderiza os controles de paginação (botões numéricos e de navegação)
    function renderizarPaginacao(totalPaginas) {
        if (totalPaginas <= 1) {
            areaPaginacao.style.display = 'none';
            return;
        }

        areaPaginacao.style.display = 'flex';
        containerNumerosPaginacao.innerHTML = '';

        // Configurar estado dos botões de navegação
        btnAnt.disabled = paginaAtual === 1;
        btnProx.disabled = paginaAtual === totalPaginas;

        // Gerar botões para cada página
        for (let i = 1; i <= totalPaginas; i++) {
            const btn = document.createElement('button');
            btn.className = `page-btn ${paginaAtual === i ? 'active' : ''}`;
            btn.textContent = i;
            btn.addEventListener('click', () => {
                paginaAtual = i;
                renderizarTabela();
                document.querySelector('.report-card').scrollIntoView({ behavior: 'smooth' });
            });
            containerNumerosPaginacao.appendChild(btn);
        }
    }

    // Prevenir ataques XSS escapando strings
    function escaparHTML(str) {
        if (!str) return '';
        return str
            .toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Exibir erro visual caso falhe o AJAX
    function exibirErro(mensagem) {
        containerRelatorio.innerHTML = `
            <div class="empty-state" style="color: #ef4444;">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <h3>Erro ao carregar dados</h3>
                <p>${escaparHTML(mensagem)}</p>
            </div>
        `;
        badgeContagem.textContent = 'Erro';
        badgeContagem.className = 'badge neutral';
    }
});
