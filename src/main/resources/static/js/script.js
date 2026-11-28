const PRODUTOS_CATALOGO = [
    {
        id: 1,
        nome: "Banoffee Suprema com Calda de Toffee Dourado",
        categoria: "doces",
        preco: 16.50,
        emoji: "🥧",
        descricao: "Camadas crocantes de biscoito, frutas frescas selecionadas, doce de leite artesanal e cobertura de toffee dourado.",
        calda: "Toffee Dourado"
    },
    {
        id: 2,
        nome: "Bolo de Banana Caramelizada com Calda Quente",
        categoria: "bolos",
        preco: 26.90,
        emoji: "🎂",
        descricao: "Massa fofinha com especiarias, cobertura cremosa de caramelo artesanal e toque de canela.",
        calda: "Caramelo Quente"
    },
    {
        id: 3,
        nome: "Panquecas Americanas de Banana com Mel Dourado",
        categoria: "sobremesas",
        preco: 19.50,
        emoji: "🥞",
        descricao: "Torre de panquecas fofas com fatias de fruta fresca e cobertura de mel silvestre puro.",
        calda: "Mel Nobre"
    },
    {
        id: 4,
        nome: "Banana Split Suprema com Calda Duo Chocolate & Caramelo",
        categoria: "sobremesas",
        preco: 24.90,
        emoji: "🍨",
        descricao: "Três bolas de sorvete artesanal, chantilly, cereja e cobertura especial de chocolate nobre e caramelo.",
        calda: "Duo Chocolate & Caramelo"
    },
    {
        id: 5,
        nome: "Waffle Belga com Banana Flambada e Canela",
        categoria: "sobremesas",
        preco: 22.00,
        emoji: "🧇",
        descricao: "Waffle dourado e crocante coberto por bananas douradas na manteiga e calda de açúcar mascavo.",
        calda: "Caramelo de Canela"
    },
    {
        id: 6,
        nome: "Pudim Tradicional com Calda Espelhada de Caramelo",
        categoria: "doces",
        preco: 14.00,
        emoji: "🍮",
        descricao: "Pudim aveludado sem furinhos regado por uma farta calda de açúcar caramelizado brilhante.",
        calda: "Caramelo Espelhado"
    },
    {
        id: 7,
        nome: "Smoothie de Banana & Morango com Borda de Calda",
        categoria: "bebidas",
        preco: 15.00,
        emoji: "🥤",
        descricao: "Bebida ultra cremosa e refrescante servida em copo decorado com calda de frutas vermelhas.",
        calda: "Frutas Vermelhas"
    },
    {
        id: 8,
        nome: "Cappuccino Banana Toffee Cremoso",
        categoria: "bebidas",
        preco: 13.90,
        emoji: "☕",
        descricao: "Café expresso especial com leite vaporizado, aroma suave de banana e fios de calda toffee.",
        calda: "Toffee Especial"
    }
];

function obterCarrinho() {
    const carrinhoSalvo = localStorage.getItem('banana_food_carrinho') || localStorage.getItem('calda_gourmet_carrinho');
    return carrinhoSalvo ? JSON.parse(carrinhoSalvo) : [];
}

function salvarCarrinho(carrinho) {
    localStorage.setItem('banana_food_carrinho', JSON.stringify(carrinho));
    atualizarContadorHeader();
}

function adicionarAoCarrinho(id, nome, preco, emoji) {
    const carrinho = obterCarrinho();
    const itemExistente = carrinho.find(item => item.id === id);

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            id: id,
            nome: nome,
            preco: Number(preco),
            emoji: emoji,
            quantidade: 1
        });
    }

    salvarCarrinho(carrinho);
    mostrarToast(`"${nome}" adicionado ao pedido!`, 'sucesso', '🍰');
}

function alterarQuantidadeItem(id, delta) {
    let carrinho = obterCarrinho();
    const item = carrinho.find(item => item.id === id);

    if (item) {
        item.quantidade += delta;
        if (item.quantidade <= 0) {
            carrinho = carrinho.filter(i => i.id !== id);
            mostrarToast(`Item removido do carrinho.`, 'alerta', '🗑️');
        }
        salvarCarrinho(carrinho);
        renderizarPaginaCarrinho();
    }
}

