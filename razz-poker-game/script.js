const SUITS = ['♥', '♦', '♣', '♠'];
const SUIT_RANKS = { '♠': 4, '♥': 3, '♦': 2, '♣': 1 };
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K'];
const CARD_VALUES = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, 'T': 10, 'J': 11, 'Q': 12, 'K': 13 };
const AI_NAMES = ["Putin", "Trump", "Bolsonaro", "Milei", "Maduro", "Xi", "Modi"];
const ACTIONS = {
    FOLD: 'fold',
    CALL: 'call', 
    RAISE: 'raise', 
    BRING_IN: 'bring_in'
};
const MAX_RAISES_PER_ROUND = 3;
const AI_PERSONALITIES = {
    PADRAO: {
        nome: 'PADRAO',
        agressividade: 0.5,
        tolerancia: 0.5,
        frequenciaDeBluff: 0.1,
        limiarCall: 45,
        limiarRaise: 75,
        fatorBlefe: 0.15
    },
    ROCHA: {
        nome: 'ROCHA',
        agressividade: 0.2,
        tolerancia: 0.8,
        frequenciaDeBluff: 0.02,
        limiarCall: 65,
        limiarRaise: 90,
        fatorBlefe: 0.02
    },
    MANIACO: {
        nome: 'MANIACO',
        agressividade: 0.9,
        tolerancia: 0.2,
        frequenciaDeBluff: 0.35,
        limiarCall: 30,
        limiarRaise: 60,
        fatorBlefe: 0.40
    }
};
const NUM_JOGADORES = 8;
const TORNEIO_STACK_INICIAL = 1000;
const NIVEL_INTERVALO_SEGUNDOS = 45;
const ESTRUTURA_ANTES = [
    { nivel: 1,  ante: 2,   bringIn: 3,   smallBet: 10,   bigBet: 20 },
    { nivel: 2,  ante: 3,   bringIn: 5,   smallBet: 15,   bigBet: 30 },
    { nivel: 3,  ante: 4,   bringIn: 7,   smallBet: 20,   bigBet: 40 },
    { nivel: 4,  ante: 5,   bringIn: 10,  smallBet: 25,   bigBet: 50 },
    { nivel: 5,  ante: 7,   bringIn: 10,  smallBet: 30,   bigBet: 60 },
    { nivel: 6,  ante: 10,  bringIn: 15,  smallBet: 40,   bigBet: 80 },
    { nivel: 7,  ante: 12,  bringIn: 20,  smallBet: 50,   bigBet: 100 },
    { nivel: 8,  ante: 15,  bringIn: 25,  smallBet: 60,   bigBet: 120 },
    { nivel: 9,  ante: 20,  bringIn: 30,  smallBet: 80,   bigBet: 160 },
    { nivel: 10, ante: 25,  bringIn: 40,  smallBet: 100,  bigBet: 200 },
    { nivel: 11, ante: 30,  bringIn: 50,  smallBet: 120,  bigBet: 240 },
    { nivel: 12, ante: 40,  bringIn: 60,  smallBet: 150,  bigBet: 300 },
    { nivel: 13, ante: 50,  bringIn: 75,  smallBet: 200,  bigBet: 400 },
    { nivel: 14, ante: 60,  bringIn: 100, smallBet: 250,  bigBet: 500 },
    { nivel: 15, ante: 75,  bringIn: 125, smallBet: 300,  bigBet: 600 },
    { nivel: 16, ante: 100, bringIn: 150, smallBet: 400,  bigBet: 800 },
    { nivel: 17, ante: 125, bringIn: 200, smallBet: 500,  bigBet: 1000 },
    { nivel: 18, ante: 150, bringIn: 250, smallBet: 600,  bigBet: 1200 },
    { nivel: 19, ante: 200, bringIn: 300, smallBet: 800,  bigBet: 1600 },
    { nivel: 20, ante: 250, bringIn: 400, smallBet: 1000, bigBet: 2000 },
    { nivel: 21, ante: 500, bringIn: 500, smallBet: 1500, bigBet: 3000 }
];

const config = { SUITS, SUIT_RANKS, RANKS, CARD_VALUES, AI_NAMES, ACTIONS, MAX_RAISES_PER_ROUND, AI_PERSONALITIES, NUM_JOGADORES, TORNEIO_STACK_INICIAL, NIVEL_INTERVALO_SEGUNDOS, ESTRUTURA_ANTES };

let gameState = {};
let gameInterval = null; 
let loopTimeout = null; 

function setGameState(newState) { gameState = newState; }
function setGameInterval(newInterval) { gameInterval = newInterval; }

const stateManager = {
    setFaseDoJogo: (novaFase) => { gameState.faseDoJogo = novaFase; },
    setPotes: (novosPotes) => { gameState.potes = novosPotes; },
    setApostaAtual: (valor) => { gameState.apostaAtual = valor; },
    setDealerButtonPos: (pos) => { gameState.dealerButtonPos = pos; },
    setBaralho: (baralho) => { gameState.baralho = baralho; },
    removerCartaDoBaralho: () => gameState.baralho.pop(),
    setRodada: (rodada) => { gameState.rodada = rodada; },
    setUltimoAgressorId: (id) => { gameState.ultimoAgressorId = id; },
    resetarRaisesNestaRodada: () => { gameState.raisesNestaRodada = 0; },
    incrementarRaisesNestaRodada: () => { gameState.raisesNestaRodada++; },
    setJogadorAtual: (index) => { gameState.jogadorAtual = index; },
    setShowdownInfo: (info) => { gameState.showdownInfo = info; },
    resetarJogadoresAgiram: () => { gameState.jogadoresAgiramDesdeRaise = 0; },
    incrementarJogadoresAgiram: () => { gameState.jogadoresAgiramDesdeRaise++; },
    getJogador: (id) => gameState.jogadores.find(j => j.id === id),

    setJogadorEmJogo: (id, emJogo) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.emJogo = emJogo;
    },
    setJogadorAllIn: (id, isAllIn) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.allIn = isAllIn;
    },
    setJogadorEliminado: (id, isEliminado) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) {
            jogador.isEliminado = isEliminado;
            if(isEliminado) jogador.emJogo = false;
        }
    },
    setJogadorGanhador: (id, isGanhador) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.isGanhador = isGanhador;
    },
    adicionarSaldo: (id, valor) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.saldo += valor;
    },
    subtrairSaldo: (id, valor) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.saldo -= valor;
    },
    resetarApostaNaRodada: (id) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.apostaNaRodada = 0;
    },
    adicionarApostaNaRodada: (id, valor) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.apostaNaRodada += valor;
    },
    adicionarCartaNaMao: (id, carta) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.mao.push(carta);
    },
    resetarMao: (id) => {
        const jogador = stateManager.getJogador(id);
        if (jogador) jogador.mao = [];
    }
};

function criarBaralho() {
    const baralho = [];
    let cardId = 0;
    for (const naipe of SUITS) {
        for (const valor of RANKS) {
            baralho.push({ id: cardId++, valor, naipe, isFaceUp: false });
        }
    }
    return baralho;
}

function embaralharBaralho(baralho) {
    for (let i = baralho.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
    }
}

