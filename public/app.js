// ============================================================================
// Consumo da API REST com fetch() e manipulação do DOM (Tailwind UX)
// ============================================================================

const API_URL = '/api';

// Referências dos elementos do DOM
const toastEl = document.getElementById('toast');
const secaoFormulario = document.getElementById('secao-formulario');
const cabecalhoFormulario = document.getElementById('cabecalho-formulario');
const iconeFormulario = document.getElementById('icone-formulario');
const formItem = document.getElementById('form-item');
const tituloFormulario = document.getElementById('titulo-formulario');
const subtituloFormulario = document.getElementById('subtitulo-formulario');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');
const btnSalvar = document.getElementById('btn-salvar');
const btnSalvarTexto = document.getElementById('btn-salvar-texto');

const inputItemId = document.getElementById('item-id');
const inputDescricao = document.getElementById('descricao');
const selectCategoria = document.getElementById('categoria_id');
const selectLocal = document.getElementById('local_id');
const inputDataRegistro = document.getElementById('data_registro');
const radioStatusEncontrado = document.getElementById('status-encontrado');
const radioStatusPerdido = document.getElementById('status-perdido');

const filtroStatus = document.getElementById('filtro-status');
const filtroCategoria = document.getElementById('filtro-categoria');
const filtroLocal = document.getElementById('filtro-local');
const filtroBusca = document.getElementById('filtro-busca');
const btnLimparFiltros = document.getElementById('btn-limpar-filtros');

const kpiCards = document.querySelectorAll('.kpi-card');
const statusChips = document.querySelectorAll('.status-chip');

const listaItensEl = document.getElementById('lista-itens');
const estadoListaEl = document.getElementById('estado-lista');

// Contadores do cabeçalho
const countTotalEl = document.getElementById('count-total');
const countEncontradosEl = document.getElementById('count-encontrados');
const countPerdidosEl = document.getElementById('count-perdidos');
const countDevolvidosEl = document.getElementById('count-devolvidos');

// Modal de Devolução
const modalDevolucao = document.getElementById('modal-devolucao');
const formDevolucao = document.getElementById('form-devolucao');
const devolucaoItemId = document.getElementById('devolucao-item-id');
const devolucaoResumo = document.getElementById('devolucao-item-resumo');
const inputRetiradoPor = document.getElementById('retirado_por');
const btnFecharDevolucao = document.getElementById('btn-fechar-devolucao');
const btnConfirmarDevolucao = document.getElementById('btn-confirmar-devolucao');

// Modal de Exclusão
const modalExclusao = document.getElementById('modal-exclusao');
const exclusaoItemId = document.getElementById('exclusao-item-id');
const exclusaoResumo = document.getElementById('exclusao-item-resumo');
const btnCancelarExclusao = document.getElementById('btn-cancelar-exclusao');
const btnConfirmarExclusao = document.getElementById('btn-confirmar-exclusao');

let timerToast = null;
let itensCarregados = [];

// ============================================================================
// Ícones SVG estáticos e seguros
// ============================================================================

const ICONES_SVG = {
  tag: '<path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" /><path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />',
  pin: '<path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />',
  calendar: '<path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />',
  check: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />',
  edit: '<path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />',
  trash: '<path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />',
  close: '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />',
  alert: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />',
  inbox: '<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />',
  plus: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />'
};

function criarIconeSvg(nome, classes = 'h-4 w-4') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', classes);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = ICONES_SVG[nome] || '';
  return svg;
}

// ============================================================================
// Toast flutuante de feedback
// ============================================================================

function ocultarToast() {
  toastEl.classList.add('hidden');
  toastEl.innerHTML = '';
}

