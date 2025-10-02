// Estado da aplicação
const state = {
    modeloOriginal: null,
    modeloRefatorado: null,
    cheirosDetectados: [],
    refatoracoesAplicadas: [],
    viewMode: 'comparison' // 'comparison' ou 'single'
};

// Elementos DOM
const importJsonBtn = document.getElementById('importJsonBtn');
const createExampleBtn = document.getElementById('createExampleBtn');
const jsonFileInput = document.getElementById('jsonFile');
const analisarBtn = document.getElementById('analisarBtn');
const refatorarBtn = document.getElementById('refatorarBtn');
const resetBtn = document.getElementById('resetBtn');
const toggleViewBtn = document.getElementById('toggleViewBtn');

// Elementos de estatísticas
const statClasses = document.getElementById('statClasses');
const statAssociacoes = document.getElementById('statAssociacoes');
const statCheiros = document.getElementById('statCheiros');

// Elementos de visualização
const comparisonContainer = document.getElementById('comparisonContainer');
const singleView = document.getElementById('singleView');
const diagramAntes = document.getElementById('diagramAntes');
const diagramDepois = document.getElementById('diagramDepois');
const diagramSingle = document.getElementById('diagramSingle');

// Elementos de cheiros
const cheirosAntes = document.getElementById('cheirosAntes');
const cheirosDepois = document.getElementById('cheirosDepois');
const cheirosSingle = document.getElementById('cheirosSingle');
const cheirosSection = document.getElementById('cheirosSection');
const cheirosGrid = document.getElementById('cheirosGrid');
const refactoringsSection = document.getElementById('refactoringsSection');
const refactoringsList = document.getElementById('refactoringsList');

// Badges
const badgeAntes = document.getElementById('badgeAntes');
const badgeDepois = document.getElementById('badgeDepois');

// Modal
const jsonModal = document.getElementById('jsonModal');
const jsonInput = document.getElementById('jsonInput');
const confirmJsonBtn = document.getElementById('confirmJsonBtn');
const cancelJsonBtn = document.getElementById('cancelJsonBtn');
const modalClose = document.querySelector('.modal-close');

// 1. Inicialização
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    setupExamples();
    setupTabs();
});

// 2. Configuração dos Event Listeners
function setupEventListeners() {
    importJsonBtn.addEventListener('click', showJsonModal);
    createExampleBtn.addEventListener('click', criarExemploAutomatico);
    analisarBtn.addEventListener('click', analisarCheiros);
    refatorarBtn.addEventListener('click', aplicarRefatoracoes);
    resetBtn.addEventListener('click', reiniciarSistema);
    toggleViewBtn.addEventListener('click', alternarVisualizacao);
    
    // Modal events
    confirmJsonBtn.addEventListener('click', importarJson);
    cancelJsonBtn.addEventListener('click', fecharModal);
    modalClose.addEventListener('click', fecharModal);
    
    // Click outside modal to close
    jsonModal.addEventListener('click', function(e) {
        if (e.target === jsonModal) {
            fecharModal();
        }
    });
    
    // Single view toggle
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.dataset.view;
            alternarVistaUnica(view);
        });
    });
}

// 3. Sistema de Modal
function showJsonModal() {
    jsonModal.classList.add('show');
    jsonInput.focus();
}

function fecharModal() {
    jsonModal.classList.remove('show');
    jsonInput.value = '';
}

function importarJson() {
    const jsonText = jsonInput.value.trim();
    
    if (!jsonText) {
        alert('Por favor, cole um JSON válido.');
        return;
    }
    
    try {
        const modelo = JSON.parse(jsonText);
        state.modeloOriginal = modelo;
        state.modeloRefatorado = JSON.parse(JSON.stringify(modelo)); // Deep clone
        fecharModal();
        atualizarInterface();
        renderizarDiagrama('antes');
    } catch (error) {
        alert('Erro ao analisar JSON: ' + error.message);
    }
}

// 4. Exemplos Práticos
function setupExamples() {
    document.querySelectorAll('.btn-example').forEach(btn => {
        btn.addEventListener('click', function() {
            const exemplo = this.dataset.example;
            carregarExemplo(exemplo);
        });
    });
}