function compararCartasBringIn(cartaA, cartaB) {
    const valorA = CARD_VALUES[cartaA.valor];
    const valorB = CARD_VALUES[cartaB.valor];
    if (valorA !== valorB) {
        return valorA - valorB; 
    }
    const rankNaipeA = SUIT_RANKS[cartaA.naipe];
    const rankNaipeB = SUIT_RANKS[cartaB.naipe];
    return rankNaipeA - rankNaipeB;
}

function avaliarMaoRazz(cartas, apenasVisiveis = false) {
    if (apenasVisiveis) {
        const valoresUnicos = [...new Set(cartas.map(c => CARD_VALUES[c.valor]))].sort((a,b)=>b-a);
        return { valor: valoresUnicos, nome: 'Visible Hand', cartas: cartas };
    }
    
    if (cartas.length < 3) {
        return { valor: [], nome: '--', cartas: [] };
    }

    const todosValores = cartas.map(c => ({ valor: CARD_VALUES[c.valor], carta: c }))
                            .sort((a, b) => a.valor - b.valor);

    const valoresUnicos = [];
    const cartasUnicas = [];
    const vistos = new Set();

    for (const item of todosValores) {
        if (!vistos.has(item.valor)) {
            vistos.add(item.valor);
            valoresUnicos.push(item.valor);
            cartasUnicas.push(item.carta);
        }
    }

    let melhorMao;
    let melhoresCartas;
    let nomeMao;
    const rankNames = ['A','2','3','4','5','6','7','8','9','T','J','Q','K'];

    if (valoresUnicos.length >= 5) {
        melhoresCartas = cartasUnicas.slice(0, 5);
        melhorMao = melhoresCartas.map(c => CARD_VALUES[c.valor]).sort((a, b) => b - a);
        nomeMao = `${melhorMao.map(v => rankNames[v-1]).join('-')}`;
    } else {
        melhoresCartas = todosValores.map(item => item.carta);
        melhorMao = [100, ...todosValores.map(item => item.valor).sort((a,b) => b-a)];
        if (new Set(todosValores.map(v=>v.valor)).size !== todosValores.length) {
            nomeMao = 'Pair';
        } else {
            const highCard = rankNames[(todosValores[todosValores.length-1].valor)-1];
            nomeMao = `Draw (${highCard}-High)`;
        }
    }
    return { valor: melhorMao, nome: nomeMao, cartas: melhoresCartas };
}

function compararMaosRazz(maoA, maoB) {
    for (let i = 0; i < Math.min(maoA.length, maoB.length, 6); i++) {
        if (maoA[i] !== maoB[i]) {
            return maoA[i] - maoB[i]; 
        }
    }
    return 0;
}

function contarOutsMortos(minhaMao, todasCartasVisiveis) {
    const meusValores = new Set(minhaMao.map(c => CARD_VALUES[c.valor]));
    const cartasDesejadas = [1, 2, 3, 4, 5, 6, 7, 8]; 
    let penalidade = 0;

    const preciso = cartasDesejadas.filter(v => !meusValores.has(v));
    preciso.forEach(valor => {
        const mortas = todasCartasVisiveis.filter(c => CARD_VALUES[c.valor] === valor).length;
        if (mortas >= 1) penalidade += mortas * 5; 
        if (mortas >= 3) penalidade += 50; 
    });
    return penalidade;
}

function calcularProbabilidadeMonteCarlo(jogadorAlvo, gameState, numeroSimulacoes = 1500) {
    const oponentesAtivos = gameState.jogadores.filter(j => j.id !== jogadorAlvo.id && j.emJogo && !j.isEliminado);

    if (!jogadorAlvo.emJogo || oponentesAtivos.length === 0) {
        return 99;
    }

    const cartasConhecidas = new Set();
    gameState.jogadores.forEach(j => {
        j.mao.forEach(carta => {
            if (j.id === jogadorAlvo.id) {
                cartasConhecidas.add(`${carta.valor}${carta.naipe}`);
            } 
            else if (carta.isFaceUp) {
                cartasConhecidas.add(`${carta.valor}${carta.naipe}`);
            }
        });
    });

    const baralhoDesconhecido = [];
    for (const naipe of SUITS) {
        for (const valor of RANKS) {
            if (!cartasConhecidas.has(`${valor}${naipe}`)) {
                baralhoDesconhecido.push({ valor, naipe, id: Math.random() });
            }
        }
    }

    let vitorias = 0;
    
    for (let i = 0; i < numeroSimulacoes; i++) {
        const baralhoSimulado = [...baralhoDesconhecido];
        for (let k = baralhoSimulado.length - 1; k > 0; k--) {
            const l = Math.floor(Math.random() * (k + 1));
            [baralhoSimulado[k], baralhoSimulado[l]] = [baralhoSimulado[l], baralhoSimulado[k]];
        }

        const maoFinalJogadorAlvo = [...jogadorAlvo.mao];
        while (maoFinalJogadorAlvo.length < 7 && baralhoSimulado.length > 0) {
            maoFinalJogadorAlvo.push(baralhoSimulado.pop());
        }

        const maosFinaisOponentes = oponentesAtivos.map(oponente => {
            const maoCompleta = [...oponente.mao];
            while (maoCompleta.length < 7 && baralhoSimulado.length > 0) {
                maoCompleta.push(baralhoSimulado.pop());
            }
            return { ...oponente, maoFinal: maoCompleta };
        });

        const maoAvaliadaJogadorAlvo = avaliarMaoRazz(maoFinalJogadorAlvo);
        let jogadorAlvoVenceu = true;

        for (const oponente of maosFinaisOponentes) {
            const maoAvaliadaOponente = avaliarMaoRazz(oponente.maoFinal);
            if (compararMaosRazz(maoAvaliadaOponente.valor, maoAvaliadaJogadorAlvo.valor) < 0) {
                jogadorAlvoVenceu = false;
                break;
            }
        }
        
        if (jogadorAlvoVenceu) {
            vitorias++;
        }
    }
    const probabilidade = Math.round((vitorias / numeroSimulacoes) * 100);
    return Math.max(1, Math.min(99, probabilidade));
}

const poker = { criarBaralho, embaralharBaralho, compararCartasBringIn, avaliarMaoRazz, compararMaosRazz, contarOutsMortos, calcularProbabilidadeMonteCarlo };

const btnFold = document.getElementById('btn-fold');
const btnCheckCall = document.getElementById('btn-check-call');
const btnBetRaise = document.getElementById('btn-bet-raise');
const btnRestart = document.getElementById('btn-restart');
const poteEl = document.getElementById('pote');
const infoJogadorEl = document.getElementById('info-jogador');
const gameStatusEl = document.getElementById('game-status');
const tournamentInfoEl = document.getElementById('tournament-info');
const bestHandEl = document.getElementById('best-hand-display');
const winProbEl = document.getElementById('win-prob-display');
const placarEl = document.getElementById('placar-lista');
const placarContainer = document.getElementById('placar-torneio');
const placarToggle = document.getElementById('placar-toggle');

function togglePlacar() {
    placarContainer.classList.toggle('placar-aberto');
}

function criarOuAtualizarElemento(pai, id, classes, texto) {
    let el = document.getElementById(id);
    if (!el) {
        el = document.createElement('div');
        el.id = id;
        pai.appendChild(el);
    }
    el.className = classes;
    if (texto !== undefined) {
        el.textContent = texto;
    }
    return el;
}

