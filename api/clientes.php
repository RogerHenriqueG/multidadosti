<?php
header('Content-Type: application/json');

$clientes = require __DIR__ . '/../data/clientes.php';

$action = $_GET['action'] ?? '';

// Helper para busca case-insensitive e segura
function contemTexto($texto, $busca) {
    if (function_exists('mb_stripos')) {
        return mb_stripos($texto, $busca) !== false;
    }
    return stripos($texto, $busca) !== false;
}

if ($action === 'stats') {
    $totalClientes = count($clientes);
    $cidades = array_column($clientes, 'cidade');
    $cidadesUnicas = array_values(array_unique($cidades));
    sort($cidadesUnicas);

    // Encontra a cidade com mais clientes
    $contagemCidades = array_count_values($cidades);
    arsort($contagemCidades);
    
    $cidadeTop = '';
    $maxClientes = 0;
    if (!empty($contagemCidades)) {
        reset($contagemCidades);
        $cidadeTop = (string) key($contagemCidades);
        $maxClientes = current($contagemCidades);
    }

    echo json_encode([
        'total_clientes' => $totalClientes,
        'total_cidades' => count($cidadesUnicas),
        'cidade_top' => $cidadeTop,
        'cidade_top_count' => $maxClientes,
        'cidades' => $cidadesUnicas
    ]);
    exit;
}

if ($action === 'report' || $action === 'list') {
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    $cidadeFilter = isset($_GET['cidade']) ? trim($_GET['cidade']) : '';

    $clientesFiltrados = $clientes;

    // 1. Filtrar por cidade
    if ($cidadeFilter !== '') {
        $clientesFiltrados = array_filter($clientesFiltrados, function ($cliente) use ($cidadeFilter) {
            return $cliente['cidade'] === $cidadeFilter;
        });
    }

    // 2. Filtrar por busca (nome, e-mail, cidade)
    if ($search !== '') {
        $clientesFiltrados = array_filter($clientesFiltrados, function ($cliente) use ($search) {
            return contemTexto($cliente['nome'], $search) ||
                   contemTexto($cliente['email'], $search) ||
                   contemTexto($cliente['cidade'], $search);
        });
    }

    // Reindexar o array para que vire um array JSON correto (list) e não um objeto associativo
    echo json_encode(array_values($clientesFiltrados));
    exit;
}

// Retorno genérico se action for desconhecida ou vazia
echo json_encode([]);
exit;