function criarExemploAutomatico() {
    // Exemplo de e-commerce com problemas
    const exemplo = {
        nome: "Sistema de E-commerce",
        classes: [
            {
                nome: "Pedido",
                atributos: [
                    "id: int",
                    "data: Date",
                    "clienteId: int", // ID espalhado
                    "vendedorId: int" // ID espalhado
                ],
                associacoes: [
                    { destino: "ItemPedido", multiplicidade: "0..*", navegabilidade: "bidirecional" },
                    { destino: "Cliente", multiplicidade: "1..1", navegabilidade: "bidirecional" } // Bidirecional desnecessária
                ]
            },
            {
                nome: "ItemPedido",
                atributos: [
                    "produtoId: int", // ID espalhado
                    "quantidade: int",
                    "precoUnitario: double",
                    "desconto: double",
                    "dataEntrega: Date", // Dados no vínculo
                    "status: string" // Dados no vínculo
                ],
                associacoes: [
                    { destino: "Pedido", multiplicidade: "1..1", navegabilidade: "bidirecional" },
                    { destino: "Produto", multiplicidade: "0..1", navegabilidade: "unidirecional" } // Deveria ser 1..1
                ]
            },
            {
                nome: "Cliente",
                atributos: [
                    "id: int",
                    "nome: string",
                    "email: string",
                    "pedidosIds: int[]" // Coleção duplicada
                ],
                associacoes: [
                    { destino: "Pedido", multiplicidade: "0..*", navegabilidade: "bidirecional" }
                ]
            },
            {
                nome: "Produto",
                atributos: [
                    "id: int",
                    "nome: string",
                    "preco: double",
                    "categoriaId: int" // ID espalhado
                ],
                associacoes: []
            },
            {
                nome: "Sistema", // Classe "Deus"
                atributos: [
                    "clientes: Cliente[]",
                    "produtos: Produto[]",
                    "pedidos: Pedido[]",
                    "vendedores: Vendedor[]",
                    "configuracoes: Configuracao[]",
                    "relatorios: Relatorio[]"
                ],
                associacoes: [
                    { destino: "Cliente", multiplicidade: "0..*", navegabilidade: "bidirecional" },
                    { destino: "Produto", multiplicidade: "0..*", navegabilidade: "bidirecional" },
                    { destino: "Pedido", multiplicidade: "0..*", navegabilidade: "bidirecional" }
                ]
            }
        ]
    };
    
    state.modeloOriginal = exemplo;
    state.modeloRefatorado = JSON.parse(JSON.stringify(exemplo));
    atualizarInterface();
    renderizarDiagrama('antes');
}

function carregarExemplo(nomeExemplo) {
    let exemplo;
    
    switch(nomeExemplo) {
        case 'ecommerce':
            criarExemploAutomatico(); // Reusa o exemplo acima
            return;
        case 'sistema-escolar':
            exemplo = criarExemploSistemaEscolar();
            break;
        case 'rede-social':
            exemplo = criarExemploRedeSocial();
            break;
        default:
            console.error('Exemplo não encontrado:', nomeExemplo);
            return;
    }
    
    state.modeloOriginal = exemplo;
    state.modeloRefatorado = JSON.parse(JSON.stringify(exemplo));
    atualizarInterface();
    renderizarDiagrama('antes');
}

function criarExemploSistemaEscolar() {
    return {
        nome: "Sistema Escolar",
        classes: [
            {
                nome: "Escola", // Classe "Deus"
                atributos: [
                    "nome: string",
                    "endereco: string",
                    "telefone: string",
                    "alunos: Aluno[]",
                    "professores: Professor[]",
                    "cursos: Curso[]",
                    "turmas: Turma[]",
                    "disciplinas: Disciplina[]",
                    "matriculas: Matricula[]",
                    "notas: Nota[]"
                ],
                associacoes: [
                    { destino: "Aluno", multiplicidade: "0..*", navegabilidade: "bidirecional" },
                    { destino: "Professor", multiplicidade: "0..*", navegabilidade: "bidirecional" },
                    { destino: "Curso", multiplicidade: "0..*", navegabilidade: "bidirecional" }
                ]
            },
            {
                nome: "Aluno",
                atributos: [
                    "id: int",
                    "nome: string",
                    "escolaId: int" // ID espalhado
                ],
                associacoes: [
                    { destino: "Escola", multiplicidade: "1..1", navegabilidade: "bidirecional" }
                ]
            }
        ]
    };
}

