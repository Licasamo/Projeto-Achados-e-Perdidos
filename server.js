const path = require('path');

// Carrega as variáveis de ambiente do arquivo .env (como DATABASE_URL e PORT)
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para interpretar requisições com corpo no formato JSON
app.use(express.json());

// Middleware de tratamento para JSON malformado enviado no corpo da requisição (400 Bad Request)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }
  return next(err);
});

// Serve os arquivos estáticos do front-end (HTML, CSS e JS) a partir da pasta "public"
app.use(express.static(path.join(__dirname, 'public')));

// Verifica se a string de conexão com o banco foi configurada corretamente
const databaseUrl = process.env.DATABASE_URL || '';
const ehBancoLocal = databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');

// Configuração do pool de conexões com o PostgreSQL em nuvem (Supabase / Neon)
const pool = new Pool({
  connectionString: databaseUrl,
  ssl: ehBancoLocal ? false : { rejectUnauthorized: false }
});

// ============================================================================
// FUNÇÕES AUXILIARES DE VALIDAÇÃO E CONSULTA
// ============================================================================

// Valida se o ID informado é um número inteiro positivo
function validarId(id) {
  const numero = Number(id);
  return Number.isInteger(numero) && numero > 0;
}

// Verifica se um valor é uma string não vazia após remover espaços
function textoValido(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

// Valida se a data informada está no formato AAAA-MM-DD e representa uma data real
function validarDataIso(dataStr) {
  if (typeof dataStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dataStr)) {
    return false;
  }
  const [ano, mes, dia] = dataStr.split('-').map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia
  );
}

// Busca um item completo (com os nomes de categoria e local via JOIN) pelo ID
async function buscarItemDetalhadoPorId(id) {
  const resultado = await pool.query(
    `SELECT
       i.id,
       i.descricao,
       i.categoria_id,
       c.nome AS categoria_nome,
       i.local_id,
       l.nome AS local_nome,
       i.data_registro,
       i.status,
       i.retirado_por,
       i.data_devolucao
     FROM itens i
     INNER JOIN categorias c ON i.categoria_id = c.id
     INNER JOIN locais l ON i.local_id = l.id
     WHERE i.id = $1`,
    [id]
  );
  return resultado.rows[0] || null;
}

// ============================================================================
// CRUD COMPARTILHADO PARA ENTIDADES AUXILIARES (CATEGORIAS E LOCAIS)
// ============================================================================

/**
 * Registra as 5 rotas CRUD (GET geral, GET /:id, POST, PUT /:id, DELETE /:id)
 * para entidades simples que possuem "id" e "nome" único e bloqueio 409 na exclusão
 * caso existam itens vinculados na tabela "itens".
 */