function mostrarToast(mensagem, tipo = 'sucesso') {
  const ehErro = tipo === 'erro';
  toastEl.innerHTML = '';
  toastEl.className = `toast-enter fixed top-4 right-4 z-50 max-w-md w-[calc(100%-2rem)] sm:w-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ring-1 ${
    ehErro
      ? 'bg-rose-50 text-rose-800 ring-rose-200'
      : 'bg-emerald-50 text-emerald-800 ring-emerald-200'
  }`;

  const iconeWrap = document.createElement('span');
  iconeWrap.className = ehErro ? 'text-rose-600 shrink-0' : 'text-emerald-600 shrink-0';
  iconeWrap.appendChild(criarIconeSvg(ehErro ? 'alert' : 'check', 'h-5 w-5'));

  const texto = document.createElement('span');
  texto.className = 'flex-1 leading-snug';
  texto.textContent = mensagem;

  const btnFechar = document.createElement('button');
  btnFechar.type = 'button';
  btnFechar.setAttribute('aria-label', 'Fechar notificação');
  btnFechar.className = `shrink-0 rounded-lg p-1 transition ${
    ehErro ? 'text-rose-500 hover:bg-rose-100' : 'text-emerald-600 hover:bg-emerald-100'
  }`;
  btnFechar.appendChild(criarIconeSvg('close', 'h-4 w-4'));
  btnFechar.addEventListener('click', ocultarToast);

  toastEl.append(iconeWrap, texto, btnFechar);

  clearTimeout(timerToast);
  timerToast = setTimeout(ocultarToast, 4500);
}

// ============================================================================
// Utilitários de data e erro
// ============================================================================

function formatarData(valor, incluirHora = false) {
  if (!valor) return '—';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return String(valor);

  if (incluirHora) {
    return data.toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  }

  // Datas puras (DATE) vêm como YYYY-MM-DDT00:00:00.000Z; usar fatia evita deslocamento de fuso
  const parteData = String(valor).slice(0, 10);
  const [ano, mes, dia] = parteData.split('-');
  if (ano && mes && dia) {
    return `${dia}/${mes}/${ano}`;
  }
  return data.toLocaleDateString('pt-BR');
}

function definirDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  inputDataRegistro.value = `${ano}-${mes}-${dia}`;
}

async function extrairErroResposta(resposta, fallback) {
  try {
    const corpo = await resposta.json();
    if (corpo && corpo.erro) return corpo.erro;
  } catch {
    // Resposta sem corpo JSON
  }
  return fallback;
}

function obterStatusFormulario() {
  return radioStatusPerdido.checked ? 'perdido' : 'encontrado';
}

function definirStatusFormulario(status) {
  if (status === 'perdido') {
    radioStatusPerdido.checked = true;
  } else {
    radioStatusEncontrado.checked = true;
  }
}

// ============================================================================
// Carregamento de categorias e locais
// ============================================================================

async function carregarOpcoesAuxiliares() {
  try {
    const [respCategorias, respLocais] = await Promise.all([
      fetch(`${API_URL}/categorias`),
      fetch(`${API_URL}/locais`)
    ]);

    if (!respCategorias.ok || !respLocais.ok) {
      throw new Error('Não foi possível carregar categorias ou locais do servidor.');
    }

    const categorias = await respCategorias.json();
    const locais = await respLocais.json();

    preencherSelect(selectCategoria, categorias, 'Selecione uma categoria');
    preencherSelect(filtroCategoria, categorias, 'Todas as categorias');
    preencherSelect(selectLocal, locais, 'Selecione um local');
    preencherSelect(filtroLocal, locais, 'Todos os locais');
  } catch (erro) {
    mostrarToast(erro.message || 'Erro ao conectar com a API.', 'erro');
  }
}

function preencherSelect(selectEl, lista, textoPadrao) {
  selectEl.innerHTML = '';
  const opcaoPadrao = document.createElement('option');
  opcaoPadrao.value = '';
  opcaoPadrao.textContent = textoPadrao;
  selectEl.appendChild(opcaoPadrao);

  lista.forEach((registro) => {
    const option = document.createElement('option');
    option.value = registro.id;
    option.textContent = registro.nome;
    selectEl.appendChild(option);
  });
}

// ============================================================================
// Estados visuais de filtros (chips + KPIs + botão limpar)
// ============================================================================