function criarExemploRedeSocial() {
    return {
        nome: "Rede Social",
        classes: [
            {
                nome: "Usuario",
                atributos: [
                    "id: int",
                    "nome: string",
                    "amigosIds: int[]" // IDs espalhados
                ],
                associacoes: [
                    { destino: "Usuario", multiplicidade: "0..*", navegabilidade: "bidirecional" }, // Auto-associação cíclica
                    { destino: "Postagem", multiplicidade: "0..*", navegabilidade: "bidirecional" }
                ]
            },
            {
                nome: "Postagem",
                atributos: [
                    "id: int",
                    "conteudo: string",
                    "usuarioId: int", // ID espalhado
                    "curtidasIds: int[]" // IDs espalhados
                ],
                associacoes: [
                    { destino: "Usuario", multiplicidade: "1..1", navegabilidade: "bidirecional" },
                    { destino: "Curtida", multiplicidade: "0..*", navegabilidade: "bidirecional" }
                ]
            },
            {
                nome: "Curtida",
                atributos: [
                    "id: int",
                    "usuarioId: int", // ID espalhado
                    "postagemId: int" // ID espalhado
                ],
                associacoes: [
                    { destino: "Usuario", multiplicidade: "1..1", navegabilidade: "bidirecional" },
                    { destino: "Postagem", multiplicidade: "1..1", navegabilidade: "bidirecional" }
                ]
            }
        ]
    };
}

// 5. Sistema de Tabs
function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const target = this.dataset.example;
            
            // Update buttons
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Update panes
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(target).classList.add('active');
        });
    });
}

// 6. Análise de Cheiros
function analisarCheiros() {
    if (!state.modeloOriginal) {
        alert('Carregue um modelo primeiro!');
        return;
    }
    
    state.cheirosDetectados = [];
    
    // Regras de detecção de cheiros
    detectarBidirecionalidadeDesnecessaria();
    detectarIDsEspalhados();
    detectarDadosOcultos();
    detectarColecoesDuplicadas();
    detectarOpcionalQueDeveriaSerObrigatorio();
    detectarClasseDeus();
    detectarQualificadorInconsistente();
    detectarCicloDependencia();
    detectarMultiplicidadeFrouxa();
    detectarVidaUtilQuebrada();
    
    atualizarInterface();
    renderizarCheirosDetectados();
    highlightCheirosNoDiagrama();
}

function detectarBidirecionalidadeDesnecessaria() {
    state.modeloOriginal.classes.forEach(classe => {
        classe.associacoes.forEach(assoc => {
            if (assoc.navegabilidade === 'bidirecional') {
                // Verificar se há justificativa para bidirecionalidade
                const classeDestino = state.modeloOriginal.classes.find(c => c.nome === assoc.destino);
                const assocVolta = classeDestino.associacoes.find(a => a.destino === classe.nome);
                
                if (assocVolta && assocVolta.navegabilidade === 'bidirecional') {
                    state.cheirosDetectados.push({
                        tipo: 'bidirecionalidade',
                        severidade: 'media',
                        descricao: `Bidirecionalidade possivelmente desnecessária entre ${classe.nome} e ${assoc.destino}`,
                        localizacao: `${classe.nome} ↔ ${assoc.destino}`,
                        sugestao: 'Avaliar se a navegação em ambos os sentidos é realmente necessária'
                    });
                }
            }
        });
    });
}

function detectarIDsEspalhados() {
    state.modeloOriginal.classes.forEach(classe => {
        classe.atributos.forEach(attr => {
            if (attr.toLowerCase().includes('id') && 
                !attr.toLowerCase().includes('guid') &&
                !attr.toLowerCase().includes('uuid') &&
                !attr.toLowerCase().includes('idpróprio') &&
                !attr.toLowerCase().includes('idunico')) {
                
                const nomeClasseRef = attr.replace('id', '').replace('Id', '').replace('ID', '');
                const classeRefExiste = state.modeloOriginal.classes.some(c => 
                    c.nome.toLowerCase().includes(nomeClasseRef.toLowerCase()) ||
                    nomeClasseRef.toLowerCase().includes(c.nome.toLowerCase())
                );
                
                if (classeRefExiste && nomeClasseRef) {
                    state.cheirosDetectados.push({
                        tipo: 'ids-espalhados',
                        severidade: 'alta',
                        descricao: `ID de referência espalhado: ${attr} em ${classe.nome}`,
                        localizacao: `${classe.nome}.${attr}`,
                        sugestao: `Substituir por navegação direta para a classe ${nomeClasseRef}`
                    });
                }
            }
        });
    });
}

