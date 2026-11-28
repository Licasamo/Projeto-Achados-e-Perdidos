-- ============================================================================
-- Script SQL - Projeto 2: Achados & Perdidos do Campus
-- Execute este script no SQL Editor do Supabase ou Neon (PostgreSQL)
-- ============================================================================

CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS locais (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS itens (
  id SERIAL PRIMARY KEY,
  descricao TEXT NOT NULL,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
  local_id INTEGER NOT NULL REFERENCES locais(id) ON DELETE RESTRICT,
  data_registro DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'encontrado'
    CHECK (status IN ('perdido', 'encontrado', 'devolvido')),
  retirado_por VARCHAR(120),
  data_devolucao TIMESTAMP
);

-- Dados iniciais para agilizar os selects do front-end e os testes da API
INSERT INTO categorias (nome) VALUES
  ('Eletrônicos'),
  ('Documentos'),
  ('Roupas e Acessórios'),
  ('Chaves e Garrafas')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO locais (nome) VALUES
  ('Bloco A'),
  ('Bloco B'),
  ('Cantina'),
  ('Biblioteca'),
  ('Laboratório de Informática')
ON CONFLICT (nome) DO NOTHING;
