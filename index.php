<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard de Clientes</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <div class="app-container">
        <!-- Header -->
        <header class="app-header">
            <div class="header-content">
                <div class="logo-area">
                    <div class="logo-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    </div>
                    <div>
                        <h1>Dashboard de Clientes</h1>
                        <p class="subtitle">Análise e gestão de contatos de clientes cadastrados</p>
                    </div>
                </div>
            </div>
        </header>

        <!-- Stats Cards -->
        <section class="stats-grid">
            <div class="card stat-card">
                <div class="stat-icon icon-blue">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
                <div class="stat-info">
                    <span class="stat-label">Total de Clientes</span>
                    <h2 id="stat-total" class="stat-value">-</h2>
                </div>
            </div>
            
            <div class="card stat-card">
                <div class="stat-icon icon-purple">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div class="stat-info">
                    <span class="stat-label">Cidades Atendidas</span>
                    <h2 id="stat-cidades" class="stat-value">-</h2>
                </div>
            </div>

            <div class="card stat-card">
                <div class="stat-icon icon-emerald">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8 21 12 17 16 21"/></svg>
                </div>
                <div class="stat-info">
                    <span class="stat-label">Cidade com Mais Clientes</span>
                    <h2 id="stat-cidade-top" class="stat-value">-</h2>
                    <span id="stat-cidade-top-count" class="stat-subtext">-</span>
                </div>
            </div>
        </section>

        <!-- Filters Section -->
        <section class="card filter-card">
            <div class="filters-container">
                <div class="search-box">
                    <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input type="text" id="search-input" placeholder="Buscar por nome, e-mail ou cidade...">
                    <button id="clear-search" class="clear-btn" style="display: none;">&times;</button>
                </div>
                
                <div class="select-box">
                    <label for="city-filter">Filtrar por Cidade:</label>
                    <select id="city-filter">
                        <option value="">Todas as Cidades</option>
                    </select>
                </div>
            </div>
        </section>

        <!-- Main Report Section -->
        <main class="card report-card">
            <div class="card-header">
                <h2>Listagem de Clientes</h2>
                <span id="results-count" class="badge">Carregando...</span>
            </div>
            
            <div class="table-responsive">
                <div id="relatorio">
                    <!-- O JavaScript vai renderizar a tabela aqui -->
                    <div class="loading-state">
                        <div class="spinner"></div>
                        <p>Carregando dados dos clientes...</p>
                    </div>
                </div>
            </div>

            <!-- Controles de Paginação -->
            <div class="card-footer pagination-area" style="display: none;">
                <button id="btn-prev" class="page-btn-nav" title="Página Anterior">
                    <i class="fa-solid fa-chevron-left"></i> Anterior
                </button>
                <div id="pagination-numbers" class="pagination-numbers">
                    <!-- Números de páginas serão injetados aqui -->
                </div>
                <button id="btn-next" class="page-btn-nav" title="Próxima Página">
                    Próximo <i class="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        </main>
    </div>

    <script src="assets/js/app.js"></script>
</body>
</html>