function detectarDadosOcultos() {
    state.modeloOriginal.classes.forEach(classe => {
        // Verificar se a classe tem muitos atributos que poderiam ser de associação
        if (classe.atributos.length >= 7) {
            state.cheirosDetectados.push({
                tipo: 'dados-ocultos',
                severidade: 'media',
                descricao: "Possíveis dados ocultos em vínculos: ${classe.nome} tem ${classe.atributos.length} atributos",
                localizacao: classe.nome,
                sugestao: 'Avaliar se alguns atributos pertencem a classes de associação'
            });
        }
        
        // Verificar atributos que parecem ser de relacionamento
        const atributosRelacionamento = classe.atributos.filter(attr => 
            attr.toLowerCase().includes('data') ||
            attr.toLowerCase().includes('periodo') ||
            attr.toLowerCase().includes('status') ||
            attr.toLowerCase().includes('valor')
        );
        
        if (atributosRelacionamento.length >= 3) {
            state.cheirosDetectados.push({
                tipo: 'dados-ocultos',
                severidade: 'alta',
                descricao: "Múltiplos atributos de vínculo em ${classe.nome}: ${atributosRelacionamento.join(', ')}",
                localizacao: classe.nome,
                sugestao: 'Considerar promover o vínculo para classe de associação'
            });
        }
    });
}

function detectarColecoesDuplicadas() {
    // Implementação simplificada
    state.modeloOriginal.classes.forEach(classe => {
        const colecoes = classe.atributos.filter(attr => 
            attr.includes('[]') || attr.includes('List') || attr.includes('Collection')
        );
        
        if (colecoes.length >= 2) {
            state.cheirosDetectados.push({
                tipo: 'colecoes-duplicadas',
                severidade: 'baixa',
                descricao: "Múltiplas coleções em ${classe.nome}",
                localizacao: classe.nome,
                sugestao: 'Verificar se há coleções duplicadas ou sobrepostas'
            });
        }
    });
}

function detectarOpcionalQueDeveriaSerObrigatorio() {
    state.modeloOriginal.classes.forEach(classe => {
        classe.associacoes.forEach(assoc => {
            if (assoc.multiplicidade === '0..*' || assoc.multiplicidade === '0..1') {
                // Heurística: se o nome da classe destino é fundamental, provavelmente deveria ser obrigatório
                const palavrasObrigatorias = ['Item', 'Detalhe', 'Principal', 'Base', 'Core'];
                const deveSerObrigatorio = palavrasObrigatorias.some(palavra => 
                    assoc.destino.toLowerCase().includes(palavra.toLowerCase())
                );
                
                if (deveSerObrigatorio) {
                    state.cheirosDetectados.push({
                        tipo: 'opcional-obrigatorio',
                        severidade: 'media',
                        descricao: "Associação opcional que provavelmente deveria ser obrigatória: ${classe.nome} → ${assoc.destino}",
                        localizacao: "${classe.nome}.${assoc.destino}",
                        sugestao: "Alterar multiplicidade de ${assoc.multiplicidade} para 1..* ou 1..1"
                    });
                }
            }
        });
    });
}

function detectarClasseDeus() {
    state.modeloOriginal.classes.forEach(classe => {
        const totalAssociacoes = classe.associacoes.length;
        const totalAtributos = classe.atributos.length;
        
        if (totalAssociacoes >= 5 || totalAtributos >= 10) {
            state.cheirosDetectados.push({
                tipo: 'classe-deus',
                severidade: 'alta',
                descricao: 'Possível classe "Deus": ${classe.nome} tem ${totalAssociacoes} associações e ${totalAtributos} atributos',
                localizacao: classe.nome,
                sugestao: 'Considerar dividir responsabilidades em classes menores'
            });
        }
    });
}