function atualizarUI() {
    if (!gameState || !gameState.jogadores) return;

    if (gameState.potes && gameState.potes.length > 0) {
        let poteHtml = '';
        gameState.potes.forEach((pote, index) => {
            const nomePote = index === 0 ? 'Main' : `Side ${index}`;
            poteHtml += `<div class="pote-item">${nomePote}: $${pote.valor}</div>`;
        });
        poteEl.innerHTML = poteHtml;
    } else {
        const poteTotal = gameState.jogadores.reduce((acc, j) => acc + (j.apostaTotalNaMao || 0), 0);
        poteEl.innerHTML = `Total Pot: $${poteTotal}`;
    }

    for (const [index, jogador] of gameState.jogadores.entries()) {
        const jogadorContainer = document.getElementById(`jogador-${jogador.id}`);
        if(!jogadorContainer) continue;
        
        const classeBase = `jogador-pos pos-${jogador.id}`;

        if (jogador.isEliminado) {
            jogadorContainer.innerHTML = '';
            jogadorContainer.className = classeBase; 
            continue;
        }
        
        let classesAtuais = classeBase;
        if (gameState.torneioAtivo && gameState.jogadorAtual === index) classesAtuais += ' jogador-ativo';
        if (jogador.isGanhador) classesAtuais += ' ganhador';
        
        jogadorContainer.className = classesAtuais;
        
        const maoContainerId = `mao-jogador-${jogador.id}`;
        let maoContainer = document.getElementById(maoContainerId);
        if (!maoContainer) {
            maoContainer = document.createElement('div');
            maoContainer.id = maoContainerId;
            maoContainer.className = 'cartas-jogador';
            jogadorContainer.appendChild(maoContainer);
        }

        maoContainer.innerHTML = ''; 
        if (jogador.emJogo && jogador.mao) {
            jogador.mao.forEach(carta => {
                const cartaEl = document.createElement('div');
                cartaEl.className = 'carta';
                const mostrarCarta = carta.isFaceUp || jogador.isHuman || (gameState.showdownInfo && gameState.showdownInfo.participantes?.includes(jogador.id));
                if (mostrarCarta) {
                    cartaEl.textContent = carta.valor + carta.naipe;
                    if (['♥', '♦'].includes(carta.naipe)) cartaEl.classList.add('vermelha');
                    if (gameState.showdownInfo && gameState.showdownInfo.winningCards?.some(c => c.id === carta.id)) {
                        cartaEl.classList.add('winning-card');
                    }
                } else {
                    cartaEl.classList.add('virada');
                }
                maoContainer.appendChild(cartaEl);
            });
        }
        
        let status = '';
        if (!jogador.emJogo) status = ' [FOLD]';
        else if (jogador.allIn) status = ' [ALL-IN]';
        const infoText = `${jogador.nome} ($${jogador.saldo})${status}`;
        const infoEl = criarOuAtualizarElemento(jogadorContainer, `info-mesa-jogador-${jogador.id}`, 'info-jogador-mesa', infoText);

        const dealerId = `dealer-btn-${jogador.id}`;
        let dealerBtn = document.getElementById(dealerId);
        if (index === gameState.dealerButtonPos) {
            if (!dealerBtn) {
                dealerBtn = criarOuAtualizarElemento(infoEl, dealerId, 'dealer-button', 'D');
            }
        } else if (dealerBtn) {
            dealerBtn.remove();
        }

        const apostaId = `aposta-jogador-${jogador.id}`;
        let apostaEl = document.getElementById(apostaId);
        if (jogador.apostaNaRodada > 0) {
            apostaEl = criarOuAtualizarElemento(infoEl, apostaId, 'aposta-rodada', `$${jogador.apostaNaRodada}`);
        } else if (apostaEl) {
            apostaEl.remove();
        }
    }

    const jogadorHumano = gameState.jogadores.find(j => j.isHuman);
    
    if (jogadorHumano && jogadorHumano.isEliminado) {
        bestHandEl.textContent = 'Hand: --';
        winProbEl.textContent = 'ELIMINATED';
        ui.btnRestart.style.display = 'block'; 
        ui.habilitarAcoes(false);
    }
    else if (jogadorHumano && !jogadorHumano.isEliminado) {
        infoJogadorEl.textContent = `Your Stack: $${jogadorHumano.saldo}`;

        if (jogadorHumano.emJogo && jogadorHumano.mao.length >= 3) {
            const maoAvaliada = avaliarMaoRazz(jogadorHumano.mao);
            bestHandEl.textContent = `Hand: ${maoAvaliada.nome}`;
            
            if(gameState.faseDoJogo === 'AGUARDANDO_ACAO' || gameState.faseDoJogo === 'SHOWDOWN') {
                const probabilidade = calcularProbabilidadeMonteCarlo(jogadorHumano, gameState, 1000);
                winProbEl.textContent = `Win: ${probabilidade}%`;
            }
        } else {
            bestHandEl.textContent = 'Hand: --';
            winProbEl.textContent = 'Win: --%';
        }
        if (gameState.torneioAtivo) ui.btnRestart.style.display = 'none';
    }
    atualizarPlacar();
}

function atualizarPlacar() {
    if (!gameState || !gameState.jogadores) return;
    let htmlPlacar = '';
    const jogadoresOrdenados = [...gameState.jogadores].sort((a, b) => b.saldo - a.saldo);
    jogadoresOrdenados.forEach((jogador, index) => {
        let classes = '';
        if (jogador.isHuman) classes += ' placar-humano';
        if (jogador.isEliminado) classes += ' placar-eliminado';
        htmlPlacar += `
            <li class="${classes.trim()}">
                <span>${index + 1}.</span>
                <span class="placar-nome">${jogador.nome}</span>
                <span class="placar-saldo">$${jogador.saldo}</span>
            </li>
        `;
    });
    placarEl.innerHTML = htmlPlacar;
}

function atualizarDisplayInfoTorneio() {
    if (!gameState || gameState.nivelAtual === undefined) return;
    const nivelAtual = ESTRUTURA_ANTES[gameState.nivelAtual];
    if (!nivelAtual) return;

    const { ante, bringIn, smallBet, bigBet } = nivelAtual; 
    const minutes = Math.floor(gameState.tempoRestanteNivel / 60).toString().padStart(2, '0');
    const seconds = (gameState.tempoRestanteNivel % 60).toString().padStart(2, '0');
    
    tournamentInfoEl.textContent = `Ante ${ante} / Bring ${bringIn} | Bets ${smallBet}/${bigBet} | Next: ${minutes}:${seconds}`;
}