function registrarCrudEntidadeAuxiliar({ rotaBase, tabela, colunaFk, artigo, nomeSingular }) {
  const generoFeminino = artigo === 'a';
  const naoEncontrado = `${nomeSingular} não encontrad${generoFeminino ? 'a' : 'o'}.`;
  const jaExiste = `Já existe ${generoFeminino ? 'uma' : 'um'} ${nomeSingular.toLowerCase()} com este nome.`;
  const idInvalido = `ID de ${nomeSingular.toLowerCase()} inválido.`;
  const nomeObrigatorio = `O campo "nome" d${artigo} ${nomeSingular.toLowerCase()} é obrigatório.`;
  const vinculadoErro = `Não é possível excluir est${generoFeminino ? 'a' : 'e'} ${nomeSingular.toLowerCase()} pois existem itens vinculados a el${generoFeminino ? 'a' : 'e'}.`;

  // GET /api/<recurso> - Lista todos os registros ordenados por nome
  app.get(rotaBase, async (req, res) => {
    try {
      const resultado = await pool.query(`SELECT * FROM ${tabela} ORDER BY nome ASC`);
      return res.status(200).json(resultado.rows);
    } catch (erro) {
      console.error(`Erro ao listar ${tabela}:`, erro);
      return res.status(500).json({ erro: `Erro interno ao buscar ${tabela}.` });
    }
  });

  // GET /api/<recurso>/:id - Busca um registro específico pelo ID
  app.get(`${rotaBase}/:id`, async (req, res) => {
    const { id } = req.params;
    if (!validarId(id)) {
      return res.status(400).json({ erro: idInvalido });
    }

    try {
      const resultado = await pool.query(`SELECT * FROM ${tabela} WHERE id = $1`, [id]);
      if (resultado.rows.length === 0) {
        return res.status(404).json({ erro: naoEncontrado });
      }
      return res.status(200).json(resultado.rows[0]);
    } catch (erro) {
      console.error(`Erro ao buscar ${nomeSingular.toLowerCase()}:`, erro);
      return res.status(500).json({ erro: `Erro interno ao buscar ${nomeSingular.toLowerCase()}.` });
    }
  });

  // POST /api/<recurso> - Cadastra um novo registro
  app.post(rotaBase, async (req, res) => {
    const { nome } = req.body || {};
    if (!textoValido(nome)) {
      return res.status(400).json({ erro: nomeObrigatorio });
    }

    try {
      const resultado = await pool.query(
        `INSERT INTO ${tabela} (nome) VALUES ($1) RETURNING *`,
        [nome.trim()]
      );
      return res.status(201).json(resultado.rows[0]);
    } catch (erro) {
      // Código 23505 no PostgreSQL indica violação de restrição UNIQUE (nome duplicado)
      if (erro.code === '23505') {
        return res.status(409).json({ erro: jaExiste });
      }
      console.error(`Erro ao criar ${nomeSingular.toLowerCase()}:`, erro);
      return res.status(500).json({ erro: `Erro interno ao cadastrar ${nomeSingular.toLowerCase()}.` });
    }
  });

  // PUT /api/<recurso>/:id - Atualiza o nome de um registro existente
  app.put(`${rotaBase}/:id`, async (req, res) => {
    const { id } = req.params;
    const { nome } = req.body || {};

    if (!validarId(id)) {
      return res.status(400).json({ erro: idInvalido });
    }
    if (!textoValido(nome)) {
      return res.status(400).json({ erro: nomeObrigatorio });
    }

    try {
      const resultado = await pool.query(
        `UPDATE ${tabela} SET nome = $1 WHERE id = $2 RETURNING *`,
        [nome.trim(), id]
      );
      if (resultado.rows.length === 0) {
        return res.status(404).json({ erro: naoEncontrado });
      }
      return res.status(200).json(resultado.rows[0]);
    } catch (erro) {
      if (erro.code === '23505') {
        return res.status(409).json({ erro: jaExiste });
      }
      console.error(`Erro ao atualizar ${nomeSingular.toLowerCase()}:`, erro);
      return res.status(500).json({ erro: `Erro interno ao atualizar ${nomeSingular.toLowerCase()}.` });
    }
  });

  // DELETE /api/<recurso>/:id - Remove o registro (bloqueia com 409 se houver itens vinculados)
  app.delete(`${rotaBase}/:id`, async (req, res) => {
    const { id } = req.params;
    if (!validarId(id)) {
      return res.status(400).json({ erro: idInvalido });
    }

    try {
      const registro = await pool.query(`SELECT id FROM ${tabela} WHERE id = $1`, [id]);
      if (registro.rows.length === 0) {
        return res.status(404).json({ erro: naoEncontrado });
      }

      // Regra de negócio: impedir exclusão se houver itens vinculados (409 Conflict)
      const itensVinculados = await pool.query(
        `SELECT COUNT(*) FROM itens WHERE ${colunaFk} = $1`,
        [id]
      );
      if (Number(itensVinculados.rows[0].count) > 0) {
        return res.status(409).json({ erro: vinculadoErro });
      }

      await pool.query(`DELETE FROM ${tabela} WHERE id = $1`, [id]);
      return res.status(204).send();
    } catch (erro) {
      console.error(`Erro ao excluir ${nomeSingular.toLowerCase()}:`, erro);
      return res.status(500).json({ erro: `Erro interno ao excluir ${nomeSingular.toLowerCase()}.` });
    }
  });
}

// Registra as rotas de /api/categorias e /api/locais
registrarCrudEntidadeAuxiliar({
  rotaBase: '/api/categorias',
  tabela: 'categorias',
  colunaFk: 'categoria_id',
  artigo: 'a',
  nomeSingular: 'Categoria'
});

registrarCrudEntidadeAuxiliar({
  rotaBase: '/api/locais',
  tabela: 'locais',
  colunaFk: 'local_id',
  artigo: 'o',
  nomeSingular: 'Local'
});

// ============================================================================
// ROTAS DE ITENS (/api/itens)
// ============================================================================

