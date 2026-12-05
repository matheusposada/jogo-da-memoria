const personagens = [
    { nome: "Ronaldo",   srcAux: "personagensJogo/ronaldo.jpg",    alt: "ronaldo"   },
    { nome: "Cassio",    srcAux: "personagensJogo/cassio.jpg",     alt: "cassio"    },
    { nome: "Paulinho",  srcAux: "personagensJogo/paulinho.jpeg",  alt: "paulinho"  },
    { nome: "Ralf",      srcAux: "personagensJogo/ralf.jpg",       alt: "ralf"      },
    { nome: "Sheik",     srcAux: "personagensJogo/sheik.jpeg",     alt: "sheik"     },
    { nome: "Romarinho", srcAux: "personagensJogo/romarinho.jpg",  alt: "romarinho" },
    { nome: "Socrates",  srcAux: "personagensJogo/socrates.jpg",   alt: "socrates"  },
    { nome: "Rivellino", srcAux: "personagensJogo/rivellino.jpg",  alt: "rivellino" },
    { nome: "Romero",    srcAux: "personagensJogo/romero.jpg",     alt: "romero"    },
    { nome: "Reinato",   srcAux: "personagensJogo/reinato.webp",   alt: "reinato"   },
    { nome: "Danilo",    srcAux: "personagensJogo/danilo.jpg",     alt: "danilo"    },
    { nome: "Tevez",     srcAux: "personagensJogo/tevez.jpg",      alt: "tevez"     },
    { nome: "Dentinho",  srcAux: "personagensJogo/dentinho.jpg",   alt: "dentinho"  },
    { nome: "Memphis",   srcAux: "personagensJogo/memphis.jpg",    alt: "memphis"   },
];

const NIVEIS = {
    facil:      { pares: 4,  label: "Facil",      cols: 4 },
    medio:      { pares: 5,  label: "Medio",      cols: 4 },
    dificil:    { pares: 6,  label: "Dificil",    cols: 4 },
    impossivel: { pares: 14, label: "Impossivel", cols: 7 },
};


let nivelAtual       = "facil";
let totalPares       = NIVEIS[nivelAtual].pares;
let cartasViradas    = [];
let paresEncontrados = 0;
let tentativas       = 0;
let bloqueado        = false;


const container    = document.getElementById("container");
const contadorEl   = document.getElementById("contador");
const paresEl      = document.getElementById("pares");
const recordeEl    = document.getElementById("recorde");
const partidasEl   = document.getElementById("partidas");
const mensagemEl   = document.getElementById("mensagem");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnsNivel    = document.querySelectorAll(".btn-nivel");
const nivelLabel   = document.getElementById("nivel-label");


btnsNivel.forEach(btn => {
    btn.addEventListener("click", () => {
        btnsNivel.forEach(b => b.classList.remove("ativo"));
        btn.classList.add("ativo");
        nivelAtual = btn.dataset.nivel;
        criarTabuleiro();
    });
});


function chave(tipo) { return `jdm_${tipo}_${nivelAtual}`; }

function carregarStats() {
    return {
        partidas: parseInt(localStorage.getItem(chave("partidas")) || "0"),
        recorde:  parseInt(localStorage.getItem(chave("recorde"))  || "0"),
    };
}

function salvarStats(tent) {
    const stats = carregarStats();
    stats.partidas++;
    if (stats.recorde === 0 || tent < stats.recorde) stats.recorde = tent;
    localStorage.setItem(chave("partidas"), stats.partidas);
    localStorage.setItem(chave("recorde"),  stats.recorde);
    return stats;
}

function atualizarPlacar() {
    const stats = carregarStats();
    contadorEl.textContent = tentativas;
    paresEl.textContent    = `${paresEncontrados}/${totalPares}`;
    partidasEl.textContent = stats.partidas;
    recordeEl.textContent  = stats.recorde > 0 ? stats.recorde : "-";
    nivelLabel.textContent = NIVEIS[nivelAtual].label;
}


function sortearPersonagens(n) {
    return [...personagens].sort(() => Math.random() - 0.5).slice(0, n);
}


function embaralhar(arr) {
    return [...arr, ...arr]
        .map(p => ({ ...p, uid: Math.random() }))
        .sort(() => Math.random() - 0.5);
}


