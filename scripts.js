const muralContainer = document.getElementById('mural-container-new'); 
const ordenarBtn = document.getElementById('ordenar-btn');
const addButton = document.querySelector('.add-button-new');


const modalAdicionarRecado = document.getElementById('modal-adicionar-recado');
const closeBtn = document.querySelector('.close-btn-new');
const formRecado = document.getElementById('form-recado');
const autorInput = document.getElementById('autor');
const mensagemInput = document.getElementById('mensagem');

let recados = [];

const API_URL = 'https://api-mural.onrender.com/recados';

function formatarData(dataISO) {
    const data = new Date(dataISO);
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = data.getFullYear();
    const horas = String(data.getHours()).padStart(2, '0');
    const minutos = String(data.getMinutes()).padStart(2, '0');
    
    return `${dia}/${mes}/${ano}, ${horas}:${minutos}`;
}

function renderizarRecados(listaRecados) {
    muralContainer.innerHTML = '';
    listaRecados.forEach(recado => {
        const postIt = document.createElement('div');
        postIt.classList.add('recado-post-new'); 

        const autor = document.createElement('h3');
        autor.textContent = recado.autor;

        const mensagem = document.createElement('p');
        mensagem.textContent = recado.mensagem;

        const data = document.createElement('small');
        data.textContent = formatarData(recado.data_criacao);

        postIt.appendChild(autor);
        postIt.appendChild(mensagem);
        postIt.appendChild(data);
        muralContainer.appendChild(postIt);
    });
}

async function buscarRecados() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          
            throw new Error(`Erro ao buscar dados: ${response.statusText}`);
        }
        recados = await response.json();
        renderizarRecados(recados);
    } catch (error) {
        console.error('Falha ao carregar o mural:', error);
        muralContainer.innerHTML = '<p>Não foi possível carregar os recados. Verifique a URL da API e a conexão.</p>';
    }
}

function ordenarRecadosPorAutor() {
    const recadosOrdenados = [...recados].sort((a, b) => {
        const autorA = a.autor.toUpperCase();
        const autorB = b.autor.toUpperCase();
        if (autorA < autorB) return -1;
        if (autorA > autorB) return 1;
        return 0;
    });
    renderizarRecados(recadosOrdenados);
}


function abrirModal() {
    modalAdicionarRecado.classList.add('visible');
    autorInput.focus();
}

function fecharModal() {
    modalAdicionarRecado.classList.remove('visible');
    formRecado.reset();
}


async function postRecado(novoRecado) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(novoRecado)
        });

        if (!response.ok) {
            
            throw new Error(`Erro ao adicionar recado: ${response.statusText}`);
        }

        fecharModal();
        await buscarRecados();
    } catch (error) {
        console.error('Falha ao enviar o recado:', error);
        alert('Ocorreu um erro ao adicionar o recado. Tente novamente.');
    }
}


ordenarBtn.addEventListener('click', ordenarRecadosPorAutor);
addButton.addEventListener('click', abrirModal);
closeBtn.addEventListener('click', fecharModal);
window.addEventListener('click', (event) => {
    if (event.target === modalAdicionarRecado) {
        fecharModal();
    }
});

formRecado.addEventListener('submit', (event) => {
    event.preventDefault();

    const novoRecado = {
        autor: autorInput.value,
        mensagem: mensagemInput.value
    };

    postRecado(novoRecado);
});

document.addEventListener('DOMContentLoaded', buscarRecados);