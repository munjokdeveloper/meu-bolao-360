const { readDB, writeDB } = require("../utils/db");

function listarJogadores(req, res) {
  const db = readDB();
  res.json(db.jogadores);
}

function criarJogador(req, res) {
  const db = readDB();
  const { nome, telefone } = req.body;

  if (!nome || !telefone) {
    return res.status(400).json({ error: "Nome e telefone são obrigatórios." });
  }

  if (db.jogadores.some(j => j.telefone === telefone)) {
    return res.status(400).json({ error: "Jogador já cadastrado!" });
  }

  const novo = { nome, telefone };
  db.jogadores.push(novo);
  writeDB(db);
  res.json(novo);
}

function atualizarJogador(req, res) {
  const db = readDB();
  const telefoneAntigo = req.params.telefone; // identificador atual
  const { nome, telefone } = req.body; // possíveis novos dados

  const idx = db.jogadores.findIndex(j => j.telefone === telefoneAntigo);
  if (idx === -1) return res.status(404).json({ error: "Jogador não encontrado." });

  if (!nome || !telefone) {
    return res.status(400).json({ error: "Nome e telefone são obrigatórios." });
  }

  // Se mudou o telefone, garantir que não colida com outro
  if (telefone !== telefoneAntigo && db.jogadores.some(j => j.telefone === telefone)) {
    return res.status(400).json({ error: "Já existe jogador com esse telefone." });
  }

  db.jogadores[idx] = { nome, telefone };

  // (Opcional) Atualizar telefone em apostas para manter consistência
  // Como apostas usam apenas 'jogador' (nome) e não telefone, não é necessário aqui.

  writeDB(db);
  res.json(db.jogadores[idx]);
}

function excluirJogador(req, res) {
  const db = readDB();
  const telefone = req.params.telefone;

  const idx = db.jogadores.findIndex(j => j.telefone === telefone);
  if (idx === -1) return res.status(404).json({ error: "Jogador não encontrado." });

  // Bloquear exclusão se existir aposta ativa? (opcional)
  // Atualmente vamos permitir excluir sem alterar apostas históricas (elas guardam só o nome).

  const [removido] = db.jogadores.splice(idx, 1);
  writeDB(db);
  res.json({ success: true, jogador: removido });
}

module.exports = {
  listarJogadores,
  criarJogador,
  atualizarJogador,
  excluirJogador,
};