function habilitarAcoes(habilitar) {
    const jogadorHumano = gameState.jogadores.find(j => j.isHuman);
    if (!jogadorHumano || jogadorHumano.isEliminado || !jogadorHumano.emJogo || gameState.faseDoJogo !== 'AGUARDANDO_ACAO') {
        habilitar = false;
    }

    const valorPagar = gameState.apostaAtual - (jogadorHumano?.apostaNaRodada || 0);
    const capAtingido = gameState.raisesNestaRodada >= MAX_RAISES_PER_ROUND; 
    
    btnFold.disabled = !habilitar;
    btnCheckCall.disabled = !habilitar;
    btnBetRaise.disabled = !habilitar || jogadorHumano.saldo <= valorPagar || capAtingido;

    if (habilitar) {
        const nivelApostas = ESTRUTURA_ANTES[gameState.nivelAtual];
        const aposta = (gameState.rodada === 'third-street' || gameState.rodada === 'fourth-street') ? nivelApostas.smallBet : nivelApostas.bigBet;

        if (valorPagar <= 0) {
            btnCheckCall.textContent = 'Check';
            btnBetRaise.textContent = `Bet $${aposta}`;
        } else {
            btnCheckCall.textContent = `Call $${valorPagar}`;
            btnBetRaise.textContent = `Raise $${gameState.apostaAtual + aposta}`;
        }

        if (capAtingido) {
            btnBetRaise.textContent = 'Cap Reached';
        }
    }
}

const ui = { btnFold, btnCheckCall, btnBetRaise, btnRestart, poteEl, infoJogadorEl, gameStatusEl, tournamentInfoEl, bestHandEl, winProbEl, placarEl, placarContainer, placarToggle, togglePlacar, atualizarUI, atualizarPlacar, atualizarDisplayInfoTorneio, habilitarAcoes };

function getCartasVisiveisOponentes(jogadorId) {
    return gameState.jogadores
        .filter(j => j.id !== jogadorId && j.mao)
        .flatMap(j => j.mao.filter(c => c.isFaceUp));
}

function calcularPenalidadeBlockers(minhaMao, cartasVisiveisGerais) {
    const meusValores = new Set(minhaMao.map(c => CARD_VALUES[c.valor]));
    const cartasChave = [1, 2, 3, 4, 5, 6, 7]; 
    let penalidade = 0;

    const preciso = cartasChave.filter(v => !meusValores.has(v));
    preciso.forEach(valorNecessario => {
        const mortas = cartasVisiveisGerais.filter(c => CARD_VALUES[c.valor] === valorNecessario).length;
        if (mortas === 1) penalidade += 5;
        if (mortas === 2) penalidade += 15;
        if (mortas >= 3) penalidade += 40; 
    });
    return penalidade;
}

function estimarEquidade(jogador, oponentesAtivos, todasCartasVisiveis) {
    const minhaMaoAvaliada = avaliarMaoRazz(jogador.mao);
    
    let minhaForca = 0;
    const valores = minhaMaoAvaliada.valor;
    
    if (valores.length >= 5 && valores[0] < 20) {
        const highCard = valores[0]; 
        if (highCard <= 5) minhaForca = 100;       
        else if (highCard <= 6) minhaForca = 95;
        else if (highCard <= 7) minhaForca = 85;
        else if (highCard <= 8) minhaForca = 70;   
        else if (highCard <= 9) minhaForca = 50;
        else if (highCard <= 10) minhaForca = 30;
        else minhaForca = 10;
    } else { 
        const unicosBaixos = valores.filter(v => v <= 8).length;
        if (gameState.rodada === 'third-street' && unicosBaixos === 3) minhaForca = 90;
        else if (gameState.rodada === 'third-street' && unicosBaixos === 2) minhaForca = 60;
        else if (unicosBaixos === 4) minhaForca = 55; 
        else minhaForca = 20;
    }

    const penalidadeBlockers = calcularPenalidadeBlockers(jogador.mao, todasCartasVisiveis);
    minhaForca = Math.max(0, minhaForca - penalidadeBlockers);

    let somaEquidade = 0;
    
    oponentesAtivos.forEach(op => {
        const opVisiveis = op.mao.filter(c => c.isFaceUp);
        const opValores = opVisiveis.map(c => CARD_VALUES[c.valor]);
        
        let ameacaOponente = 50; 

        const baixasVisiveis = opValores.filter(v => v <= 8).length;
        ameacaOponente += (baixasVisiveis * 10);

        const temParVisivel = new Set(opValores).size !== opValores.length;
        const temCartaAlta = opValores.some(v => v >= 10); 

        if (temParVisivel) ameacaOponente -= 40; 
        if (temCartaAlta) ameacaOponente -= 20;

        if (gameState.ultimoAgressorId === op.id) ameacaOponente += 15;

        if (minhaForca > ameacaOponente + 10) somaEquidade += 0.80; 
        else if (minhaForca > ameacaOponente) somaEquidade += 0.60; 
        else if (minhaForca > ameacaOponente - 15) somaEquidade += 0.40; 
        else somaEquidade += 0.15; 
    });

    return somaEquidade / oponentesAtivos.length;
}

function getAcaoIA(processarAcao) {
    const jogador = gameState.jogadores[gameState.jogadorAtual];
    if (jogador.allIn) {
        processarAcao(ACTIONS.CALL);
        return;
    }

    const personality = { ...jogador.personality };
    const oponentesAtivos = gameState.jogadores.filter(j => j.id !== jogador.id && j.emJogo && !j.isEliminado);
    const jogadorHumano = gameState.jogadores.find(j => j.isHuman);

    const todasCartasVisiveis = getCartasVisiveisOponentes(jogador.id);
    const capAtingido = gameState.raisesNestaRodada >= MAX_RAISES_PER_ROUND;
    
    const custoParaPagar = gameState.apostaAtual - jogador.apostaNaRodada;
    const poteTotal = gameState.potes.reduce((sum, p) => sum + p.valor, 0) 
                    + gameState.jogadores.reduce((sum, j) => sum + j.apostaNaRodada, 0);
    
    const potOdds = custoParaPagar > 0 ? custoParaPagar / (poteTotal + custoParaPagar) : 0;
    const equidade = estimarEquidade(jogador, oponentesAtivos, todasCartasVisiveis);

    if (jogadorHumano && jogadorHumano.stats && jogadorHumano.stats.acoesTotais > 15) {
        const foldRate = jogadorHumano.stats.folds / jogadorHumano.stats.acoesTotais;
        if (foldRate > 0.60) {
            personality.frequenciaDeBluff += 0.30;
            personality.agressividade += 0.2;
        }
        else if (foldRate < 0.20) {
            personality.frequenciaDeBluff = 0;
            personality.limiarRaise -= 10; 
        }
    }

    const equidadePercebida = equidade * (1 + (personality.agressividade - 0.5) * 0.3);
    const isEVPositivo = equidadePercebida > potOdds;
    
    const meuBoard = jogador.mao.filter(c => c.isFaceUp).map(c => CARD_VALUES[c.valor]);
    const boardAssustador = meuBoard.length > 0 && !meuBoard.some(v => v > 8) && new Set(meuBoard).size === meuBoard.length;
    const bonusFoldEquity = boardAssustador ? 0.15 : 0;

    if (gameState.rodada === 'third-street') {
        const minhaUpCard = CARD_VALUES[jogador.mao.find(c => c.isFaceUp).valor];
        const menorUpCardMesa = Math.min(...oponentesAtivos.map(op => {
            const c = op.mao.find(x => x.isFaceUp);
            return c ? CARD_VALUES[c.valor] : 99;
        }));

        if (minhaUpCard < menorUpCardMesa && !capAtingido) {
            if (Math.random() < 0.85) { processarAcao(ACTIONS.RAISE); return; }
        }
        
        if (custoParaPagar <= gameState.apostaAtual * 1.5) { 
            if (minhaUpCard <= 9 || equidade > 0.4) { processarAcao(ACTIONS.CALL); return; }
        }
    }

    const chanceBlefe = Math.random() < (personality.frequenciaDeBluff + bonusFoldEquity);
    const valorMuitoForte = equidadePercebida > 0.75; 
    
    if (!capAtingido && (valorMuitoForte || (chanceBlefe && boardAssustador))) {
        if (valorMuitoForte && Math.random() < 0.10) {
            processarAcao(ACTIONS.CALL);
            return;
        }
        processarAcao(ACTIONS.RAISE);
        return;
    }

    if (custoParaPagar > 0) {
        if (isEVPositivo || (equidadePercebida + personality.tolerancia * 0.1) > potOdds) {
            processarAcao(ACTIONS.CALL);
        } else {
            if (potOdds < 0.10 && equidade > 0.15) {
                processarAcao(ACTIONS.CALL); 
            } else {
                processarAcao(ACTIONS.FOLD);
            }
        }
    } 
    else {
        if (equidadePercebida > 0.6 && Math.random() < personality.agressividade) {
            processarAcao(ACTIONS.RAISE); 
        } else {
            processarAcao(ACTIONS.CALL); 
        }
    }
}