function removerItemCarrinho(id) {
    let carrinho = obterCarrinho();
    carrinho = carrinho.filter(item => item.id !== id);
    salvarCarrinho(carrinho);
    mostrarToast(`Item removido do carrinho.`, 'alerta', '🗑️');
    renderizarPaginaCarrinho();
}

function limparCarrinho() {
    localStorage.removeItem('banana_food_carrinho');
    localStorage.removeItem('calda_gourmet_carrinho');
    atualizarContadorHeader();
    renderizarPaginaCarrinho();
}

function atualizarContadorHeader() {
    const carrinho = obterCarrinho();
    const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);
    const elementosContador = document.querySelectorAll('.contador-carrinho');

    elementosContador.forEach(el => {
        el.textContent = totalItens;
    });
}

let descontoAtivo = 0;

function renderizarPaginaCarrinho() {
    const containerItens = document.getElementById('carrinho-lista-container');
    const resumoSubtotalEl = document.getElementById('resumo-subtotal');
    const resumoDescontoEl = document.getElementById('resumo-desconto');
    const resumoTotalEl = document.getElementById('resumo-total');
    const carrinhoVazioEl = document.getElementById('carrinho-vazio-aviso');
    const asideResumoEl = document.getElementById('resumo-pedido-aside');

    if (!containerItens) return;

    const carrinho = obterCarrinho();

    if (carrinho.length === 0) {
        if (containerItens) containerItens.innerHTML = '';
        if (carrinhoVazioEl) carrinhoVazioEl.style.display = 'flex';
        if (asideResumoEl) asideResumoEl.style.display = 'none';
        return;
    }

    if (carrinhoVazioEl) carrinhoVazioEl.style.display = 'none';
    if (asideResumoEl) asideResumoEl.style.display = 'block';

    let subtotal = 0;
    let htmlItens = '';

    carrinho.forEach(item => {
        const itemTotal = item.preco * item.quantidade;
        subtotal += itemTotal;

        const iconeItem = (!item.emoji || item.emoji === '🍌') ? '🍰' : item.emoji;
        htmlItens += `
      <article class="item-pedido-card">
        <div class="item-visual" aria-hidden="true">${iconeItem}</div>
        <div class="item-detalhes">
          <h3>${item.nome}</h3>
          <span class="item-preco-unitario">R$ ${item.preco.toFixed(2).replace('.', ',')} un.</span>
        </div>
        <div class="item-quantidade-controle" aria-label="Controle de Quantidade">
          <button type="button" class="btn-qtd" onclick="alterarQuantidadeItem(${item.id}, -1)" aria-label="Diminuir">-</button>
          <span class="qtd-valor">${item.quantidade}</span>
          <button type="button" class="btn-qtd" onclick="alterarQuantidadeItem(${item.id}, 1)" aria-label="Aumentar">+</button>
        </div>
        <div class="item-subtotal-box">
          <span class="item-preco-total">R$ ${itemTotal.toFixed(2).replace('.', ',')}</span>
          <button type="button" class="btn-remover-item" onclick="removerItemCarrinho(${item.id})">
            Remover ✕
          </button>
        </div>
      </article>
    `;
    });

    containerItens.innerHTML = htmlItens;

    const valorDesconto = subtotal * descontoAtivo;
    const taxaEntrega = 5.00;
    const totalFinal = Math.max(0, (subtotal - valorDesconto + taxaEntrega));

    if (resumoSubtotalEl) resumoSubtotalEl.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    if (resumoDescontoEl) resumoDescontoEl.textContent = `- R$ ${valorDesconto.toFixed(2).replace('.', ',')}`;
    if (resumoTotalEl) resumoTotalEl.textContent = `R$ ${totalFinal.toFixed(2).replace('.', ',')}`;
}

