const { readDB, writeDB } = require("../utils/db");

function listarApostas(req, res) {
  const db = readDB();
  res.json(db.apostas);
}

function criarAposta(req, res) {
  const db = readDB();
  const { concurso, jogador, dezenas, milhar } = req.body;

  const c = db.concursos.find(c => c.concurso === concurso);
  if (!c) return res.status(400).json({ error: "Concurso não encontrado" });

  let concursoAposta = db.apostas.find(a => a.concurso === concurso);
  if (!concursoAposta) {
    concursoAposta = { concurso, apostadores: [] };
    db.apostas.push(concursoAposta);
  }

  if (concursoAposta.apostadores.some(a => a.jogador === jogador)) {
    return res.status(400).json({ error: "Jogador já apostou neste concurso" });
  }

  concursoAposta.apostadores.push({ jogador, dezenas, milhar });
  writeDB(db);
  res.json(concursoAposta);
}

/**
 * PUT /apostas/:concurso/:jogador
 * Body: { dezenas, milhar }
 */
function atualizarAposta(req, res) {
  const db = readDB();
  const { concurso, jogador } = req.params;
  const { dezenas, milhar } = req.body;

  const bloco = db.apostas.find(a => a.concurso === concurso);
  if (!bloco) return res.status(404).json({ error: "Concurso sem apostas" });

  const idx = bloco.apostadores.findIndex(a => a.jogador === jogador);
  if (idx === -1) return res.status(404).json({ error: "Aposta desse jogador não encontrada" });

  // Atualiza somente os campos enviados
  if (Array.isArray(dezenas)) bloco.apostadores[idx].dezenas = dezenas;
  if (typeof milhar !== "undefined") bloco.apostadores[idx].milhar = milhar;

  writeDB(db);
  res.json({ success: true, aposta: bloco.apostadores[idx] });
}

/**
 * DELETE /apostas/:concurso/:jogador
 */
function excluirAposta(req, res) {
  const db = readDB();
  const { concurso, jogador } = req.params;

  const blocoIndex = db.apostas.findIndex(a => a.concurso === concurso);
  if (blocoIndex === -1) return res.status(404).json({ error: "Concurso sem apostas" });

  const bloco = db.apostas[blocoIndex];
  const idx = bloco.apostadores.findIndex(a => a.jogador === jogador);
  if (idx === -1) return res.status(404).json({ error: "Aporta desse jogador não encontrada" });

  const [removida] = bloco.apostadores.splice(idx, 1);

  // Se não ficou ninguém apostando nesse concurso, remove o bloco para manter o JSON limpo
  if (bloco.apostadores.length === 0) {
    db.apostas.splice(blocoIndex, 1);
  }

  writeDB(db);
  res.json({ success: true, aposta: removida });
}

module.exports = { listarApostas, criarAposta, atualizarAposta, excluirAposta };
