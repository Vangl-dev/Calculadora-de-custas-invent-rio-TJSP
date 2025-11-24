/**
 * ARQUIVO: calculo.js
 * LÓGICA DE CÁLCULO DE CUSTAS JUDICIAIS, ITCMD E EMOLUMENTOS (SP)
 * Linguagem: Profissional e Clara
 */

// --- 1. CONFIGURAÇÕES CHAVE (Para Atualização Anual) ---
const UFESP_ATUAL = 37.02; // Valor da UFESP de 2025, conforme pesquisa.
const ANO_REFERENCIA = 2025;
const ALIQUOTA_ITCMD_SP = 0.04; // 4% em SP para causa mortis/doação.


/**
 * 2. TABELA DE CUSTAS JUDICIAIS (TJSP) para Inventário/Partilha/Adjudicação
 * Fonte: Lei Estadual nº 11.608/03 e atualizações (TJSP)
 * Valores baseados no Monte-Mor (Valor dos Bens).
 */
const TABELA_CUSTAS_TJSP = [
    { limite: 50000.00, ufesps: 10 },
    { limite: 500000.00, ufesps: 100 },
    { limite: 2000000.00, ufesps: 300 },
    { limite: 5000000.00, ufesps: 1000 },
    { limite: Infinity, ufesps: 3000 } // Acima de R$ 5.000.000,00
];

/**
 * 3. TABELA DE EMOLUMENTOS NOTARIAIS (Escritura com Valor Declarado) - SP
 * Fonte: Tabela I - Tabelião de Notas, Valores aproximados (incluindo todas as parcelas)
 * NOTA: Esta é uma simulação, os valores devem ser conferidos anualmente na tabela oficial.
 */
const TABELA_EMOLUMENTOS_SP = [
    { limite: 590.00, total_aprox: 132.51 },
    { limite: 2231.00, total_aprox: 198.02 },
    { limite: 3719.00, total_aprox: 309.20 },
    { limite: 7440.00, total_aprox: 441.72 },
    { limite: 14880.00, total_aprox: 597.08 },
    { limite: 29760.00, total_aprox: 708.28 },
    { limite: 44640.00, total_aprox: 840.81 },
    { limite: 59520.00, total_aprox: 996.15 },
    { limite: 74400.00, total_aprox: 1128.71 },
    { limite: 89280.00, total_aprox: 1262.73 },
    { limite: 104160.00, total_aprox: 1416.57 },
    { limite: 119040.00, total_aprox: 1550.62 },
    { limite: 127865.00, total_aprox: 1705.98 },
    { limite: 148800.00, total_aprox: 1815.64 },
    { limite: 297600.00, total_aprox: 2015.20 },
    { limite: 446400.00, total_aprox: 2237.58 },
    { limite: 595200.00, total_aprox: 2481.28 },
    { limite: 908240.00, total_aprox: 2741.76 },
    // Faixa Máxima (Teto de Emolumentos - verificar sempre o teto vigente)
    { limite: Infinity, total_aprox: 4319.28 } // Usando valor aproximado de teto da faixa 1.480.800,01 a 1.851.000,00 da Tabela II (por referência), pois o teto exato da Tabela I é alto e varia. **ATENÇÃO: Recomenda-se conferir o teto oficial do ano vigente.**
];


// --- 4. FUNÇÕES PRINCIPAIS DE CÁLCULO ---

/**
 * Converte um valor numérico para o formato de moeda Real (R$).
 * @param {number} valor - O valor a ser formatado.
 * @returns {string} O valor formatado em R$.
 */
