/*
 * Salas da DIATINF, conforme a planta "Nossa Estrutura".
 * As posições (x1, y1, x2, y2) são em pixels da imagem do mapa (1070 x 856).
 */
window.MAP_W = 1070;
window.MAP_H = 856;

// abreviações usadas na tabela abaixo
var P = 'Prédio principal';
var A1 = 'Anexo · 1º andar';
var A2 = 'Anexo · 2º andar';
var L = 'Laboratório';
var V = 'Audiovisual';
var F = 'Sala de professores';
var O = 'Apoio';

// cada linha: [número, nome, tipo, local, x1, y1, x2, y2, capacidade]
window.SALAS = [
    // laboratórios do prédio principal
    ['01', 'Laboratório 01', L, P, 892, 370, 944, 500, 30],
    ['02', 'Laboratório 02 (estudos dos alunos)', L, P, 841, 370, 892, 500, 30],
    ['03', 'Laboratório 03', L, P, 790, 370, 841, 500, 30],
    ['04', 'Laboratório 04', L, P, 739, 370, 790, 500, 30],
    ['05', 'Laboratório 05', L, P, 688, 370, 739, 500, 30],
    ['06', 'Laboratório 06', L, P, 636, 190, 686, 322, 28],
    ['07', 'Laboratório 07', L, P, 686, 190, 738, 322, 28],

    // laboratórios do anexo (1º andar)
    ['11', 'Laboratório 11', L, A1, 149, 565, 233, 626, 32],
    ['12', 'Laboratório 12', L, A1, 149, 626, 233, 688, 40],
    ['13', 'Laboratório 13', L, A1, 149, 688, 233, 751, 32],

    // laboratórios do anexo (2º andar)
    ['21', 'Laboratório 21', L, A2, 326, 448, 410, 506, 32],
    ['22', 'Laboratório 22', L, A2, 326, 506, 410, 565, 32],
    ['23', 'Laboratório 23', L, A2, 326, 565, 410, 626, 32],
    ['24', 'Laboratório 24', L, A2, 326, 626, 410, 688, 32],
    ['25', 'Laboratório 25', L, A2, 326, 688, 410, 751, 32],

    // salas de audiovisual
    ['31', 'Audiovisual 01', V, P, 863, 88, 953, 190, 60],
    ['32', 'Audiovisual 02', V, P, 636, 370, 688, 500, 45],
    ['33', 'Audiovisual 03', V, A1, 149, 506, 233, 565, 40],
    ['34', 'Audiovisual 04', V, A1, 149, 448, 233, 506, 40],

    // salas dos professores
    ['43', 'Sala dos Professores 03', F, P, 634, 525, 690, 588, 8],
    ['44', 'Sala dos Professores 04', F, P, 709, 525, 789, 588, 10],
    ['45', 'Sala dos Professores 05', F, P, 709, 588, 733, 662, 4],
    ['46', 'Sala dos Professores 06', F, P, 733, 627, 812, 662, 6],
    ['47', 'Sala dos Professores 07', F, P, 731, 662, 812, 710, 6],

    // apoio e administrativo
    ['51', 'Sala dos Coordenadores e Diretoria Acadêmica', O, P, 738, 190, 789, 322, 0],
    ['52', 'Coordenação de Laboratórios', O, P, 789, 250, 843, 348, 0],
    ['53', 'NEPP da DIATINF', O, P, 535, 285, 588, 373, 0],
    ['54', 'Núcleo de Pesquisa', O, P, 843, 525, 893, 587, 0],
    ['55', 'Pedagogia', O, A1, 149, 410, 233, 448, 0],
    ['56', 'Depósito', O, A2, 326, 410, 410, 448, 0],
    ['57', 'Cantina', O, P, 535, 423, 588, 488, 0],
    ['58', 'Banheiro Feminino', O, P, 535, 190, 588, 238, 0],
    ['59', 'Banheiro Masculino', O, P, 535, 238, 588, 285, 0]
].map(function (linha) {
    return {
        id: 'DIATINF-' + linha[0],
        nome: linha[1],
        tipo: linha[2],
        local: linha[3],
        box: linha.slice(4, 8),
        cap: linha[8],
        st: linha[0] === '13' ? 'Em manutenção' : 'Ativa'
    };
});