function processarAcao(acao) {
    const jogador = gameState.jogadores[gameState.jogadorAtual];
    const valorPagar = gameState.apostaAtual - jogador.apostaNaRodada;
    const nivelApostas = config.ESTRUTURA_ANTES[gameState.nivelAtual];
    const aposta = (gameState.rodada === 'third-street' || gameState.rodada === 'fourth-street') ? nivelApostas.smallBet : nivelApostas.bigBet;
    
    gameState.acoesNestaRodada++;
    
    if (jogador.isHuman && jogador.stats) {
        jogador.stats.acoesTotais++;
        if (acao === config.ACTIONS.FOLD) jogador.stats.folds++;
        if (acao === config.ACTIONS.CALL) jogador.stats.calls++;
        if (acao === config.ACTIONS.RAISE) jogador.stats.raises++;
    }

    switch (acao) {
        case config.ACTIONS.FOLD:
            stateManager.setJogadorEmJogo(jogador.id, false);
            ui.gameStatusEl.textContent = `${jogador.nome} folds.`;
            break;
        case config.ACTIONS.CALL:
            const valorCall = Math.min(jogador.saldo, valorPagar);
            if (valorCall > 0) {
                stateManager.subtrairSaldo(jogador.id, valorCall);
                stateManager.adicionarApostaNaRodada(jogador.id, valorCall);
                jogador.apostaTotalNaMao += valorCall;
                ui.gameStatusEl.textContent = `${jogador.nome} calls $${valorCall}.`;
            } else {
                ui.gameStatusEl.textContent = `${jogador.nome} checks.`;
            }
            break;
        case config.ACTIONS.RAISE:
            const foiUmBet = gameState.apostaAtual === 0;
            const valorRaiseTotal = gameState.apostaAtual + aposta;
            const valorRaise = valorRaiseTotal - jogador.apostaNaRodada;
            const valorApostado = Math.min(jogador.saldo, valorRaise);
            
            stateManager.subtrairSaldo(jogador.id, valorApostado);
            stateManager.adicionarApostaNaRodada(jogador.id, valorApostado);
            jogador.apostaTotalNaMao += valorApostado;
            stateManager.setApostaAtual(jogador.apostaNaRodada);
            stateManager.setUltimoAgressorId(jogador.id);
            stateManager.incrementarRaisesNestaRodada();
            gameState.acoesNestaRodada = 1; 
            ui.gameStatusEl.textContent = `${jogador.nome} ${foiUmBet ? 'bets' : 'raises to'} $${gameState.apostaAtual}.`;
            break;
    }
    
    if (jogador.saldo === 0 && jogador.emJogo) {
        stateManager.setJogadorAllIn(jogador.id, true);
    }
}

const DELAY_ENTRE_ACOES = 800;
const DELAY_FIM_DE_MAO = 4000;

async function iniciarNovaMao() {
    stateManager.setFaseDoJogo('PAUSADO');
    stateManager.setShowdownInfo(null);
    ui.gameStatusEl.textContent = "Starting new hand...";

    const jogadoresNaoEliminados = gameState.jogadores.filter(j => !j.isEliminado);
    if (jogadoresNaoEliminados.length <= 1) {
        stateManager.setFaseDoJogo('FIM_DO_TORNEIO');
        return;
    }

    gameState.jogadores.forEach(j => {
        j.apostaTotalNaMao = 0;
        if (!j.isEliminado) {
            j.emJogo = true;
            j.mao = [];
            j.apostaNaRodada = 0;
            j.allIn = false;
            j.isGanhador = false;
        }
    });

    stateManager.setPotes([]);
    stateManager.setApostaAtual(0);
    
    let novoDealerPos = (gameState.dealerButtonPos + 1) % gameState.jogadores.length;
    while (gameState.jogadores[novoDealerPos].isEliminado) {
        novoDealerPos = (novoDealerPos + 1) % gameState.jogadores.length;
    }
    stateManager.setDealerButtonPos(novoDealerPos);

    const baralho = poker.criarBaralho();
    poker.embaralharBaralho(baralho);
    stateManager.setBaralho(baralho);
    ui.atualizarUI();
    await new Promise(r => setTimeout(r, DELAY_ENTRE_ACOES));

    const ante = config.ESTRUTURA_ANTES[gameState.nivelAtual].ante;
    if (ante > 0) {
        ui.gameStatusEl.textContent = `Collecting Antes ($${ante})...`;
        for (const jogador of jogadoresNaoEliminados) {
            const valorPago = Math.min(jogador.saldo, ante);
            stateManager.subtrairSaldo(jogador.id, valorPago);
            jogador.apostaTotalNaMao += valorPago;
        }
        ui.atualizarUI();
        await new Promise(r => setTimeout(r, DELAY_ENTRE_ACOES));
    }
    
    gameState.poteInicialDaMao = 0; 
    stateManager.setRodada('third-street');
    stateManager.setFaseDoJogo('DISTRIBUINDO_CARTAS');
}