function formatarMoeda(valor) {
    if (isNaN(valor)) return "R$ 0,00";
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Calcula a Taxa Judiciária (Custas Iniciais) no TJSP com base no Monte-Mor.
 * @param {number} valorBens - Valor total dos bens (Monte-Mor).
 * @param {number} ufespAtual - O valor atual em R$ de 1 UFESP.
 * @returns {number} O valor em Reais da Taxa Judiciária.
 */
function calcularCustasJudiciais(valorBens, ufespAtual) {
    let ufespsDevidas = 0;
    
    // Busca o número de UFESPs na tabela de faixas
    for (const faixa of TABELA_CUSTAS_TJSP) {
        if (valorBens <= faixa.limite) {
            ufespsDevidas = faixa.ufesps;
            break;
        }
    }
    
    // Converte UFESPs para Reais
    return ufespsDevidas * ufespAtual;
}

/**
 * Calcula o ITCMD (Imposto sobre Transmissão Causa Mortis ou Doação).
 * NOTA: Em São Paulo, a alíquota é de 4% (regra geral).
 * @param {number} valorBens - Valor base de cálculo.
 * @returns {number} O valor em Reais do ITCMD.
 */
function calcularITCMD(valorBens) {
    // Alíquota fixa de 4% em SP (observadas as isenções legais não codificadas aqui)
    return valorBens * ALIQUOTA_ITCMD_SP;
}

/**
 * Calcula o Emolumento da Escritura Pública (Inventário/Divórcio Extrajudicial).
 * @param {number} valorBens - Valor total dos bens.
 * @returns {number} O valor em Reais dos Emolumentos totais.
 */
function calcularEmolumentosEscritura(valorBens) {
    let emolumentosDevidos = 0;

    // Busca o valor na tabela de faixas notariais
    for (const faixa of TABELA_EMOLUMENTOS_SP) {
        if (valorBens <= faixa.limite) {
            emolumentosDevidos = faixa.total_aprox;
            break;
        }
    }

    // Se o valor dos bens for muito alto e ultrapassar todas as faixas (teto)
    if (emolumentosDevidos === 0) {
        // Assume o último valor da tabela, que representa o teto.
        emolumentosDevidos = TABELA_EMOLUMENTOS_SP[TABELA_EMOLUMENTOS_SP.length - 1].total_aprox;
    }

    return emolumentosDevidos;
}

/**
 * Função principal chamada pelo botão para realizar todos os cálculos e exibir o resultado.
 */
function calcularCustas() {
    const valorBensInput = document.getElementById('valorBens').value;
    const tipoAcao = document.getElementById('tipoAcao').value;
    const valorBens = parseFloat(valorBensInput);
    const ufesp = UFESP_ATUAL;

    // 1. Validação
    if (isNaN(valorBens) || valorBens <= 0) {
        alert("Por favor, insira um Valor Total dos Bens a Partilhar válido.");
        document.getElementById('resultado').style.display = 'none';
        return;
    }

    // 2. Cálculos
    const valorITCMD = calcularITCMD(valorBens);
    let valorCustas = 0;
    let valorEmolumentos = 0;

    // Ação Judicial: TJSP (Inventário/Partilha)
    if (tipoAcao === 'judicial') {
        valorCustas = calcularCustasJudiciais(valorBens, ufesp);
        valorEmolumentos = 0; // Não há emolumentos de escritura
    } 
    // Escritura Pública: Tabelião de Notas
    else if (tipoAcao === 'extrajudicial') {
        valorCustas = 0; // Não há custas judiciais
        valorEmolumentos = calcularEmolumentosEscritura(valorBens);
    }
    
    // Total Geral
    const totalEstimado = valorITCMD + valorCustas + valorEmolumentos;

    // 3. Exibição dos Resultados
    document.getElementById('itcmd-valor').textContent = formatarMoeda(valorITCMD);

    if (tipoAcao === 'judicial') {
        document.getElementById('custas-judiciais-valor').textContent = formatarMoeda(valorCustas);
        document.getElementById('emolumentos-valor').textContent = formatarMoeda(0);
        document.getElementById('obs-custas').textContent = "Referente à Taxa Judiciária do TJSP (Custas Iniciais).";
    } else { // Extrajudicial
        document.getElementById('custas-judiciais-valor').textContent = formatarMoeda(0);
        document.getElementById('emolumentos-valor').textContent = formatarMoeda(valorEmolumentos);
        document.getElementById('obs-custas').textContent = "Referente aos Emolumentos da Escritura Pública (Tabelião de Notas).";
    }

    document.getElementById('total-estimado').textContent = formatarMoeda(totalEstimado);
    document.getElementById('resultado').style.display = 'block';
}

/**
 * 5. Verificação de Atualização Anual da UFESP
 * Exibe um alerta visual no topo da página quando o ano é superior ao de referência.
 */
function verificarAtualizacaoUFESP() {
    const anoAtual = new Date().getFullYear();
    const alertaDiv = document.getElementById('alerta-ufesp');
    
    // Se o ano atual for diferente ou posterior ao ano de referência, exibe alerta
    if (anoAtual > ANO_REFERENCIA) {
        alertaDiv.innerHTML = `⚠️ **ATENÇÃO:** O valor da UFESP/Tabelas de Custas e Emolumentos (ref. ${ANO_REFERENCIA}) pode estar desatualizado. **Verifique e atualize as variáveis** no arquivo 'calculo.js' para os valores vigentes de ${anoAtual}.`;
        alertaDiv.style.display = 'block';
    } else {
        alertaDiv.style.display = 'none';
    }
}

// Inicializa a verificação de UFESP ao carregar a página
document.addEventListener('DOMContentLoaded', verificarAtualizacaoUFESP);