function aplicarCupom() {
    const inputCupom = document.getElementById('input-cupom');
    if (!inputCupom) return;

    const codigo = inputCupom.value.trim().toUpperCase();

    if (codigo === 'BANANAFOOD' || codigo === 'DOCE15' || codigo === 'BANANA10') {
        descontoAtivo = 0.15;
        mostrarToast('Cupom Especial de 15% aplicado com sucesso!', 'sucesso', '🎟️');
        renderizarPaginaCarrinho();
    } else if (codigo === '') {
        mostrarToast('Por favor, digite um código de cupom.', 'alerta', '⚠️');
    } else {
        mostrarToast('Cupom inválido. Experimente "BANANAFOOD" ou "DOCE15"!', 'alerta', '❌');
    }
}

function finalizarPedido() {
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) {
        mostrarToast('Seu carrinho está vazio!', 'alerta', '⚠️');
        return;
    }

    const modal = document.getElementById('modal-pedido-confirmado');
    if (modal) {
        modal.showModal();
        limparCarrinho();
    } else {
        alert('🎉 Pedido Confirmado com Sucesso!');
        limparCarrinho();
    }
}

function fecharModalPedido() {
    const modal = document.getElementById('modal-pedido-confirmado');
    if (modal) {
        modal.close();
        window.location.href = '/menu';
    }
}

function renderizarVitrineProdutos(filtroCategoria = 'todos', termoBusca = '') {
    const container = document.getElementById('vitrine-produtos-grid');
    if (!container) return;

    let produtosFiltrados = PRODUTOS_CATALOGO;

    if (filtroCategoria !== 'todos') {
        produtosFiltrados = produtosFiltrados.filter(p => p.categoria === filtroCategoria);
    }

    if (termoBusca) {
        const termo = termoBusca.toLowerCase();
        produtosFiltrados = produtosFiltrados.filter(p =>
            p.nome.toLowerCase().includes(termo) ||
            p.descricao.toLowerCase().includes(termo) ||
            p.calda.toLowerCase().includes(termo)
        );
    }

    if (produtosFiltrados.length === 0) {
        container.innerHTML = `
      <div class="menu-vazio">
        <span>🔍</span>
        <h3>Nenhum item encontrado</h3>
        <p>Tente buscar por outro termo ou selecione a categoria "Todos".</p>
      </div>
    `;
        return;
    }

    let html = '';
    produtosFiltrados.forEach(prod => {
        html += `
      <article class="produto-card">
        <header class="produto-drip-header">
          <svg viewBox="0 0 500 40" preserveAspectRatio="none">
            <path d="M0,0 C100,35 150,5 250,30 C350,50 420,10 500,25 L500,0 Z"></path>
          </svg>
          <span class="badge-calda-tipo">Calda: ${prod.calda}</span>
        </header>

        <figure class="produto-figura">
          <span class="produto-emoji" role="img" aria-label="${prod.nome}">${prod.emoji}</span>
          <figcaption class="sr-only">${prod.nome}</figcaption>
        </figure>

        <div class="produto-info">
          <div class="produto-titulos">
            <h3>${prod.nome}</h3>
            <p>${prod.descricao}</p>
          </div>

          <footer class="produto-rodape">
            <div class="preco-valor">
              <small>R$</small> ${prod.preco.toFixed(2).replace('.', ',')}
            </div>
            <button type="button" class="btn btn-primary btn-sm" onclick="adicionarAoCarrinho(${prod.id}, '${prod.nome}', ${prod.preco}, '${prod.emoji}')">
              Adicionar +
            </button>
          </footer>
        </div>
      </article>
    `;
    });

    container.innerHTML = html;
}

function alternarAbasAuth(abaDesejada) {
    const btnLogin = document.getElementById('tab-btn-login');
    const btnCadastro = document.getElementById('tab-btn-cadastro');
    const formLogin = document.getElementById('form-login');
    const formCadastro = document.getElementById('form-cadastro');

    if (!btnLogin || !btnCadastro || !formLogin || !formCadastro) return;

    if (abaDesejada === 'login') {
        btnLogin.classList.add('ativo');
        btnCadastro.classList.remove('ativo');
        formLogin.classList.add('ativo');
        formCadastro.classList.remove('ativo');
    } else {
        btnCadastro.classList.add('ativo');
        btnLogin.classList.remove('ativo');
        formCadastro.classList.add('ativo');
        formLogin.classList.remove('ativo');
    }
}