function atualizarVisualFiltros() {
  const statusAtual = filtroStatus.value;

  statusChips.forEach((chip) => {
    const ativo = chip.dataset.statusChip === statusAtual;
    chip.setAttribute('aria-pressed', String(ativo));
    chip.className = `status-chip inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
      ativo
        ? 'bg-slate-900 text-white shadow-xs'
        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
    }`;
  });

  kpiCards.forEach((card) => {
    const ativo = card.dataset.kpiStatus === statusAtual;
    card.classList.toggle('ring-2', ativo);
    card.classList.toggle('ring-white/80', ativo);
    card.classList.toggle('bg-white/20', ativo);
  });

  const temFiltroAtivo = Boolean(
    filtroStatus.value ||
      filtroCategoria.value ||
      filtroLocal.value ||
      filtroBusca.value.trim()
  );
  btnLimparFiltros.classList.toggle('hidden', !temFiltroAtivo);
}

// ============================================================================
// Skeleton loading e estados da lista
// ============================================================================

function renderizarSkeletons() {
  estadoListaEl.classList.add('hidden');
  estadoListaEl.innerHTML = '';
  listaItensEl.innerHTML = '';

  for (let i = 0; i < 3; i += 1) {
    const skeleton = document.createElement('div');
    skeleton.className =
      'rounded-2xl border border-slate-200 bg-white p-5 space-y-4 animate-pulse';
    skeleton.innerHTML = `
      <div class="flex items-center justify-between">
        <div class="h-6 w-24 rounded-full bg-slate-200"></div>
        <div class="h-4 w-10 rounded bg-slate-200"></div>
      </div>
      <div class="space-y-2">
        <div class="h-4 w-full rounded bg-slate-200"></div>
        <div class="h-4 w-3/4 rounded bg-slate-200"></div>
      </div>
      <div class="space-y-2 pt-2">
        <div class="h-3.5 w-1/2 rounded bg-slate-100"></div>
        <div class="h-3.5 w-2/3 rounded bg-slate-100"></div>
      </div>
      <div class="flex gap-2 pt-3 border-t border-slate-100">
        <div class="h-9 flex-1 rounded-xl bg-slate-200"></div>
        <div class="h-9 w-20 rounded-xl bg-slate-100"></div>
      </div>
    `;
    listaItensEl.appendChild(skeleton);
  }
}

function mostrarEstadoLista({ titulo, subtitulo, tipo = 'vazio' }) {
  listaItensEl.innerHTML = '';
  estadoListaEl.innerHTML = '';
  estadoListaEl.className =
    'flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12';

  const iconeBox = document.createElement('div');
  iconeBox.className = `flex h-12 w-12 items-center justify-center rounded-2xl mb-3 ${
    tipo === 'erro' ? 'bg-rose-100 text-rose-600' : 'bg-slate-200/80 text-slate-500'
  }`;
  iconeBox.appendChild(criarIconeSvg(tipo === 'erro' ? 'alert' : 'inbox', 'h-6 w-6'));

  const h3 = document.createElement('p');
  h3.className = 'text-sm sm:text-base font-semibold text-slate-800';
  h3.textContent = titulo;

  const p = document.createElement('p');
  p.className = 'mt-1 text-xs sm:text-sm text-slate-500 max-w-sm';
  p.textContent = subtitulo;

  estadoListaEl.append(iconeBox, h3, p);
}

// ============================================================================
// Busca de itens na API + filtro instantâneo no cliente
// ============================================================================