// GET /api/itens - Lista itens com suporte a filtros por query string (?status=...&categoria=...)
app.get('/api/itens', async (req, res) => {
  const { status, categoria, local } = req.query;

  let query = `
    SELECT
      i.id,
      i.descricao,
      i.categoria_id,
      c.nome AS categoria_nome,
      i.local_id,
      l.nome AS local_nome,
      i.data_registro,
      i.status,
      i.retirado_por,
      i.data_devolucao
    FROM itens i
    INNER JOIN categorias c ON i.categoria_id = c.id
    INNER JOIN locais l ON i.local_id = l.id
  `;

  const condicoes = [];
  const valores = [];

  // Filtro opcional por status (?status=encontrado | perdido | devolvido)
  if (status) {
    const statusPermitidos = ['perdido', 'encontrado', 'devolvido'];
    if (!statusPermitidos.includes(status)) {
      return res.status(400).json({
        erro: 'Status inválido. Use: perdido, encontrado ou devolvido.'
      });
    }
    valores.push(status);
    condicoes.push(`i.status = $${valores.length}`);
  }

  // Filtro opcional por ID da categoria (?categoria=1)
  if (categoria) {
    if (!validarId(categoria)) {
      return res.status(400).json({ erro: 'O parâmetro "categoria" deve ser um ID numérico válido.' });
    }
    valores.push(Number(categoria));
    condicoes.push(`i.categoria_id = $${valores.length}`);
  }

  // Filtro opcional por ID do local (?local=1)
  if (local) {
    if (!validarId(local)) {
      return res.status(400).json({ erro: 'O parâmetro "local" deve ser um ID numérico válido.' });
    }
    valores.push(Number(local));
    condicoes.push(`i.local_id = $${valores.length}`);
  }

  if (condicoes.length > 0) {
    query += ' WHERE ' + condicoes.join(' AND ');
  }

  query += ' ORDER BY i.id DESC';

  try {
    const resultado = await pool.query(query, valores);
    return res.status(200).json(resultado.rows);
  } catch (erro) {
    console.error('Erro ao listar itens:', erro);
    return res.status(500).json({ erro: 'Erro interno ao buscar itens.' });
  }
});

// GET /api/itens/:id - Busca um item específico pelo ID
app.get('/api/itens/:id', async (req, res) => {
  const { id } = req.params;
  if (!validarId(id)) {
    return res.status(400).json({ erro: 'ID do item inválido.' });
  }

  try {
    const item = await buscarItemDetalhadoPorId(id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado.' });
    }
    return res.status(200).json(item);
  } catch (erro) {
    console.error('Erro ao buscar item:', erro);
    return res.status(500).json({ erro: 'Erro interno ao buscar item.' });
  }
});

// POST /api/itens - Cadastra um novo item perdido ou encontrado
app.post('/api/itens', async (req, res) => {
  const { descricao, categoria_id, local_id, data_registro, status } = req.body || {};

  // Validação dos campos obrigatórios
  if (!textoValido(descricao) || !categoria_id || !local_id) {
    return res.status(400).json({
      erro: 'Os campos "descricao", "categoria_id" e "local_id" são obrigatórios.'
    });
  }

  if (!validarId(categoria_id) || !validarId(local_id)) {
    return res.status(400).json({
      erro: 'Os campos "categoria_id" e "local_id" devem ser IDs numéricos válidos.'
    });
  }

  if (data_registro && !validarDataIso(data_registro)) {
    return res.status(400).json({
      erro: 'O campo "data_registro" deve estar no formato válido AAAA-MM-DD.'
    });
  }

  const statusFinal = status || 'encontrado';
  if (!['perdido', 'encontrado'].includes(statusFinal)) {
    return res.status(400).json({
      erro: 'Ao cadastrar, o status deve ser "perdido" ou "encontrado".'
    });
  }

  try {
    const inserido = await pool.query(
      `INSERT INTO itens (descricao, categoria_id, local_id, data_registro, status)
       VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE), $5)
       RETURNING id`,
      [descricao.trim(), Number(categoria_id), Number(local_id), data_registro || null, statusFinal]
    );

    const itemCompleto = await buscarItemDetalhadoPorId(inserido.rows[0].id);
    return res.status(201).json(itemCompleto);
  } catch (erro) {
    // Código 23503 indica chave estrangeira inexistente (categoria_id ou local_id não existe)
    if (erro.code === '23503') {
      return res.status(400).json({ erro: 'Categoria ou local informado não existe.' });
    }
    console.error('Erro ao cadastrar item:', erro);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar item.' });
  }
});

