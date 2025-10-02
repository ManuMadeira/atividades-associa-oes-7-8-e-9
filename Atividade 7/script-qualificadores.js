// Estado da aplicação
const state = {
    qualificador: null,
    dados: [],
    colisoes: [],
    arquivoCarregado: false
};

// Elementos DOM
const contextoInput = document.getElementById('contexto');
const entidadeInput = document.getElementById('entidade');
const attributesContainer = document.querySelector('.attributes-container');
const addAttributeBtn = document.getElementById('addAttributeBtn');
const definirQualificadorBtn = document.getElementById('definirQualificadorBtn');
const analysisSection = document.getElementById('analysisSection');
const uploadArea = document.getElementById('uploadArea');
const csvFileInput = document.getElementById('csvFile');
const resultsContainer = document.getElementById('resultsContainer');
const totalRowsEl = document.getElementById('totalRows');
const collisionCountEl = document.getElementById('collisionCount');
const collisionPercentEl = document.getElementById('collisionPercent');
const tableHeader = document.getElementById('tableHeader');
const tableBody = document.getElementById('tableBody');
const collisionsList = document.getElementById('collisionsList');
const recommendationsList = document.getElementById('recommendationsList');

// 1. Inicialização
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    setupExamples();
    addAttributeInput(); // Adiciona um campo de atributo inicial
});

// 2. Configuração dos Event Listeners
function setupEventListeners() {
    addAttributeBtn.addEventListener('click', addAttributeInput);
    definirQualificadorBtn.addEventListener('click', definirQualificador);
    
    // Upload de arquivo
    csvFileInput.addEventListener('change', handleFileUpload);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', function() {
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'text/csv') {
            handleCSVFile(files[0]);
        }
    });
    
    uploadArea.addEventListener('click', function() {
        csvFileInput.click();
    });
}

// 3. Gerenciamento de Atributos
function addAttributeInput() {
    const attributeInput = document.createElement('div');
    attributeInput.className = 'attribute-input';
    attributeInput.innerHTML = `
        <input type="text" class="attr-name" placeholder="Nome (ex: Ala)">
        <input type="text" class="attr-type" placeholder="Tipo (ex: string)">
        <button type="button" class="remove-attr">×</button>
    `;
    
    attributesContainer.appendChild(attributeInput);
    
    // Adicionar evento de remoção
    const removeBtn = attributeInput.querySelector('.remove-attr');
    removeBtn.addEventListener('click', function() {
        if (document.querySelectorAll('.attribute-input').length > 1) {
            attributeInput.remove();
        } else {
            alert('Pelo menos um atributo é necessário!');
        }
    });
}

// 4. Definir Qualificador
function definirQualificador() {
    const contexto = contextoInput.value.trim();
    const entidade = entidadeInput.value.trim();
    
    if (!contexto || !entidade) {
        alert('Por favor, preencha o contexto e a entidade.');
        return;
    }
    
    const atributos = [];
    const attributeInputs = document.querySelectorAll('.attribute-input');
    
    attributeInputs.forEach(input => {
        const nome = input.querySelector('.attr-name').value.trim();
        const tipo = input.querySelector('.attr-type').value.trim();
        
        if (nome && tipo) {
            atributos.push({ nome, tipo });
        }
    });
    
    if (atributos.length === 0) {
        alert('Adicione pelo menos um atributo qualificador.');
        return;
    }
    
    state.qualificador = {
        contexto,
        entidade,
        atributos
    };
    
    // Mostrar seção de análise
    analysisSection.style.display = 'block';
    
    // Atualizar área de upload com informações do qualificador
    updateUploadAreaInfo();
    
    alert("Qualificador definido com sucesso!\n${contexto} → ${entidade}\nAtributos: ${atributos.map(a => a.nome).join(' + ')}");
}

function updateUploadAreaInfo() {
    const qualificadorInfo = document.createElement('div');
    qualificadorInfo.className = 'qualificador-info';
    qualificadorInfo.innerHTML = `
        <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
            <strong>Qualificador Ativo:</strong><br>
            ${state.qualificador.contexto} → ${state.qualificador.entidade}<br>
            <em>Chave: ${state.qualificador.atributos.map(a => a.nome).join(' + ')}</em>
        </div>
    `;
    
    // Remove info anterior se existir
    const existingInfo = uploadArea.querySelector('.qualificador-info');
    if (existingInfo) {
        existingInfo.remove();
    }
    
    uploadArea.querySelector('.upload-content').prepend(qualificadorInfo);
}

// 5. Upload e Processamento de Arquivo CSV
function handleFileUpload(e) {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
        handleCSVFile(file);
    }
}

function handleCSVFile(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const csvData = e.target.result;
        processCSVData(csvData);
    };
    
    reader.onerror = function() {
        alert('Erro ao ler o arquivo. Tente novamente.');
    };
    
    reader.readAsText(file);
}