async function carregarItens() {
  atualizarVisualFiltros();
  renderizarSkeletons();

  const params = new URLSearchParams();
  if (filtroStatus.value) params.set('status', filtroStatus.value);
  if (filtroCategoria.value) params.set('categoria', filtroCategoria.value);
  if (filtroLocal.value) params.set('local', filtroLocal.value);

  const queryString = params.toString();
  const url = queryString ? `${API_URL}/itens?${queryString}` : `${API_URL}/itens`;

  try {
    const resposta = await fetch(url);
    if (!resposta.ok) {
      const msg = await extrairErroResposta(resposta, 'Erro ao carregar os itens.');
      throw new Error(msg);
    }

    itensCarregados = await resposta.json();
    aplicarBuscaERenderizar();
  } catch (erro) {
    itensCarregados = [];
    atualizarContadores([]);
    mostrarEstadoLista({
      titulo: 'Não foi possível carregar os registros',
      subtitulo: erro.message || 'Verifique se o servidor está em execução e tente novamente.',
      tipo: 'erro'
    });
  }
}

function aplicarBuscaERenderizar() {
  atualizarVisualFiltros();
  const termo = filtroBusca.value.trim().toLowerCase();

  const filtrados = termo
    ? itensCarregados.filter((item) => {
        const campos = [
          `#${item.id}`,
          String(item.id),
          item.descricao || '',
          item.categoria_nome || '',
          item.local_nome || '',
          item.retirado_por || ''
        ];
        return campos.some((c) => c.toLowerCase().includes(termo));
      })
    : itensCarregados;

  atualizarContadores(filtrados);
  renderizarItens(filtrados);
}

function atualizarContadores(itens) {
  countTotalEl.textContent = itens.length;
  countEncontradosEl.textContent = itens.filter((i) => i.status === 'encontrado').length;
  countPerdidosEl.textContent = itens.filter((i) => i.status === 'perdido').length;
  countDevolvidosEl.textContent = itens.filter((i) => i.status === 'devolvido').length;
}

// ============================================================================
// Renderização dos cards com Tailwind CSS
// ============================================================================

const ESTILOS_STATUS = {
  encontrado: {
    rotulo: 'Encontrado',
    borda: 'border-t-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    ponto: 'bg-emerald-500'
  },
  perdido: {
    rotulo: 'Perdido',
    borda: 'border-t-amber-500',
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
    ponto: 'bg-amber-500'
  },
  devolvido: {
    rotulo: 'Devolvido',
    borda: 'border-t-slate-400',
    badge: 'bg-slate-100 text-slate-600 ring-slate-200',
    ponto: 'bg-slate-400'
  }
};