// PUT /api/itens/:id - Edita os dados de um item (bloqueia com 409 se já estiver devolvido)
app.put('/api/itens/:id', async (req, res) => {
  const { id } = req.params;
  const { descricao, categoria_id, local_id, data_registro, status } = req.body || {};

  if (!validarId(id)) {
    return res.status(400).json({ erro: 'ID do item inválido.' });
  }

  if (!textoValido(descricao) || !categoria_id || !local_id) {
    return res.status(400).json({
      erro: 'Os campos "descricao", "categoria_id" e "local_id" são obrigatórios.'
    });
  }

  if (!validarId(categoria_id) || !validarId(local_id)) {
    return res.status(400).json({
      erro: 'Os campos "categoria_id" e "local_id" devem ser IDs numéricos válidos.'
    });
  }

  if (data_registro && !validarDataIso(data_registro)) {
    return res.status(400).json({
      erro: 'O campo "data_registro" deve estar no formato válido AAAA-MM-DD.'
    });
  }

  try {
    // Busca o item atual para verificar existência e aplicar a regra de negócio
    const itemAtual = await pool.query('SELECT * FROM itens WHERE id = $1', [id]);
    if (itemAtual.rows.length === 0) {
      return res.status(404).json({ erro: 'Item não encontrado.' });
    }

    // Regra de negócio: item já devolvido não pode ser editado (409 Conflict)
    if (itemAtual.rows[0].status === 'devolvido') {
      return res.status(409).json({
        erro: 'Este item já foi devolvido e não pode mais ser editado.'
      });
    }

    const novoStatus = status || itemAtual.rows[0].status;
    if (!['perdido', 'encontrado'].includes(novoStatus)) {
      return res.status(400).json({
        erro: 'Status inválido para edição. Use "perdido" ou "encontrado" (para devolver, use PATCH /devolver).'
      });
    }

    await pool.query(
      `UPDATE itens
       SET descricao = $1,
           categoria_id = $2,
           local_id = $3,
           data_registro = COALESCE($4::date, data_registro),
           status = $5
       WHERE id = $6`,
      [descricao.trim(), Number(categoria_id), Number(local_id), data_registro || null, novoStatus, id]
    );

    const itemAtualizado = await buscarItemDetalhadoPorId(id);
    return res.status(200).json(itemAtualizado);
  } catch (erro) {
    if (erro.code === '23503') {
      return res.status(400).json({ erro: 'Categoria ou local informado não existe.' });
    }
    console.error('Erro ao atualizar item:', erro);
    return res.status(500).json({ erro: 'Erro interno ao atualizar item.' });
  }
});

// PATCH /api/itens/:id/devolver - Registra a devolução de um item ao dono
app.patch('/api/itens/:id/devolver', async (req, res) => {
  const { id } = req.params;
  const { retirado_por } = req.body || {};

  if (!validarId(id)) {
    return res.status(400).json({ erro: 'ID do item inválido.' });
  }

  if (!textoValido(retirado_por)) {
    return res.status(400).json({
      erro: 'Informe o nome de quem retirou o item no campo "retirado_por".'
    });
  }

  try {
    const itemAtual = await pool.query('SELECT * FROM itens WHERE id = $1', [id]);
    if (itemAtual.rows.length === 0) {
      return res.status(404).json({ erro: 'Item não encontrado.' });
    }

    // Regra de negócio: item já devolvido não pode ser devolvido novamente (409 Conflict)
    if (itemAtual.rows[0].status === 'devolvido') {
      return res.status(409).json({
        erro: 'Este item já consta como devolvido no sistema.'
      });
    }

    await pool.query(
      `UPDATE itens
       SET status = 'devolvido',
           retirado_por = $1,
           data_devolucao = NOW()
       WHERE id = $2`,
      [retirado_por.trim(), id]
    );

    const itemDevolvido = await buscarItemDetalhadoPorId(id);
    return res.status(200).json(itemDevolvido);
  } catch (erro) {
    console.error('Erro ao registrar devolução:', erro);
    return res.status(500).json({ erro: 'Erro interno ao registrar devolução.' });
  }
});

// DELETE /api/itens/:id - Exclui um item do banco de dados
app.delete('/api/itens/:id', async (req, res) => {
  const { id } = req.params;
  if (!validarId(id)) {
    return res.status(400).json({ erro: 'ID do item inválido.' });
  }

  try {
    const resultado = await pool.query('DELETE FROM itens WHERE id = $1 RETURNING id', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Item não encontrado.' });
    }
    return res.status(204).send();
  } catch (erro) {
    console.error('Erro ao excluir item:', erro);
    return res.status(500).json({ erro: 'Erro interno ao excluir item.' });
  }
});

// Retorna 404 em JSON caso uma rota da API inexistente seja chamada
app.use('/api', (req, res) => {
  return res.status(404).json({ erro: 'Rota da API não encontrada.' });
});

// Inicializa o servidor na porta configurada apenas quando executado diretamente
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

module.exports = { app, pool };