function processCSVData(csvData) {
    const linhas = csvData.split('\n').filter(linha => linha.trim() !== '');
    
    if (linhas.length < 2) {
        alert('O arquivo CSV deve ter pelo menos um cabeçalho e uma linha de dados.');
        return;
    }
    
    // Processar cabeçalhos
    const headers = linhas[0].split(',').map(h => h.trim());
    
    // Processar dados
    state.dados = [];
    for (let i = 1; i < linhas.length; i++) {
        const valores = linhas[i].split(',').map(v => v.trim());
        const linha = {};
        
        headers.forEach((header, index) => {
            linha[header] = valores[index] || '';
        });
        
        state.dados.push(linha);
    }
    
    state.arquivoCarregado = true;
    analisarColisoes();
    mostrarResultados();
}

// 6. Análise de Colisões
function analisarColisoes() {
    if (!state.qualificador || state.dados.length === 0) return;
    
    const colisoesMap = new Map();
    state.colisoes = [];
    
    // Verificar se os atributos do qualificador existem nos dados
    const atributosQualificador = state.qualificador.atributos.map(a => a.nome);
    const headers = Object.keys(state.dados[0]);
    
    const atributosFaltantes = atributosQualificador.filter(attr => !headers.includes(attr));
    
    if (atributosFaltantes.length > 0) {
        alert("Atributos do qualificador não encontrados no CSV: ${atributosFaltantes.join(', ')}");
        return;
    }
    
    // Analisar cada linha
    state.dados.forEach((linha, index) => {
        const chave = atributosQualificador.map(attr => linha[attr]).join('|');
        
        if (!colisoesMap.has(chave)) {
            colisoesMap.set(chave, []);
        }
        
        colisoesMap.get(chave).push(index + 1); // +1 porque a linha 0 é o cabeçalho
    });
    
    // Identificar colisões (chaves com mais de uma ocorrência)
    colisoesMap.forEach((linhas, chave) => {
        if (linhas.length > 1) {
            state.colisoes.push({
                chave: chave,
                linhas: linhas,
                valores: state.dados[linhas[0] - 1] // -1 porque o array de dados começa em 0
            });
        }
    });
}

// 7. Exibir Resultados
function mostrarResultados() {
    if (!state.arquivoCarregado) return;
    
    resultsContainer.style.display = 'block';
    
    // Estatísticas
    totalRowsEl.textContent = state.dados.length;
    collisionCountEl.textContent = state.colisoes.length;
    
    const percentual = state.dados.length > 0 ? 
        ((state.colisoes.length / state.dados.length) * 100).toFixed(1) : 0;
    collisionPercentEl.textContent = `${percentual}%`;
    
    // Tabela de dados
    renderizarTabela();
    
    // Lista de colisões
    renderizarColisoes();
    
    // Recomendações
    renderizarRecomendacoes();
}

function renderizarTabela() {
    const headers = Object.keys(state.dados[0]);
    
    // Cabeçalho
    tableHeader.innerHTML = '';
    headers.forEach(header => {
        const th = document.createElement('th');
        th.textContent = header;
        
        // Destacar colunas que são parte do qualificador
        if (state.qualificador.atributos.some(attr => attr.nome === header)) {
            th.style.background = '#4ecdc4';
            th.style.color = 'white';
        }
        
        tableHeader.appendChild(th);
    });
    
    // Dados
    tableBody.innerHTML = '';
    state.dados.forEach((linha, index) => {
        const tr = document.createElement('tr');
        
        // Verificar se esta linha tem colisão
        const temColisao = state.colisoes.some(colisao => 
            colisao.linhas.includes(index + 1)
        );
        
        if (temColisao) {
            tr.className = 'collision-row';
        }
        
        headers.forEach(header => {
            const td = document.createElement('td');
            td.textContent = linha[header];
            tr.appendChild(td);
        });
        
        tableBody.appendChild(tr);
    });
}

function renderizarColisoes() {
    collisionsList.innerHTML = '';
    
    if (state.colisoes.length === 0) {
        collisionsList.innerHTML = '<div class="collision-item" style="background: #d4edda; border-color: #c3e6cb;">✅ Nenhuma colisão encontrada! O qualificador está funcionando perfeitamente.</div>';
        return;
    }
    
    state.colisoes.forEach(colisao => {
        const collisionItem = document.createElement('div');
        collisionItem.className = 'collision-item';
        
        const atributosQualificador = state.qualificador.atributos.map(attr => attr.nome);
    const valoresChave = atributosQualificador.map(attr => `${attr}: ${colisao.valores[attr]}`).join(', ');
        
        collisionItem.innerHTML = `<div class="collision-key">Chave duplicada: ${valoresChave}</div>
            <div class="collision-rows">Encontrada nas linhas: ${colisao.linhas.join(', ')}</div>`;
        
        collisionsList.appendChild(collisionItem);
    });
}