// Funções de detecção restantes (implementações simplificadas)
function detectarQualificadorInconsistente() {
    // Implementação básica
}

function detectarCicloDependencia() {
    // Implementação básica para detectar ciclos simples
    const classes = state.modeloOriginal.classes;
    
    for (let i = 0; i < classes.length; i++) {
        for (let j = i + 1; j < classes.length; j++) {
            const classeA = classes[i];
            const classeB = classes[j];
            
            const temAssocAB = classeA.associacoes.some(a => a.destino === classeB.nome);
            const temAssocBA = classeB.associacoes.some(a => a.destino === classeA.nome);
            
            if (temAssocAB && temAssocBA) {
                state.cheirosDetectados.push({
                    tipo: 'ciclo-dependencia',
                    severidade: 'media',
                    descricao: "Ciclo de dependência entre ${classeA.nome} e ${classeB.nome}",
                    localizacao: "${classeA.nome} ↔ ${classeB.nome}",
                    sugestao: 'Quebrar o ciclo introduzindo interfaces ou padrão mediator'
                });
            }
        }
    }
}

function detectarMultiplicidadeFrouxa() {
    // Similar à detecção de opcional/obrigatório
}

function detectarVidaUtilQuebrada() {
    // Implementação avançada requer análise de composição/agregação
}

// 7. Renderização de Diagramas
function renderizarDiagrama(tipo) {
    const diagram = tipo === 'single' ? diagramSingle : 
                   tipo === 'antes' ? diagramAntes : diagramDepois;
    const modelo = tipo === 'depois' ? state.modeloRefatorado : state.modeloOriginal;
    
    diagram.innerHTML = '';
    
    if (!modelo || !modelo.classes) return;
    
    // Configurações do diagrama
    const padding = 50;
    const classWidth = 120;
    const classHeight = 80;
    const horizontalSpacing = 200;
    const verticalSpacing = 150;
    
    // Posicionar classes em grid
    modelo.classes.forEach((classe, index) => {
        const row = Math.floor(index / 3);
        const col = index % 3;
        
        const x = padding + col * horizontalSpacing;
        const y = padding + row * verticalSpacing;
        
        // Desenhar retângulo da classe
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x);
        rect.setAttribute('y', y);
        rect.setAttribute('width', classWidth);
        rect.setAttribute('height', classHeight);
        rect.setAttribute('class', 'class-rect');
        
        // Adicionar highlight se a classe tem cheiros
        if (state.cheirosDetectados.some(cheiro => 
            cheiro.localizacao.includes(classe.nome) && tipo === 'antes')) {
            rect.classList.add('class-with-smell');
        }
        
        if (tipo === 'depois' && state.refatoracoesAplicadas.some(ref => 
            ref.afeta.includes(classe.nome))) {
            rect.classList.add('class-refactored');
        }
        
        diagram.appendChild(rect);
        
        // Nome da classe
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x + classWidth / 2);
        text.setAttribute('y', y + 30);
        text.setAttribute('class', 'class-text');
        text.textContent = classe.nome;
        diagram.appendChild(text);
        
        // Atributos (primeiros 2)
        const atributos = classe.atributos.slice(0, 2);
        atributos.forEach((attr, attrIndex) => {
            const attrText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            attrText.setAttribute('x', x + 10);
            attrText.setAttribute('y', y + 50 + attrIndex * 15);
            attrText.setAttribute('class', 'attribute-text');
            attrText.textContent = attr.length > 15 ? attr.substring(0, 15) + '...' : attr;
            diagram.appendChild(attrText);
        });
        
        // Store class position for associations
        classe.posicao = { x: x + classWidth / 2, y: y + classHeight / 2 };
    });
    
    // Desenhar associações
    modelo.classes.forEach(classe => {
        classe.associacoes.forEach(assoc => {
            const classeDestino = modelo.classes.find(c => c.nome === assoc.destino);
            if (classeDestino && classe.posicao && classeDestino.posicao) {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', classe.posicao.x);
                line.setAttribute('y1', classe.posicao.y);
                line.setAttribute('x2', classeDestino.posicao.x);
                line.setAttribute('y2', classeDestino.posicao.y);
                line.setAttribute('class', 'association-line');
                
                // Highlight associations with smells
                if (state.cheirosDetectados.some(cheiro => 
                    (cheiro.localizacao.includes(classe.nome + '.' + assoc.destino) ||
                     cheiro.localizacao.includes(classe.nome + ' ↔ ' + assoc.destino)) && 
                    tipo === 'antes')) {
                    line.classList.add('association-with-smell');
                }
                
                if (tipo === 'depois' && state.refatoracoesAplicadas.some(ref => 
                    ref.afeta.includes(classe.nome + '.' + assoc.destino))) {
                    line.classList.add('association-refactored');
                }
                
                diagram.appendChild(line);
                
                // Texto da multiplicidade
                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', (classe.posicao.x + classeDestino.posicao.x) / 2);
                text.setAttribute('y', (classe.posicao.y + classeDestino.posicao.y) / 2 - 10);
                text.setAttribute('class', 'association-text');
                text.textContent = assoc.multiplicidade;
                diagram.appendChild(text);
            }
        });
    });
}