async function distribuirCartasDaRodada() {
    stateManager.setFaseDoJogo('PAUSADO');
    const rodada = gameState.rodada;
    ui.gameStatusEl.textContent = `Dealing cards (${rodada})...`;

    if (rodada === 'third-street') {
        for (let i = 0; i < 3; i++) {
            for (const j of gameState.jogadores) {
                if (!j.isEliminado && j.emJogo) {
                    if(gameState.baralho.length === 0) break;
                    const carta = stateManager.removerCartaDoBaralho();
                    carta.isFaceUp = (i === 2);
                    stateManager.adicionarCartaNaMao(j.id, carta);
                }
            }
        }
    } 
    else if (rodada === 'seventh-street') {
        const jogadoresAtivos = gameState.jogadores.filter(j => j.emJogo && !j.isEliminado);
        const cartasNecessarias = jogadoresAtivos.length;

        if (gameState.baralho.length < cartasNecessarias) {
            ui.gameStatusEl.textContent = "Deck depleted! Community card on table.";
            const cartaComunitaria = stateManager.removerCartaDoBaralho();
            if(cartaComunitaria) {
                cartaComunitaria.isFaceUp = true; 
                jogadoresAtivos.forEach(j => {
                    stateManager.adicionarCartaNaMao(j.id, { ...cartaComunitaria });
                });
            }
        } else {
            for (const j of gameState.jogadores) {
                if (j.emJogo && !j.isEliminado) {
                    if(gameState.baralho.length === 0) break;
                    const carta = stateManager.removerCartaDoBaralho();
                    carta.isFaceUp = false; 
                    stateManager.adicionarCartaNaMao(j.id, carta);
                }
            }
        }
    } 
    else {
        for (const j of gameState.jogadores) {
            if (j.emJogo && !j.isEliminado) {

                if(gameState.baralho.length === 0) break;
                const carta = stateManager.removerCartaDoBaralho();
                carta.isFaceUp = true;
                stateManager.adicionarCartaNaMao(j.id, carta);
            }
        }
    }
    
    ui.atualizarUI();
    await new Promise(r => setTimeout(r, DELAY_ENTRE_ACOES));

    const jogadoresNaMao = gameState.jogadores.filter(j => j.emJogo && !j.isEliminado);
    const jogadoresQuePodemApostar = jogadoresNaMao.filter(j => !j.allIn);

    if (jogadoresQuePodemApostar.length < 2 && jogadoresNaMao.length > 1) {
        stateManager.setFaseDoJogo('FINALIZANDO_RODADA');
    } else {
        stateManager.setFaseDoJogo('INICIANDO_RODADA_DE_APOSTAS');
    }
}

function iniciarRodadaDeApostas() {
    stateManager.resetarRaisesNestaRodada();
    stateManager.setApostaAtual(0);
    stateManager.setUltimoAgressorId(null);
    gameState.acoesNestaRodada = 0;
    
    gameState.jogadores.forEach(j => stateManager.resetarApostaNaRodada(j.id));
    
    const jogadoresAtivos = gameState.jogadores.filter(j => j.emJogo && !j.isEliminado);
    if(jogadoresAtivos.length === 0) {
        stateManager.setFaseDoJogo('FINALIZANDO_RODADA');
        return;
    }
    
    let primeiroAJogarIdx = -1;

    if (gameState.rodada === 'third-street') {
        let piorJogador = null;
        let piorCarta = null;

        jogadoresAtivos.forEach(j => {
            const cartaVisivel = j.mao.find(c => c.isFaceUp);
            if(cartaVisivel) {
                if (!piorCarta || poker.compararCartasBringIn(cartaVisivel, piorCarta) > 0) {
                    piorCarta = cartaVisivel;
                    piorJogador = j;
                }
            }
        });
        
        primeiroAJogarIdx = gameState.jogadores.indexOf(piorJogador);
        stateManager.setJogadorAtual(primeiroAJogarIdx);

        const jogadorBringIn = gameState.jogadores[primeiroAJogarIdx];
        const nivelAtual = config.ESTRUTURA_ANTES[gameState.nivelAtual];
        const valorBringIn = Math.min(jogadorBringIn.saldo, nivelAtual.bringIn);

        stateManager.subtrairSaldo(jogadorBringIn.id, valorBringIn);
        stateManager.adicionarApostaNaRodada(jogadorBringIn.id, valorBringIn);
        jogadorBringIn.apostaTotalNaMao += valorBringIn;
        stateManager.setApostaAtual(valorBringIn);

        ui.gameStatusEl.textContent = `${jogadorBringIn.nome} brings it in for $${valorBringIn} (${piorCarta.valor}${piorCarta.naipe}).`;
        
        let proximoIndex = primeiroAJogarIdx;
        do {
            proximoIndex = (proximoIndex + 1) % gameState.jogadores.length;
        } while (!gameState.jogadores[proximoIndex].emJogo || gameState.jogadores[proximoIndex].isEliminado || gameState.jogadores[proximoIndex].allIn);

        stateManager.setJogadorAtual(proximoIndex);
        stateManager.setUltimoAgressorId(jogadorBringIn.id); 
        stateManager.setFaseDoJogo('AGUARDANDO_ACAO');

    } else { 
        let melhorMao = { valor: [99, 99, 99, 99, 99], index: -1 };
        jogadoresAtivos.forEach(j => {
            const cartasVisiveis = j.mao.filter(c => c.isFaceUp);
            const maoAvaliada = poker.avaliarMaoRazz(cartasVisiveis, true);
            if (poker.compararMaosRazz(maoAvaliada.valor, melhorMao.valor) < 0) {
                melhorMao = { valor: maoAvaliada.valor, index: gameState.jogadores.indexOf(j) };
            }
        });
        primeiroAJogarIdx = melhorMao.index;
        
        let tentativas = 0;
        while ((gameState.jogadores[primeiroAJogarIdx].allIn || !gameState.jogadores[primeiroAJogarIdx].emJogo) && tentativas < 10) {
            primeiroAJogarIdx = (primeiroAJogarIdx + 1) % gameState.jogadores.length;
            tentativas++;
        }

        stateManager.setJogadorAtual(primeiroAJogarIdx);
        stateManager.setFaseDoJogo('AGUARDANDO_ACAO');
    }
}

function avaliarRodada() {
    const jogadoresNaMao = gameState.jogadores.filter(j => j.emJogo && !j.isEliminado);
    if (jogadoresNaMao.length <= 1) {
        stateManager.setFaseDoJogo('FINALIZANDO_RODADA');
        return;
    }
    
    const jogadoresQuePodemApostar = jogadoresNaMao.filter(j => !j.allIn);
    
    if (jogadoresQuePodemApostar.length === 0) {
        stateManager.setFaseDoJogo('FINALIZANDO_RODADA');
        return;
    }
    
    const todosIguais = jogadoresQuePodemApostar.every(j => j.apostaNaRodada === gameState.apostaAtual);
    const rodadaTerminou = (gameState.ultimoAgressorId !== null && todosIguais) || 
                        (gameState.ultimoAgressorId === null && gameState.acoesNestaRodada >= jogadoresQuePodemApostar.length);
                        
    if (rodadaTerminou) {
        stateManager.setFaseDoJogo('FINALIZANDO_RODADA');
    } else {
        let proximoIndex = gameState.jogadorAtual;
        let safetyCheck = 0; 
        const totalJogadores = gameState.jogadores.length;

        do {
            proximoIndex = (proximoIndex + 1) % totalJogadores;
            safetyCheck++;
            if (safetyCheck > totalJogadores + 2) {
                stateManager.setFaseDoJogo('FINALIZANDO_RODADA');
                return;
            }
        } while (!gameState.jogadores[proximoIndex].emJogo || 
                  gameState.jogadores[proximoIndex].isEliminado || 
                  gameState.jogadores[proximoIndex].allIn)
        
        stateManager.setJogadorAtual(proximoIndex);
        stateManager.setFaseDoJogo('AGUARDANDO_ACAO');
    }
}

