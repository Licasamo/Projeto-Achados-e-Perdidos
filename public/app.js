// ============================================================================
// Consumo da API REST com fetch() e manipulação do DOM
// ============================================================================

const API_URL = '/api';

// Referências dos elementos do DOM
const toastEl = document.getElementById('toast');
const formItem = document.getElementById('form-item');
const tituloFormulario = document.getElementById('titulo-formulario');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');
const btnSalvar = document.getElementById('btn-salvar');

const inputItemId = document.getElementById('item-id');
const inputDescricao = document.getElementById('descricao');
const selectCategoria = document.getElementById('categoria_id');
const selectLocal = document.getElementById('local_id');
const selectStatus = document.getElementById('status');
const inputDataRegistro = document.getElementById('data_registro');

const filtroStatus = document.getElementById('filtro-status');
const filtroCategoria = document.getElementById('filtro-categoria');
const btnLimparFiltros = document.getElementById('btn-limpar-filtros');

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

// Modal de Exclusão
const modalExclusao = document.getElementById('modal-exclusao');
const exclusaoItemId = document.getElementById('exclusao-item-id');
const exclusaoResumo = document.getElementById('exclusao-item-resumo');
const btnCancelarExclusao = document.getElementById('btn-cancelar-exclusao');
const btnConfirmarExclusao = document.getElementById('btn-confirmar-exclusao');

let timerToast = null;

// Exibe mensagem temporária de sucesso ou erro
function mostrarToast(mensagem, tipo = 'sucesso') {
  toastEl.textContent = mensagem;
  toastEl.className = `toast toast-${tipo}`;
  clearTimeout(timerToast);
  timerToast = setTimeout(() => {
    toastEl.classList.add('oculto');
  }, 4500);
}

// Formata data ISO (AAAA-MM-DD ou timestamp) para padrão brasileiro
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

  // Datas puras (DATE) vêm como YYYY-MM-DDT00:00:00.000Z; usar UTC evita deslocamento de fuso
  const parteData = String(valor).slice(0, 10);
  const [ano, mes, dia] = parteData.split('-');
  if (ano && mes && dia) {
    return `${dia}/${mes}/${ano}`;
  }
  return data.toLocaleDateString('pt-BR');
}

// Define a data de hoje no input de data como padrão
function definirDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  inputDataRegistro.value = `${ano}-${mes}-${dia}`;
}

// Extrai o erro JSON retornado pela API ou usa fallback genérico
async function extrairErroResposta(resposta, fallback) {
  try {
    const corpo = await resposta.json();
    if (corpo && corpo.erro) return corpo.erro;
  } catch {
    // Resposta sem corpo JSON
  }
  return fallback;
}

// Carrega categorias e locais para preencher os selects do formulário e filtros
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

// Busca itens na API aplicando os filtros via query string (?status=...&categoria=...)
async function carregarItens() {
  estadoListaEl.textContent = 'Carregando registros...';
  estadoListaEl.classList.remove('oculto');
  listaItensEl.innerHTML = '';

  const params = new URLSearchParams();
  if (filtroStatus.value) params.set('status', filtroStatus.value);
  if (filtroCategoria.value) params.set('categoria', filtroCategoria.value);

  const queryString = params.toString();
  const url = queryString ? `${API_URL}/itens?${queryString}` : `${API_URL}/itens`;

  try {
    const resposta = await fetch(url);
    if (!resposta.ok) {
      const msg = await extrairErroResposta(resposta, 'Erro ao carregar os itens.');
      throw new Error(msg);
    }

    const itens = await resposta.json();
    atualizarContadores(itens);
    renderizarItens(itens);
  } catch (erro) {
    estadoListaEl.textContent = erro.message || 'Falha ao carregar itens.';
    estadoListaEl.classList.remove('oculto');
  }
}

function atualizarContadores(itens) {
  countTotalEl.textContent = itens.length;
  countEncontradosEl.textContent = itens.filter((i) => i.status === 'encontrado').length;
  countPerdidosEl.textContent = itens.filter((i) => i.status === 'perdido').length;
  countDevolvidosEl.textContent = itens.filter((i) => i.status === 'devolvido').length;
}