function renderizarItens(itens) {
  listaItensEl.innerHTML = '';

  if (itens.length === 0) {
    mostrarEstadoLista({
      titulo: 'Nenhum objeto encontrado',
      subtitulo:
        'Ajuste os filtros ou a busca acima, ou cadastre um novo item no formulário no topo da página.'
    });
    return;
  }

  estadoListaEl.classList.add('hidden');
  estadoListaEl.innerHTML = '';

  itens.forEach((item) => {
    const tema = ESTILOS_STATUS[item.status] || ESTILOS_STATUS.encontrado;
    const ehDevolvido = item.status === 'devolvido';

    const card = document.createElement('article');
    card.className = `group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-4 ${tema.borda} bg-white p-5 shadow-xs hover:shadow-md transition-shadow ${
      ehDevolvido ? 'bg-slate-50/70' : ''
    }`;

    // Corpo do card
    const corpo = document.createElement('div');
    corpo.className = 'space-y-3.5';

    // Topo: Badge + ID
    const topo = document.createElement('div');
    topo.className = 'flex items-center justify-between gap-2';

    const badge = document.createElement('span');
    badge.className = `inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tema.badge}`;

    const ponto = document.createElement('span');
    ponto.className = `h-1.5 w-1.5 rounded-full ${tema.ponto}`;

    badge.append(ponto, document.createTextNode(tema.rotulo));

    const idSpan = document.createElement('span');
    idSpan.className = 'text-xs font-semibold tabular-nums text-slate-400';
    idSpan.textContent = `#${item.id}`;

    topo.append(badge, idSpan);

    // Descrição
    const descricao = document.createElement('p');
    descricao.className = `text-base font-semibold leading-snug break-words ${
      ehDevolvido ? 'text-slate-600' : 'text-slate-900'
    }`;
    descricao.textContent = item.descricao;

    // Lista de metadados com ícones
    const detalhes = document.createElement('ul');
    detalhes.className = 'space-y-2 text-xs sm:text-sm text-slate-600';
    detalhes.append(
      criarLinhaDetalhe('tag', 'Categoria', item.categoria_nome),
      criarLinhaDetalhe('pin', 'Local', item.local_nome),
      criarLinhaDetalhe('calendar', 'Registrado em', formatarData(item.data_registro))
    );

    corpo.append(topo, descricao, detalhes);

    // Bloco de devolução, quando devolvido
    if (ehDevolvido) {
      const boxDevolucao = document.createElement('div');
      boxDevolucao.className =
        'rounded-xl bg-slate-100/90 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-700 space-y-1';

      const pRetirado = document.createElement('p');
      const strongRetirado = document.createElement('strong');
      strongRetirado.className = 'font-semibold text-slate-900';
      strongRetirado.textContent = 'Retirado por: ';
      pRetirado.append(strongRetirado, document.createTextNode(item.retirado_por || '—'));

      const pData = document.createElement('p');
      const strongData = document.createElement('strong');
      strongData.className = 'font-semibold text-slate-900';
      strongData.textContent = 'Devolvido em: ';
      pData.append(strongData, document.createTextNode(formatarData(item.data_devolucao, true)));

      boxDevolucao.append(pRetirado, pData);
      corpo.appendChild(boxDevolucao);
    }

    // Ações do card
    const acoes = document.createElement('div');
    acoes.className = 'mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-2';

    if (!ehDevolvido) {
      const btnDevolver = document.createElement('button');
      btnDevolver.type = 'button';
      btnDevolver.className =
        'flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-xl bg-emerald-600 px-3 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 transition focus:outline-none focus:ring-2 focus:ring-emerald-500/40';
      btnDevolver.append(criarIconeSvg('check', 'h-4 w-4'), document.createTextNode('Devolver'));
      btnDevolver.addEventListener('click', () => abrirModalDevolucao(item));

      const btnEditar = document.createElement('button');
      btnEditar.type = 'button';
      btnEditar.className =
        'inline-flex items-center justify-center gap-1.5 h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30';
      btnEditar.append(criarIconeSvg('edit', 'h-4 w-4'), document.createTextNode('Editar'));
      btnEditar.addEventListener('click', () => iniciarEdicao(item));

      acoes.append(btnDevolver, btnEditar);
    }

    const btnExcluir = document.createElement('button');
    btnExcluir.type = 'button';
    btnExcluir.className = `${
      ehDevolvido ? 'w-full' : ''
    } inline-flex items-center justify-center gap-1.5 h-9 rounded-xl border border-rose-200 bg-rose-50/70 px-3 text-xs sm:text-sm font-semibold text-rose-700 hover:bg-rose-100 transition focus:outline-none focus:ring-2 focus:ring-rose-500/30`;
    btnExcluir.append(criarIconeSvg('trash', 'h-4 w-4'), document.createTextNode('Excluir'));
    btnExcluir.addEventListener('click', () => abrirModalExclusao(item));

    acoes.appendChild(btnExcluir);
    card.append(corpo, acoes);
    listaItensEl.appendChild(card);
  });
}

function criarLinhaDetalhe(icone, rotulo, valor) {
  const li = document.createElement('li');
  li.className = 'flex items-start gap-2';

  const iconeSpan = document.createElement('span');
  iconeSpan.className = 'mt-0.5 text-slate-400 shrink-0';
  iconeSpan.appendChild(criarIconeSvg(icone, 'h-4 w-4'));

  const texto = document.createElement('span');
  texto.className = 'leading-snug';

  const strong = document.createElement('span');
  strong.className = 'font-medium text-slate-500';
  strong.textContent = `${rotulo}: `;

  const valorSpan = document.createElement('span');
  valorSpan.className = 'font-medium text-slate-800';
  valorSpan.textContent = valor || '—';

  texto.append(strong, valorSpan);
  li.append(iconeSpan, texto);
  return li;
}