function renderizarRecomendacoes() {
    recommendationsList.innerHTML = '';
    
    const recomendacoes = [];
    
    if (state.colisoes.length === 0) {
        recomendacoes.push({
            texto: '✅ Excelente! Seu qualificador está garantindo unicidade para todos os registros.',
            tipo: 'success'
        });
    } else {
        const taxaColisao = (state.colisoes.length / state.dados.length) * 100;
        
        if (taxaColisao > 50) {
            recomendacoes.push({
                texto: '🚨 Alta taxa de colisões! Considere adicionar mais atributos ao qualificador ou revisar o escopo.',
                tipo: 'warning'
            });
        }
        
        recomendacoes.push({
            texto: '💡 Adicione mais atributos ao qualificador para aumentar a especificidade da chave.',
            tipo: 'info'
        });
        
        recomendacoes.push({
            texto: '🔍 Verifique se o escopo (contexto) está adequado para garantir a unicidade.',
            tipo: 'info'
        });
        
        if (state.qualificador.atributos.length === 1) {
            recomendacoes.push({
                texto: '🎯 Com apenas um atributo qualificador, colisões são mais comuns. Considere uma chave composta.',
                tipo: 'warning'
            });
        }
    }
    
    // Adicionar recomendações gerais
    recomendacoes.push({
        texto: '📝 Lembre-se: um bom qualificador deve garantir unicidade dentro do escopo definido.',
        tipo: 'info'
    });
    
    recomendacoes.forEach(rec => {
        const recItem = document.createElement('div');
    recItem.className = `recommendation-item ${rec.tipo === 'warning' ? 'warning' : ''}`;
        recItem.textContent = rec.texto;
        recommendationsList.appendChild(recItem);
    });
}

// 8. Exemplos Práticos
function setupExamples() {
    const exampleCards = document.querySelectorAll('.example-card');
    
    exampleCards.forEach(card => {
        const btn = card.querySelector('.btn-example');
        btn.addEventListener('click', function() {
            carregarExemplo(card);
        });
    });
}

function carregarExemplo(card) {
    const contexto = card.dataset.contexto;
    const entidade = card.dataset.entidade;
    const atributos = JSON.parse(card.dataset.atributos);
    
    // Preencher formulário
    contextoInput.value = contexto;
    entidadeInput.value = entidade;
    
    // Limpar atributos existentes
    const existingInputs = document.querySelectorAll('.attribute-input');
    existingInputs.forEach((input, index) => {
        if (index > 0) input.remove(); // Mantém apenas o primeiro
    });
    
    // Preencher primeiro atributo
    const firstInput = document.querySelector('.attribute-input');
    firstInput.querySelector('.attr-name').value = atributos[0].nome;
    firstInput.querySelector('.attr-type').value = atributos[0].tipo;
    
    // Adicionar atributos adicionais
    for (let i = 1; i < atributos.length; i++) {
        addAttributeInput();
        const inputs = document.querySelectorAll('.attribute-input');
        const lastInput = inputs[inputs.length - 1];
        lastInput.querySelector('.attr-name').value = atributos[i].nome;
        lastInput.querySelector('.attr-type').value = atributos[i].tipo;
    }
    
    // Definir qualificador automaticamente
    definirQualificador();
    
    // Gerar dados de exemplo
    gerarDadosExemplo(contexto, entidade, atributos);
}

function gerarDadosExemplo(contexto, entidade, atributos) {
    let dadosExemplo = [];
    
    // Gerar cabeçalho
    const headers = [...atributos.map(a => a.nome), 'Descrição', 'Status'];
    
    // Gerar dados baseados no exemplo
    if (contexto === 'Hospital') {
        dadosExemplo = [
            { 'Ala': 'A', 'Número': '101', 'Descrição': 'Leito Emergência', 'Status': 'Ocupado' },
            { 'Ala': 'A', 'Número': '102', 'Descrição': 'Leito Emergência', 'Status': 'Livre' },
            { 'Ala': 'B', 'Número': '101', 'Descrição': 'Leito Pediatria', 'Status': 'Ocupado' },
            { 'Ala': 'A', 'Número': '101', 'Descrição': 'Leito Emergência', 'Status': 'Ocupado' }, // Colisão!
            { 'Ala': 'B', 'Número': '102', 'Descrição': 'Leito Pediatria', 'Status': 'Livre' }
        ];
    } else if (contexto === 'Teatro') {
        dadosExemplo = [
            { 'Fileira': 'A', 'Poltrona': '1', 'Descrição': 'Frente Esquerda', 'Status': 'Vendido' },
            { 'Fileira': 'A', 'Poltrona': '2', 'Descrição': 'Frente Esquerda', 'Status': 'Livre' },
            { 'Fileira': 'B', 'Poltrona': '1', 'Descrição': 'Meio Esquerda', 'Status': 'Vendido' },
            { 'Fileira': 'A', 'Poltrona': '1', 'Descrição': 'Frente Esquerda', 'Status': 'Vendido' }, // Colisão!
            { 'Fileira': 'B', 'Poltrona': '2', 'Descrição': 'Meio Esquerda', 'Status': 'Livre' }
        ];
    }
    
    // Simular processamento do arquivo
    state.dados = dadosExemplo;
    state.arquivoCarregado = true;
    analisarColisoes();
    mostrarResultados();
}

// 9. Utilitários
function downloadCSVExemplo() {
    // Implementação para baixar um CSV de exemplo
    console.log('Download de CSV exemplo - para implementar');
}

// 10. Navegação
function voltarParaHub() {
    window.location.href = 'hub-mvp-poo.html';
}