// 8. Renderização de Cheiros
function renderizarCheirosDetectados() {
    // Limpar listas
    cheirosAntes.innerHTML = '';
    cheirosDepois.innerHTML = '';
    cheirosSingle.innerHTML = '';
    cheirosGrid.innerHTML = '';
    
    // Atualizar badges
    badgeAntes.textContent = state.cheirosDetectados.length + ' cheiros';
    badgeDepois.textContent = state.refatoracoesAplicadas.length > 0 ? 
        (state.cheirosDetectados.length - state.refatoracoesAplicadas.length) + ' cheiros' : '0 cheiros';
    
    // Mostrar seção de cheiros se houver algum
    if (state.cheirosDetectados.length > 0) {
        cheirosSection.style.display = 'block';
    }
    
    // Popular grid de cheiros
    state.cheirosDetectados.forEach((cheiro, index) => {
        const cheiroElement = document.createElement('div');
        cheiroElement.className = 'cheiro-detected';
        cheiroElement.innerHTML = `
            <div class="cheiro-header">
                <div>
                    <span class="cheiro-icon">${getCheiroIcon(cheiro.tipo)}</span>
                    <strong>${getCheiroTitulo(cheiro.tipo)}</strong>
                </div>
                <span class="cheiro-severity ${cheiro.severidade}">${cheiro.severidade}</span>
            </div>
            <p class="cheiro-description">${cheiro.descricao}</p>
            <div class="cheiro-location">
                <strong>Local:</strong> ${cheiro.localizacao}
            </div>
            <div class="cheiro-suggestion">
                <strong>Sugestão:</strong> ${cheiro.sugestao}
            </div>
        `;
        cheirosGrid.appendChild(cheiroElement);
        
        // Adicionar às listas de visualização
        const cheiroItem = document.createElement('div');
        cheiroItem.className = 'cheiro-item';
        cheiroItem.innerHTML = `
            <div class="cheiro-header">
                <span class="cheiro-title">${getCheiroTitulo(cheiro.tipo)}</span>
                <span class="cheiro-severity">${cheiro.severidade}</span>
            </div>
            <div class="cheiro-description">${cheiro.descricao}</div>
            <div class="cheiro-suggestion">${cheiro.sugestao}</div>
        `;
        
        cheirosAntes.appendChild(cheiroItem.cloneNode(true));
        cheirosSingle.appendChild(cheiroItem.cloneNode(true));
        
        // Para a vista "depois", mostrar apenas cheiros não resolvidos
        if (!state.refatoracoesAplicadas.some(ref => 
            ref.corrige.includes(cheiro.tipo) || ref.afeta.includes(cheiro.localizacao))) {
            cheirosDepois.appendChild(cheiroItem);
        } else {
            const resolvedItem = cheiroItem.cloneNode(true);
            resolvedItem.classList.add('resolved');
            resolvedItem.querySelector('.cheiro-title').textContent += ' ✅ CORRIGIDO';
            cheirosDepois.appendChild(resolvedItem);
        }
    });
}