// ============================================================================
// Formulário: Cadastro e Edição
// ============================================================================

function iniciarEdicao(item) {
  inputItemId.value = item.id;
  inputDescricao.value = item.descricao;
  selectCategoria.value = String(item.categoria_id);
  selectLocal.value = String(item.local_id);
  definirStatusFormulario(item.status);
  inputDataRegistro.value = item.data_registro ? String(item.data_registro).slice(0, 10) : '';

  tituloFormulario.textContent = `Editando Item #${item.id}`;
  subtituloFormulario.textContent = 'Altere os dados abaixo e clique em atualizar para salvar.';
  btnSalvarTexto.textContent = 'Atualizar Registro';
  btnCancelarEdicao.classList.remove('hidden');

  // Destaque visual para o modo de edição
  secaoFormulario.classList.add('ring-2', 'ring-amber-400/80');
  cabecalhoFormulario.classList.remove('bg-slate-50/80');
  cabecalhoFormulario.classList.add('bg-amber-50/80');
  iconeFormulario.classList.remove('bg-indigo-600');
  iconeFormulario.classList.add('bg-amber-500');
  iconeFormulario.innerHTML = '';
  iconeFormulario.appendChild(criarIconeSvg('edit', 'h-5 w-5'));

  secaoFormulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
  inputDescricao.focus();
}

function resetarFormulario() {
  formItem.reset();
  inputItemId.value = '';
  definirStatusFormulario('encontrado');
  tituloFormulario.textContent = 'Cadastrar Novo Item';
  subtituloFormulario.textContent =
    'Preencha os detalhes do objeto encontrado ou perdido no campus.';
  btnSalvarTexto.textContent = 'Salvar Registro';
  btnCancelarEdicao.classList.add('hidden');

  // Restaura visual padrão do card de formulário
  secaoFormulario.classList.remove('ring-2', 'ring-amber-400/80');
  cabecalhoFormulario.classList.remove('bg-amber-50/80');
  cabecalhoFormulario.classList.add('bg-slate-50/80');
  iconeFormulario.classList.remove('bg-amber-500');
  iconeFormulario.classList.add('bg-indigo-600');
  iconeFormulario.innerHTML = '';
  iconeFormulario.appendChild(criarIconeSvg('plus', 'h-5 w-5'));

  definirDataHoje();
}

formItem.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const idEdicao = inputItemId.value;
  const payload = {
    descricao: inputDescricao.value.trim(),
    categoria_id: Number(selectCategoria.value),
    local_id: Number(selectLocal.value),
    status: obterStatusFormulario(),
    data_registro: inputDataRegistro.value || undefined
  };

  const url = idEdicao ? `${API_URL}/itens/${idEdicao}` : `${API_URL}/itens`;
  const metodo = idEdicao ? 'PUT' : 'POST';

  btnSalvar.disabled = true;
  const textoOriginal = btnSalvarTexto.textContent;
  btnSalvarTexto.textContent = idEdicao ? 'Atualizando...' : 'Salvando...';

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!resposta.ok) {
      const msg = await extrairErroResposta(resposta, 'Erro ao salvar item.');
      throw new Error(msg);
    }

    mostrarToast(
      idEdicao ? 'Item atualizado com sucesso!' : 'Item cadastrado com sucesso!',
      'sucesso'
    );
    resetarFormulario();
    await carregarItens();
  } catch (erro) {
    mostrarToast(erro.message, 'erro');
    btnSalvarTexto.textContent = textoOriginal;
  } finally {
    btnSalvar.disabled = false;
  }
});

btnCancelarEdicao.addEventListener('click', resetarFormulario);

// ============================================================================
// Eventos de Filtros (Chips, KPIs, Selects e Busca)
// ============================================================================

function aplicarFiltroStatus(novoStatus) {
  filtroStatus.value = novoStatus;
  carregarItens();
}

statusChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    aplicarFiltroStatus(chip.dataset.statusChip || '');
  });
});