async function finalizarRodada() {
    stateManager.setFaseDoJogo('PAUSADO');
    
    gameState.jogadores.forEach(j => {
        stateManager.resetarApostaNaRodada(j.id);
    });

    const jogadoresNaMao = gameState.jogadores.filter(j => j.emJogo && !j.isEliminado);
    const jogadoresQuePodemApostar = jogadoresNaMao.filter(j => !j.allIn);

    if (jogadoresNaMao.length > 1 && jogadoresQuePodemApostar.length < 2) {
        if (gameState.rodada === 'seventh-street') {
            stateManager.setFaseDoJogo('SHOWDOWN');
        } else {
            const proximaRodadaMap = {
                'third-street': 'fourth-street', 'fourth-street': 'fifth-street',
                'fifth-street': 'sixth-street', 'sixth-street': 'seventh-street',
            };
            stateManager.setRodada(proximaRodadaMap[gameState.rodada]);
            stateManager.setFaseDoJogo('DISTRIBUINDO_CARTAS');
        }
        return;
    }
    
    if (jogadoresNaMao.length <= 1) {
        stateManager.setFaseDoJogo('SHOWDOWN');
        return;
    }

    const proximaRodada = {
        'third-street': 'fourth-street', 'fourth-street': 'fifth-street',
        'fifth-street': 'sixth-street', 'sixth-street': 'seventh-street',
        'seventh-street': 'SHOWDOWN'
    };
    
    const novaFase = proximaRodada[gameState.rodada];
    if (novaFase === 'SHOWDOWN') {
        stateManager.setFaseDoJogo('SHOWDOWN');
    } else {
        stateManager.setRodada(novaFase);
        stateManager.setFaseDoJogo('DISTRIBUINDO_CARTAS');
    }
}

async function realizarShowdown() {
    stateManager.setFaseDoJogo('PAUSADO');
    ui.gameStatusEl.textContent = "Showdown! Calculating pots...";

    const potes = [];
    const contribuidores = gameState.jogadores
        .filter(j => j.apostaTotalNaMao > 0)
        .sort((a, b) => a.apostaTotalNaMao - b.apostaTotalNaMao);

    if (contribuidores.length > 0) {
        let ultimoNivelDeAposta = 0;
        
        while(contribuidores.some(c => c.apostaTotalNaMao > ultimoNivelDeAposta)) {
            const nivelAtualAllIn = contribuidores.find(c => c.apostaTotalNaMao > ultimoNivelDeAposta)?.apostaTotalNaMao || 0;
            const pote = { valor: 0, elegiveis: [] };
            
            contribuidores.forEach(jogador => {
                if (jogador.apostaTotalNaMao > ultimoNivelDeAposta) {
                    const contribuicao = Math.min(jogador.apostaTotalNaMao, nivelAtualAllIn) - ultimoNivelDeAposta;
                    pote.valor += contribuicao;
                    if(jogador.emJogo) {
                        pote.elegiveis.push(jogador.id);
                    }
                }
            });
            
            if(pote.valor > 0) potes.push(pote);
            ultimoNivelDeAposta = nivelAtualAllIn;
        }
    } else {
        const jogadoresNaMao = gameState.jogadores.filter(j => j.emJogo && !j.isEliminado);
        let valorPote = 0;
        jogadoresNaMao.forEach(j => valorPote += j.apostaTotalNaMao);
        if(valorPote > 0) {
            potes.push({ valor: valorPote, elegiveis: jogadoresNaMao.map(j => j.id) });
        }
    }
    
    stateManager.setPotes(potes);
    ui.atualizarUI();
    await new Promise(r => setTimeout(r, DELAY_ENTRE_ACOES * 2));
    
    for (const [index, pote] of potes.entries()) {
        const nomePote = index === 0 ? "Main Pot" : `Side Pot ${index}`;
        ui.gameStatusEl.textContent = `Tallying ${nomePote}...`;
        
        let melhorMaoInfo = null;
        let vencedores = [];
        const jogadoresElegiveis = gameState.jogadores.filter(j => pote.elegiveis.includes(j.id) && j.emJogo);
        
        if (jogadoresElegiveis.length === 1) {
            vencedores = jogadoresElegiveis;
            melhorMaoInfo = poker.avaliarMaoRazz(vencedores[0].mao);
        } else if (jogadoresElegiveis.length > 1) {
            for (const jogador of jogadoresElegiveis) {
                jogador.maoAvaliada = poker.avaliarMaoRazz(jogador.mao);
                if (!melhorMaoInfo || poker.compararMaosRazz(jogador.maoAvaliada.valor, melhorMaoInfo.valor) < 0) {
                    melhorMaoInfo = jogador.maoAvaliada;
                    vencedores = [jogador];
                } else if (poker.compararMaosRazz(jogador.maoAvaliada.valor, melhorMaoInfo.valor) === 0) {
                    vencedores.push(jogador);
                }
            }
        }
        
        if (vencedores.length > 0) {
            const poteDividido = Math.floor(pote.valor / vencedores.length);
            vencedores.forEach(v => {
                stateManager.adicionarSaldo(v.id, poteDividido);
                stateManager.setJogadorGanhador(v.id, true);
            });
            
            const nomesVencedores = vencedores.map(v => v.nome).join(' and ');
            ui.gameStatusEl.textContent = `${nomesVencedores} wins the ${nomePote} ($${pote.valor})!`;
            
            const jogadoresShowdown = gameState.jogadores.filter(j => j.emJogo && !j.isEliminado);
            stateManager.setShowdownInfo({ winningHand: melhorMaoInfo?.nome, winningCards: melhorMaoInfo?.cartas, participantes: jogadoresShowdown.map(j => j.id) });
            ui.atualizarUI();
            await new Promise(r => setTimeout(r, DELAY_ENTRE_ACOES * 2));
        }
    }

    gameState.jogadores.forEach(j => {
        if (j.saldo <= 0 && !j.isEliminado) {
            stateManager.setJogadorEliminado(j.id, true);
        }
    });

    stateManager.setFaseDoJogo('FIM_DA_MAO');
}

async function aguardarProximaMao() {
    stateManager.setFaseDoJogo('PAUSADO');
    await new Promise(r => setTimeout(r, DELAY_FIM_DE_MAO));
    stateManager.setFaseDoJogo('INICIANDO_MAO');
}

const flow = { iniciarNovaMao, distribuirCartasDaRodada, iniciarRodadaDeApostas, avaliarRodada, finalizarRodada, realizarShowdown, aguardarProximaMao };