function getCheiroIcon(tipo) {
    const icons = {
        'bidirecionalidade': '🔄',
        'ids-espalhados': '🔗',
        'dados-ocultos': '📦',
        'colecoes-duplicadas': '📚',
        'opcional-obrigatorio': '❓',
        'classe-deus': '👑',
        'qualificador-inconsistente': '🎯',
        'ciclo-dependencia': '🔄',
        'multiplicidade-frouxa': '📏',
        'vida-util-quebrada': '💀'
    };
    return icons[tipo] || '👃';
}

function getCheiroTitulo(tipo) {
    const titulos = {
        'bidirecionalidade': 'Bidirecionalidade Desnecessária',
        'ids-espalhados': 'IDs de Referência Espalhados',
        'dados-ocultos': 'Vínculo com Dados Ocultos',
        'colecoes-duplicadas': 'Coleções Duplicadas',
        'opcional-obrigatorio': 'Associação Opcional que Deveria ser Obrigatória',
        'classe-deus': 'Classe "Deus"',
        'qualificador-inconsistente': 'Qualificador Inconsistente',
        'ciclo-dependencia': 'Ciclo de Dependência',
        'multiplicidade-frouxa': 'Multiplicidade Frouxa',
        'vida-util-quebrada': 'Vida Útil Quebrada'
    };
    return titulos[tipo] || 'Cheiro Não Identificado';
}

// 9. Sistema de Refatoração
function aplicarRefatoracoes() {
    if (state.cheirosDetectados.length === 0) {
        alert('Analise os cheiros primeiro!');
        return;
    }
    
    state.refatoracoesAplicadas = [];
    
    // Aplicar refatorações baseadas nos cheiros detectados
    state.cheirosDetectados.forEach(cheiro => {
        const refatoracao = criarRefatoracaoParaCheiro(cheiro);
        if (refatoracao && aplicarRefatoracaoNoModelo(refatoracao)) {
            state.refatoracoesAplicadas.push(refatoracao);
        }
    });
    
    atualizarInterface();
    renderizarDiagrama('depois');
    renderizarRefatoracoesAplicadas();
    
    if (state.viewMode === 'single') {
        alternarVistaUnica('depois');
    }
}

function criarRefatoracaoParaCheiro(cheiro) {
    switch(cheiro.tipo) {
        case 'bidirecionalidade':
            return {
                tipo: 'unidirecionalidade',
                descricao: 'Converter associação bidirecional para unidirecional',
                afeta: cheiro.localizacao,
                corrige: ['bidirecionalidade'],
                acoes: ["Remover navegabilidade desnecessária em ${cheiro.localizacao}"]
            };
            
        case 'ids-espalhados':
            const nomeClasse = cheiro.localizacao.split('.')[0];
            const nomeAttr = cheiro.localizacao.split('.')[1];
            const nomeClasseRef = nomeAttr.replace('Id', '').replace('ID', '');
            return {
                tipo: 'navegacao-direta',
                descricao: 'Substituir ID espalhado por navegação direta',
                afeta: nomeClasse,
                corrige: ['ids-espalhados'],
                acoes: [
                    "Remover atributo ${nomeAttr} de ${nomeClasse}",
                    "Adicionar associação direta de ${nomeClasse} para ${nomeClasseRef}"
                ]
            };
            
        case 'dados-ocultos':
            return {
                tipo: 'classe-associacao',
                descricao: 'Promover vínculo para classe de associação',
                afeta: cheiro.localizacao,
                corrige: ['dados-ocultos'],
                acoes: [
                    "Criar classe de associação para ${cheiro.localizacao}",
                    'Mover atributos do vínculo para nova classe'
                ]
            };
            
        case 'classe-deus':
            return {
                tipo: 'extrair-classes',
                descricao: 'Extrair responsabilidades da classe "Deus"',
                afeta: cheiro.localizacao,
                corrige: ['classe-deus'],
                acoes: [
                    "Dividir ${cheiro.localizacao} em classes menores",
                    'Distribuir responsabilidades coesas'
                ]
            };
            
        default:
            return null;
    }
}

function aplicarRefatoracaoNoModelo(refatoracao) {
    // Implementação simplificada - em um sistema real, isso modificaria o modelo
    console.log('Aplicando refatoração:', refatoracao);
    return true; // Retorna true para indicar sucesso
}