function obterCookie(nome) {
    const cookies = document.cookie ? document.cookie.split('; ') : [];
    for (const c of cookies) {
        const [chave, ...resto] = c.split('=');
        if (chave === nome) {
            return resto.join('=');
        }
    }
    return null;
}

function sincronizarEstadoAuthNavegador() {
    const cookieNome = obterCookie('bf_usuario_nome');
    const cookieConvidado = obterCookie('bf_modo_convidado');

    if (cookieNome) {
        try {
            const nomeDecodificado = decodeURIComponent(cookieNome.replace(/\+/g, ' '));
            localStorage.setItem('banana_food_usuario', JSON.stringify({
                nome: nomeDecodificado,
                logado: true,
                sincronizadoEm: new Date().toISOString()
            }));
            localStorage.removeItem('banana_food_convidado');
        } catch (e) {
            localStorage.removeItem('banana_food_usuario');
        }
    } else if (cookieConvidado === 'true') {
        localStorage.setItem('banana_food_convidado', 'true');
        localStorage.removeItem('banana_food_usuario');
    } else {
        localStorage.removeItem('banana_food_usuario');
    }
}

function limparCacheAuthNavegador() {
    localStorage.removeItem('banana_food_usuario');
    localStorage.removeItem('banana_food_convidado');
}

function ativarModoConvidadoNoNavegador() {
    document.cookie = 'bf_modo_convidado=true; path=/; max-age=604800; SameSite=Lax';
    localStorage.setItem('banana_food_convidado', 'true');
    localStorage.removeItem('banana_food_usuario');

    const banner = document.getElementById('banner-aviso-auth-convidado');
    if (banner) {
        banner.remove();
    }

    const linksConta = document.querySelectorAll('a[href="/login-cadastro"]');
    linksConta.forEach(link => {
        if (link.closest('.menu-lista')) {
            link.innerHTML = '<span>👋 Convidado (Entrar / Cadastrar)</span>';
        }
    });

    mostrarToast('Você está navegando como Convidado! Faça login quando quiser.', 'sucesso', '👋');
}

function exibirBannerLoginOuConvidadoSeNecessario() {
    const cookieNome = obterCookie('bf_usuario_nome');
    const cookieConvidado = obterCookie('bf_modo_convidado');
    const cacheConvidado = localStorage.getItem('banana_food_convidado');

    if (cookieNome || cookieConvidado === 'true' || cacheConvidado === 'true') {
        return;
    }

    const caminho = window.location.pathname;
    if (caminho.includes('/login') || caminho.includes('/cadastro')) {
        return;
    }

    if (document.getElementById('banner-aviso-auth-convidado')) {
        return;
    }

    const banner = document.createElement('aside');
    banner.id = 'banner-aviso-auth-convidado';
    banner.setAttribute('aria-label', 'Aviso de Login ou Modo Convidado');
    banner.style.cssText = [
        'position: fixed',
        'bottom: 20px',
        'left: 50%',
        'transform: translateX(-50%)',
        'z-index: 9998',
        'width: min(92vw, 680px)',
        'background: #fffdf8',
        'border: 2px solid #ca441f',
        'border-radius: 16px',
        'padding: 16px 20px',
        'box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22)',
        'display: flex',
        'flex-wrap: wrap',
        'align-items: center',
        'justify-content: space-between',
        'gap: 14px'
    ].join(';');

    banner.innerHTML = `
      <div style="flex: 1 1 280px; display: flex; align-items: flex-start; gap: 12px;">
        <span style="font-size: 1.8rem; line-height: 1;">🔐</span>
        <div>
          <strong style="display: block; color: #3d1e10; font-size: 0.98rem;">Faça login ou continue como convidado</strong>
          <span style="color: #6e5243; font-size: 0.85rem; line-height: 1.35; display: block; margin-top: 2px;">
            Entre na sua conta para salvar sua sessão no navegador, ou continue explorando como convidado.
          </span>
        </div>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
        <a href="/login-cadastro" class="btn btn-primary btn-sm" style="text-decoration: none; white-space: nowrap;">
          🔑 Entrar / Criar Conta
        </a>
        <button type="button" class="btn btn-secondary btn-sm" onclick="ativarModoConvidadoNoNavegador()" style="white-space: nowrap; cursor: pointer;">
          👋 Continuar como Convidado
        </button>
      </div>
    `;

    document.body.appendChild(banner);
}