function iniciarTorneio() {
    if (gameInterval) clearInterval(gameInterval);
    if (gameState.levelTimer) clearInterval(gameState.levelTimer);

    for (let i = 1; i <= 8; i++) {
        const el = document.getElementById(`jogador-${i}`);
        if (el) {
            el.innerHTML = '';
            el.className = `jogador-pos pos-${i}`;
        }
    }

    const nomesIA = [...config.AI_NAMES].sort(() => 0.5 - Math.random());
    const personalidades = [config.AI_PERSONALITIES.ROCHA, config.AI_PERSONALITIES.MANIACO, ...Array(5).fill(config.AI_PERSONALITIES.PADRAO)];
    personalidades.sort(() => 0.5 - Math.random());
    
    const jogadores = [
        { 
            id: 1, 
            nome: "You", 
            saldo: config.TORNEIO_STACK_INICIAL, 
            isHuman: true,
            stats: { folds: 0, calls: 0, raises: 0, acoesTotais: 0 } 
        }
    ];

    for (let i = 0; i < config.NUM_JOGADORES - 1; i++) {
        jogadores.push({ 
            id: i + 2, 
            nome: nomesIA[i], 
            saldo: config.TORNEIO_STACK_INICIAL, 
            isHuman: false, 
            personality: personalidades[i] 
        });
    }

    setGameState({
        jogadores, baralho: [], potes: [], rodada: '', jogadorAtual: 0, apostaAtual: 0, dealerButtonPos: Math.floor(Math.random() * jogadores.length), ultimoAgressorId: null, raisesNestaRodada: 0, torneioAtivo: true, nivelAtual: 0, tempoRestanteNivel: config.NIVEL_INTERVALO_SEGUNDOS, showdownInfo: null, acoesNestaRodada: 0, faseDoJogo: 'INICIANDO_MAO', poteTotal: 0
    });

    iniciarTimerNivel();
    ui.btnRestart.style.display = 'none';
    ui.gameStatusEl.textContent = "Tournament Started!";
}

function iniciarTimerNivel() {
    const levelTimer = setInterval(() => {
        if (!gameState.torneioAtivo) {
            clearInterval(levelTimer);
            return;
        }
        gameState.tempoRestanteNivel--;
        if (gameState.tempoRestanteNivel <= 0) {
            if (gameState.nivelAtual < config.ESTRUTURA_ANTES.length - 1) {
                gameState.nivelAtual++;
                gameState.tempoRestanteNivel = config.NIVEL_INTERVALO_SEGUNDOS;
                ui.gameStatusEl.textContent = `Betting limits increased to ${config.ESTRUTURA_ANTES[gameState.nivelAtual].smallBet}/${config.ESTRUTURA_ANTES[gameState.nivelAtual].bigBet}!`;
            } else {
                clearInterval(levelTimer);
            }
        }
        ui.atualizarDisplayInfoTorneio();
    }, 1000);
    setGameState({...gameState, levelTimer});
}

function finalizarTorneio(vencedor) {
    stateManager.setFaseDoJogo('FIM_DO_TORNEIO');
    gameState.torneioAtivo = false;
    if (vencedor) {
        ui.gameStatusEl.textContent = `Tournament over! ${vencedor.nome} is the champion!`;
        stateManager.setJogadorGanhador(vencedor.id, true);
    } else {
        ui.gameStatusEl.textContent = `Tournament over!`;
    }
    ui.habilitarAcoes(false);
    ui.btnRestart.style.display = 'block';
    ui.atualizarUI();
}

const tournament = { iniciarTorneio, finalizarTorneio };

const GAME_LOOP_INTERVAL = 200;
const DELAY_IA_ACAO = 1000;

document.addEventListener('DOMContentLoaded', () => {
    setupUIListeners();
    iniciarNovoJogo();
});

function setupUIListeners() {
    ui.btnRestart.addEventListener('click', iniciarNovoJogo);
    ui.btnFold.addEventListener('click', () => processarAcaoHumano(config.ACTIONS.FOLD));
    ui.btnCheckCall.addEventListener('click', () => processarAcaoHumano(config.ACTIONS.CALL));
    ui.btnBetRaise.addEventListener('click', () => processarAcaoHumano(config.ACTIONS.RAISE));
    ui.placarToggle.addEventListener('click', ui.togglePlacar);
}

let isGameLoopRunning = false;

function iniciarNovoJogo() {
    gameState.torneioAtivo = false; 
    
    if (loopTimeout) clearTimeout(loopTimeout); 
    if (gameInterval) clearInterval(gameInterval);
    if (gameState.levelTimer) clearInterval(gameState.levelTimer);

    isGameLoopRunning = false;

    setTimeout(() => {
        tournament.iniciarTorneio();
        if (!isGameLoopRunning) {
            isGameLoopRunning = true;
            gameLoop();
        }
    }, 100);
}

async function gameLoop() {
    if (!gameState.torneioAtivo) {
        isGameLoopRunning = false;
        return;
    }
    
    if (gameState.faseDoJogo !== 'PAUSADO') {
        switch (gameState.faseDoJogo) {
            case 'INICIANDO_MAO':
                await flow.iniciarNovaMao();
                break;
            case 'DISTRIBUINDO_CARTAS':
                await flow.distribuirCartasDaRodada();
                break;
            case 'INICIANDO_RODADA_DE_APOSTAS':
                flow.iniciarRodadaDeApostas();
                break;
            case 'AGUARDANDO_ACAO':
                ui.habilitarAcoes(true);
                await verificarTurnoIA(); 
                break;
            case 'AVALIAR_RODADA':
                flow.avaliarRodada();
                break;
            case 'FINALIZANDO_RODADA':
                await flow.finalizarRodada();
                break;
            case 'SHOWDOWN':
                await flow.realizarShowdown();
                break;
            case 'FIM_DA_MAO':
                await flow.aguardarProximaMao();
                break;
            case 'FIM_DO_TORNEIO':
                const vencedor = gameState.jogadores.find(j => !j.isEliminado);
                tournament.finalizarTorneio(vencedor);
                break;
        }
    }

    ui.atualizarUI();
    if (gameState.torneioAtivo) {
        loopTimeout = setTimeout(gameLoop, GAME_LOOP_INTERVAL);
    }
}

function processarAcaoHumano(acao) {
    if (ui.btnCheckCall.disabled || gameState.faseDoJogo !== 'AGUARDANDO_ACAO') return;
    ui.habilitarAcoes(false);
    processarAcao(acao);
    stateManager.setFaseDoJogo('AVALIAR_RODADA');
}

function verificarTurnoIA() {
    return new Promise(resolve => {
        const jogador = gameState.jogadores[gameState.jogadorAtual];
        if (jogador && !jogador.isHuman && jogador.emJogo && !jogador.allIn) {
            stateManager.setFaseDoJogo('PAUSADO');
            ui.gameStatusEl.textContent = `${jogador.nome} thinking...`;
            setTimeout(() => {
                getAcaoIA(acao => {
                    processarAcao(acao);
                    stateManager.setFaseDoJogo('AVALIAR_RODADA');
                    resolve();
                });
            }, DELAY_IA_ACAO);
        } else {
            resolve();
        }
    });
}

/* ==============================================================
   PWA & Service Worker Registration / Install Logic
============================================================== */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then(registration => {
            console.log('SW registered successfully.');
        }).catch(error => {
            console.log('SW registration failed:', error);
        });
    });
}

let deferredPrompt;
const installBtn = document.getElementById('pwa-install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
    // Evita o prompt padrão
    e.preventDefault();
    // Salva o evento para acionar mais tarde
    deferredPrompt = e;
    
    // Atualiza a UI notificando o usuário que pode ser instalado
    installBtn.style.display = 'block';
});

installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
        // Mostra o prompt de instalação
        deferredPrompt.prompt();
        // Espera pela escolha do usuário
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            console.log('PWA instalado com sucesso.');
            // Oculta o botão se instalado
            installBtn.style.display = 'none';
        }
        deferredPrompt = null;
    } else {
        alert("O jogo já está instalado ou seu navegador não suporta a instalação nativa no momento.");
    }
});