kpiCards.forEach((card) => {
  card.addEventListener('click', () => {
    aplicarFiltroStatus(card.dataset.kpiStatus || '');
    document.getElementById('titulo-filtros').scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
});

filtroStatus.addEventListener('change', carregarItens);
filtroCategoria.addEventListener('change', carregarItens);
filtroLocal.addEventListener('change', carregarItens);
filtroBusca.addEventListener('input', aplicarBuscaERenderizar);

btnLimparFiltros.addEventListener('click', () => {
  filtroStatus.value = '';
  filtroCategoria.value = '';
  filtroLocal.value = '';
  filtroBusca.value = '';
  carregarItens();
});

// ============================================================================
// Modais (<dialog>) com fechamento ao clicar no backdrop
// ============================================================================

function habilitarFechamentoBackdrop(dialogEl) {
  dialogEl.addEventListener('click', (evento) => {
    if (evento.target === dialogEl) {
      dialogEl.close();
    }
  });
}

habilitarFechamentoBackdrop(modalDevolucao);
habilitarFechamentoBackdrop(modalExclusao);

// Modal de Devolução (PATCH /api/itens/:id/devolver)
function abrirModalDevolucao(item) {
  devolucaoItemId.value = item.id;
  devolucaoResumo.textContent = `Item #${item.id}: "${item.descricao}"`;
  inputRetiradoPor.value = '';
  modalDevolucao.showModal();
  inputRetiradoPor.focus();
}

btnFecharDevolucao.addEventListener('click', () => modalDevolucao.close());

formDevolucao.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const id = devolucaoItemId.value;
  const retiradoPor = inputRetiradoPor.value.trim();

  btnConfirmarDevolucao.disabled = true;
  btnConfirmarDevolucao.textContent = 'Confirmando...';

  try {
    const resposta = await fetch(`${API_URL}/itens/${id}/devolver`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ retirado_por: retiradoPor })
    });

    if (!resposta.ok) {
      const msg = await extrairErroResposta(resposta, 'Não foi possível registrar a devolução.');
      throw new Error(msg);
    }

    modalDevolucao.close();
    mostrarToast('Devolução registrada com sucesso!', 'sucesso');
    await carregarItens();
  } catch (erro) {
    mostrarToast(erro.message, 'erro');
  } finally {
    btnConfirmarDevolucao.disabled = false;
    btnConfirmarDevolucao.textContent = 'Confirmar Devolução';
  }
});

// Modal de Exclusão (DELETE /api/itens/:id)
function abrirModalExclusao(item) {
  exclusaoItemId.value = item.id;
  exclusaoResumo.textContent = `Tem certeza que deseja excluir o item #${item.id} ("${item.descricao}")? Essa ação não pode ser desfeita.`;
  modalExclusao.showModal();
}

btnCancelarExclusao.addEventListener('click', () => modalExclusao.close());

btnConfirmarExclusao.addEventListener('click', async () => {
  const id = exclusaoItemId.value;

  btnConfirmarExclusao.disabled = true;
  btnConfirmarExclusao.textContent = 'Excluindo...';

  try {
    const resposta = await fetch(`${API_URL}/itens/${id}`, {
      method: 'DELETE'
    });

    if (!resposta.ok) {
      const msg = await extrairErroResposta(resposta, 'Erro ao excluir item.');
      throw new Error(msg);
    }

    modalExclusao.close();
    if (inputItemId.value === String(id)) {
      resetarFormulario();
    }
    mostrarToast('Item excluído com sucesso!', 'sucesso');
    await carregarItens();
  } catch (erro) {
    modalExclusao.close();
    mostrarToast(erro.message, 'erro');
  } finally {
    btnConfirmarExclusao.disabled = false;
    btnConfirmarExclusao.textContent = 'Excluir Definitivamente';
  }
});

// ============================================================================
// Inicialização da aplicação
// ============================================================================

document.addEventListener('DOMContentLoaded', async () => {
  definirDataHoje();
  atualizarVisualFiltros();
  await carregarOpcoesAuxiliares();
  await carregarItens();
});