function mostrarToast(mensagem, tipo = 'sucesso', icone = '🍰') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    toast.innerHTML = `
    <span class="toast-icone">${icone}</span>
    <span class="toast-msg">${mensagem}</span>
  `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
    }, 3500);
}

document.addEventListener('DOMContentLoaded', () => {
    atualizarContadorHeader();

    const btnMobile = document.getElementById('botao-menu-mobile');
    const navMenu = document.getElementById('menu-principal-nav');
    if (btnMobile && navMenu) {
        btnMobile.addEventListener('click', () => {
            navMenu.classList.toggle('aberto');
        });
    }

    const containerVitrine = document.getElementById('vitrine-produtos-grid');
    if (containerVitrine) {
        if (containerVitrine.children.length === 0) {
            renderizarVitrineProdutos('todos');

            const botoesCategoria = document.querySelectorAll('.btn-categoria');
            botoesCategoria.forEach(btn => {
                btn.addEventListener('click', () => {
                    botoesCategoria.forEach(b => b.classList.remove('ativo'));
                    btn.classList.add('ativo');
                    const cat = btn.getAttribute('data-categoria');
                    const inputBusca = document.getElementById('input-busca-produtos');
                    const termo = inputBusca ? inputBusca.value : '';
                    renderizarVitrineProdutos(cat, termo);
                });
            });
        }

        const inputBusca = document.getElementById('input-busca-produtos');
        if (inputBusca) {
            inputBusca.addEventListener('input', (e) => {
                const termo = e.target.value.toLowerCase().trim();
                const cards = containerVitrine.querySelectorAll('.produto-card');
                let visiveis = 0;
                cards.forEach(card => {
                    const texto = card.textContent.toLowerCase();
                    if (texto.includes(termo)) {
                        card.style.display = 'flex';
                        visiveis++;
                    } else {
                        card.style.display = 'none';
                    }
                });

                let avisoVazio = containerVitrine.querySelector('.menu-vazio-dinamico');
                if (visiveis === 0) {
                    if (!avisoVazio) {
                        avisoVazio = document.createElement('div');
                        avisoVazio.className = 'menu-vazio menu-vazio-dinamico';
                        avisoVazio.innerHTML = '<span>🔍</span><h3>Nenhum item encontrado</h3><p>Tente buscar por outro termo.</p>';
                        containerVitrine.appendChild(avisoVazio);
                    }
                    avisoVazio.style.display = 'block';
                } else if (avisoVazio) {
                    avisoVazio.style.display = 'none';
                }
            });
        }
    }

    if (document.getElementById('carrinho-lista-container')) {
        renderizarPaginaCarrinho();
    }

    sincronizarEstadoAuthNavegador();
    exibirBannerLoginOuConvidadoSeNecessario();

    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        const inputEmailLogin = document.getElementById('login-email');
        const ultimoEmailSalvo = localStorage.getItem('banana_food_ultimo_email');
        if (inputEmailLogin && !inputEmailLogin.value && ultimoEmailSalvo) {
            inputEmailLogin.value = ultimoEmailSalvo;
        }
        formLogin.addEventListener('submit', () => {
            const lembrar = document.getElementById('lembrar-login');
            if (inputEmailLogin && lembrar && lembrar.checked) {
                localStorage.setItem('banana_food_ultimo_email', inputEmailLogin.value.trim());
            } else {
                localStorage.removeItem('banana_food_ultimo_email');
            }
        });
    }

    const formCadastro = document.getElementById('form-cadastro');
    if (formCadastro) {
        formCadastro.addEventListener('submit', () => {
            const inputEmailCad = document.getElementById('cad-email');
            if (inputEmailCad && inputEmailCad.value) {
                localStorage.setItem('banana_food_ultimo_email', inputEmailCad.value.trim());
            }
        });
    }

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('aba') === 'login') {
        alternarAbasAuth('login');
    } else if (urlParams.get('aba') === 'cadastro') {
        alternarAbasAuth('cadastro');
    }
});