// Renderiza os cards de forma segura usando createElement e textContent
function renderizarItens(itens) {
  listaItensEl.innerHTML = '';

  if (itens.length === 0) {
    estadoListaEl.textContent = 'Nenhum item encontrado com os filtros selecionados.';
    estadoListaEl.classList.remove('oculto');
    return;
  }

  estadoListaEl.classList.add('oculto');

  const rotulosStatus = {
    encontrado: 'Encontrado',
    perdido: 'Perdido',
    devolvido: 'Devolvido'
  };

  itens.forEach((item) => {
    const card = document.createElement('article');
    card.className = `card-item status-${item.status}`;

    // Topo do card (badge de status + ID)
    const topo = document.createElement('div');
    topo.className = 'card-topo';

    const badge = document.createElement('span');
    badge.className = `badge-status badge-${item.status}`;
    badge.textContent = rotulosStatus[item.status] || item.status;

    const idSpan = document.createElement('span');
    idSpan.className = 'item-id';
    idSpan.textContent = `#${item.id}`;

    topo.append(badge, idSpan);

    // Descrição
    const descricao = document.createElement('p');
    descricao.className = 'card-descricao';
    descricao.textContent = item.descricao;

    // Lista de detalhes
    const detalhes = document.createElement('ul');
    detalhes.className = 'card-detalhes';
    detalhes.append(
      criarLinhaDetalhe('Categoria:', item.categoria_nome),
      criarLinhaDetalhe('Local:', item.local_nome),
      criarLinhaDetalhe('Registrado em:', formatarData(item.data_registro))
    );

    const corpo = document.createElement('div');
    corpo.append(topo, descricao, detalhes);

    // Dados da devolução, quando devolvido
    if (item.status === 'devolvido') {
      const boxDevolucao = document.createElement('div');
      boxDevolucao.className = 'box-devolucao';

      const pRetirado = document.createElement('p');
      const strongRetirado = document.createElement('strong');
      strongRetirado.textContent = 'Retirado por: ';
      pRetirado.append(strongRetirado, document.createTextNode(item.retirado_por || '—'));

      const pData = document.createElement('p');
      const strongData = document.createElement('strong');
      strongData.textContent = 'Devolvido em: ';
      pData.append(strongData, document.createTextNode(formatarData(item.data_devolucao, true)));

      boxDevolucao.append(pRetirado, pData);
      corpo.appendChild(boxDevolucao);
    }

    // Botões de ação
    const acoes = document.createElement('div');
    acoes.className = 'card-acoes';

    if (item.status !== 'devolvido') {
      const btnDevolver = document.createElement('button');
      btnDevolver.type = 'button';
      btnDevolver.className = 'btn btn-sucesso';
      btnDevolver.textContent = 'Registrar Devolução';
      btnDevolver.addEventListener('click', () => abrirModalDevolucao(item));

      const btnEditar = document.createElement('button');
      btnEditar.type = 'button';
      btnEditar.className = 'btn btn-secundario';
      btnEditar.textContent = 'Editar';
      btnEditar.addEventListener('click', () => iniciarEdicao(item));

      acoes.append(btnDevolver, btnEditar);
    }

    const btnExcluir = document.createElement('button');
    btnExcluir.type = 'button';
    btnExcluir.className = 'btn btn-perigo';
    btnExcluir.textContent = 'Excluir';
    btnExcluir.addEventListener('click', () => abrirModalExclusao(item));

    acoes.appendChild(btnExcluir);
    card.append(corpo, acoes);
    listaItensEl.appendChild(card);
  });
}

function criarLinhaDetalhe(rotulo, valor) {
  const li = document.createElement('li');
  const strong = document.createElement('strong');
  strong.textContent = `${rotulo} `;
  li.append(strong, document.createTextNode(valor || '—'));
  return li;
}

// Preenche o formulário para edição de um item existente
function iniciarEdicao(item) {
  inputItemId.value = item.id;
  inputDescricao.value = item.descricao;
  selectCategoria.value = String(item.categoria_id);
  selectLocal.value = String(item.local_id);
  selectStatus.value = item.status;
  inputDataRegistro.value = item.data_registro ? String(item.data_registro).slice(0, 10) : '';

  tituloFormulario.textContent = `Editando Item #${item.id}`;
  btnSalvar.textContent = 'Atualizar Registro';
  btnCancelarEdicao.classList.remove('oculto');

  document.getElementById('secao-formulario').scrollIntoView({ behavior: 'smooth' });
  inputDescricao.focus();
}

function resetarFormulario() {
  formItem.reset();
  inputItemId.value = '';
  tituloFormulario.textContent = 'Cadastrar Novo Item';
  btnSalvar.textContent = 'Salvar Registro';
  btnCancelarEdicao.classList.add('oculto');
  definirDataHoje();
}

// Envio do formulário (POST para criar ou PUT para atualizar)
formItem.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const idEdicao = inputItemId.value;
  const payload = {
    descricao: inputDescricao.value.trim(),
    categoria_id: Number(selectCategoria.value),
    local_id: Number(selectLocal.value),
    status: selectStatus.value,
    data_registro: inputDataRegistro.value || undefined
  };

  const url = idEdicao ? `${API_URL}/itens/${idEdicao}` : `${API_URL}/itens`;
  const metodo = idEdicao ? 'PUT' : 'POST';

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
  }
});

btnCancelarEdicao.addEventListener('click', resetarFormulario);

// Filtros dinâmicos
filtroStatus.addEventListener('change', carregarItens);
filtroCategoria.addEventListener('change', carregarItens);
btnLimparFiltros.addEventListener('click', () => {
  filtroStatus.value = '';
  filtroCategoria.value = '';
  carregarItens();
});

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
  }
});

// Modal de Exclusão (DELETE /api/itens/:id)
function abrirModalExclusao(item) {
  exclusaoItemId.value = item.id;
  exclusaoResumo.textContent = `Tem certeza que deseja excluir o item #${item.id} ("${item.descricao}")?`;
  modalExclusao.showModal();
}

btnCancelarExclusao.addEventListener('click', () => modalExclusao.close());

btnConfirmarExclusao.addEventListener('click', async () => {
  const id = exclusaoItemId.value;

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
  }
});

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', async () => {
  definirDataHoje();
  await carregarOpcoesAuxiliares();
  await carregarItens();
});