function criarCartaEl(personagem) {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.nome = personagem.nome;

    const flip = document.createElement("div");
    flip.classList.add("card-flip");

    /* Frente */
    const frente = document.createElement("div");
    frente.classList.add("card-frente");

    const img = document.createElement("img");
    img.src = personagem.srcAux;
    img.alt = personagem.alt;

    const nomeEl = document.createElement("span");
    nomeEl.classList.add("card-nome");
    nomeEl.textContent = personagem.nome;

    frente.appendChild(img);
    frente.appendChild(nomeEl);

    
    const verso = document.createElement("div");
    verso.classList.add("card-verso");

    flip.appendChild(verso);   
    flip.appendChild(frente);
    card.appendChild(flip);

    card.addEventListener("click", () => virarCarta(card));
    return card;
}


function animarEmbaralhamento(cards, callback) {
    const DURACAO   = 420;  
    const ONDAS     = 3;
    const DELAY_MAX = 80;

    let ondaAtual = 0;

    function rodarOnda() {
        cards.forEach((card, i) => {
            const delay = Math.random() * DELAY_MAX;
            setTimeout(() => {
                card.classList.add("embaralhando");
                card.addEventListener("animationend", () => {
                    card.classList.remove("embaralhando");
                }, { once: true });
            }, delay);
        });

        ondaAtual++;
        if (ondaAtual < ONDAS) {
            setTimeout(rodarOnda, DURACAO + DELAY_MAX + 40);
        } else {
            setTimeout(callback, DURACAO + DELAY_MAX + 60);
        }
    }

    rodarOnda();
}


function criarTabuleiro() {
    
    bloqueado        = true;
    cartasViradas    = [];
    paresEncontrados = 0;
    tentativas       = 0;
    totalPares       = NIVEIS[nivelAtual].pares;
    mensagemEl.classList.add("escondido");

    container.style.gridTemplateColumns =
        `repeat(${NIVEIS[nivelAtual].cols}, minmax(var(--card-w), 1fr))`;

    const selecionados = sortearPersonagens(totalPares);
    const baralho      = embaralhar(selecionados);

   
    const cardsAntigos = Array.from(container.querySelectorAll(".card"));

    function montarNovas() {
        container.innerHTML = "";
        const novasCards = baralho.map(p => criarCartaEl(p));
        novasCards.forEach(c => container.appendChild(c));

        atualizarPlacar();

      
        animarEmbaralhamento(novasCards, () => {
            bloqueado = false;
        });
    }

    if (cardsAntigos.length > 0) {
       
        container.style.transition = "opacity 0.2s";
        container.style.opacity    = "0";
        setTimeout(() => {
            container.style.opacity    = "1";
            container.style.transition = "opacity 0.25s";
            montarNovas();
        }, 220);
    } else {
        montarNovas();
    }
}


function virarCarta(card) {
    if (bloqueado) return;
    if (card.classList.contains("virada")) return;
    if (card.classList.contains("par-encontrado")) return;
    if (cartasViradas.length >= 2) return;

    card.classList.add("virada");
    cartasViradas.push(card);

    if (cartasViradas.length === 2) {
        bloqueado = true;
        tentativas++;
        contadorEl.textContent = tentativas;
        verificarPar();
    }
}

function verificarPar() {
    const [a, b] = cartasViradas;

    if (a.dataset.nome === b.dataset.nome) {
        a.classList.add("par-encontrado");
        b.classList.add("par-encontrado");
        paresEncontrados++;
        paresEl.textContent = `${paresEncontrados}/${totalPares}`;
        cartasViradas = [];
        bloqueado     = false;

        if (paresEncontrados === totalPares) finalizarJogo();
    } else {
        setTimeout(() => {
            a.classList.remove("virada");
            b.classList.remove("virada");
            cartasViradas = [];
            bloqueado     = false;
        }, 1000);
    }
}


function finalizarJogo() {
    const stats     = salvarStats(tentativas);
    atualizarPlacar();
    const msg       = document.getElementById("msg-texto");
    const ehRecorde = stats.recorde === tentativas && stats.partidas > 1;
    msg.innerHTML   = ehRecorde
        ? `recorde — ${tentativas} tentativas / nivel ${NIVEIS[nivelAtual].label.toLowerCase()}`
        : `concluido em <strong>${tentativas}</strong> tentativas`;
    mensagemEl.classList.remove("escondido");
}


btnReiniciar.addEventListener("click", criarTabuleiro);


criarTabuleiro();