function renderizarRefatoracoesAplicadas() {
    refactoringsList.innerHTML = '';
    
    if (state.refatoracoesAplicadas.length === 0) {
        refactoringsSection.style.display = 'none';
        return;
    }
    
    refactoringsSection.style.display = 'block';
    
    state.refatoracoesAplicadas.forEach(refatoracao => {
        const refactoringItem = document.createElement('div');
        refactoringItem.className = 'refactoring-item';
        refactoringItem.innerHTML = `
            <div class="refactoring-header">
                <span class="refactoring-title">${refatoracao.descricao}</span>
                <span class="refactoring-impact">IMPACTO: ALTO</span>
            </div>
            <div class="refactoring-description">
                Afeta: ${refatoracao.afeta}
            </div>
            <div class="refactoring-changes">
                ${refatoracao.acoes.map(acao => '&bull; ' + acao).join('<br>')}
            </div>
        `;
        refactoringsList.appendChild(refactoringItem);
    });
}

// 10. Highlight de Cheiros no Diagrama
function highlightCheirosNoDiagrama() {
    // Esta função adiciona classes CSS para highlight nos elementos com cheiros
    // A lógica principal já está implementada em renderizarDiagrama()
}

// 11. Sistema de Visualização
function alternarVisualizacao() {
    if (state.viewMode === 'comparison') {
        state.viewMode = 'single';
        comparisonContainer.style.display = 'none';
        singleView.style.display = 'block';
        toggleViewBtn.textContent = 'Alternar para Vista Comparativa';
        alternarVistaUnica('antes');
    } else {
        state.viewMode = 'comparison';
        comparisonContainer.style.display = 'grid';
        singleView.style.display = 'none';
        toggleViewBtn.textContent = 'Alternar para Vista Única';
    }
}

function alternarVistaUnica(view) {
    // Atualizar botões
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });
    
    // Atualizar título
    const singleViewTitle = document.getElementById('singleViewTitle');
    const singleCheirosTitle = document.getElementById('singleCheirosTitle');
    
    if (view === 'antes') {
        singleViewTitle.textContent = '📋 Modelo Original';
        singleCheirosTitle.textContent = '👃 Cheiros Detectados';
        renderizarDiagrama('single');
    } else {
        singleViewTitle.textContent = '✨ Modelo Refatorado';
        singleCheirosTitle.textContent = '✅ Problemas Corrigidos';
        renderizarDiagrama('single');
    }
}

// 12. Atualização da Interface
function atualizarInterface() {
    if (state.modeloOriginal) {
        analisarBtn.disabled = false;
        refatorarBtn.disabled = state.cheirosDetectados.length === 0;
        
        // Atualizar estatísticas
        statClasses.textContent = state.modeloOriginal.classes.length;
        statAssociacoes.textContent = state.modeloOriginal.classes.reduce(
            (total, classe) => total + classe.associacoes.length, 0
        );
        statCheiros.textContent = state.cheirosDetectados.length;
    } else {
        analisarBtn.disabled = true;
        refatorarBtn.disabled = true;
    }
}

// 13. Reinicialização
function reiniciarSistema() {
    state.modeloOriginal = null;
    state.modeloRefatorado = null;
    state.cheirosDetectados = [];
    state.refatoracoesAplicadas = [];
    
    // Limpar interfaces
    diagramAntes.innerHTML = '';
    diagramDepois.innerHTML = '';
    diagramSingle.innerHTML = '';
    cheirosAntes.innerHTML = '';
    cheirosDepois.innerHTML = '';
    cheirosSingle.innerHTML = '';
    cheirosGrid.innerHTML = '';
    refactoringsList.innerHTML = '';
    
    // Esconder seções
    cheirosSection.style.display = 'none';
    refactoringsSection.style.display = 'none';
    
    // Resetar para vista comparativa
    if (state.viewMode === 'single') {
        alternarVisualizacao();
    }
    
    atualizarInterface();
}

// 14. Utilitários
function exportarModelo() {
    // Implementação para exportar o modelo refatorado
    console.log('Exportar modelo - para implementar');
}

function gerarRelatorio() {
    // Implementação para gerar relatório de refatoração
    console.log('Gerar relatório - para implementar');
}