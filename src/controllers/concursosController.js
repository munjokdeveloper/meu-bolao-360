const { readDB, writeDB } = require("../utils/db");

function listarConcursos(req, res) {
  const db = readDB();
  res.json(db.concursos);
}

function criarConcurso(req, res) {
  const db = readDB();
  const { concurso, quantidade_apostadores, data, hora } = req.body;

  if (db.concursos.some(c => c.concurso === concurso)) {
    return res.status(400).json({ error: "Concurso já existe!" });
  }

  const novo = {
    concurso,
    quantidade_apostadores,
    loteria: "federal",
    data,
    hora,
    dezenas_sorteadas: [],
    milhar_sorteada: ""
  };

  db.concursos.push(novo);
  writeDB(db);
  res.json(novo);
}

function informarResultado(req, res) {
  const db = readDB();
  const { id } = req.params;
  const { dezenas_sorteadas, milhar_sorteada } = req.body;

  const concurso = db.concursos.find(c => c.concurso === id);
  if (!concurso) return res.status(404).json({ error: "Concurso não encontrado" });

  concurso.dezenas_sorteadas = dezenas_sorteadas;
  concurso.milhar_sorteada = milhar_sorteada;

  writeDB(db);
  res.json(concurso);
}

function relatorioConcurso(req, res) {
  const db = readDB();
  const { id } = req.params;

  const concurso = db.concursos.find(c => c.concurso === id);
  if (!concurso) return res.status(404).json({ error: "Concurso não encontrado" });

  const semDezenas = !Array.isArray(concurso.dezenas_sorteadas) || concurso.dezenas_sorteadas.length === 0;
  const semMilhar = !concurso.milhar_sorteada || String(concurso.milhar_sorteada).trim() === "";
  if (semDezenas || semMilhar) {
    return res.status(400).json({ error: "Concurso ainda não possui resultado informado." });
  }

  const bloco = db.apostas.find(a => a.concurso === id);
  const apostas = bloco ? bloco.apostadores : [];

  const dezenasSorteadas = (concurso.dezenas_sorteadas || []).map(String);

  const resultados = apostas.map(ap => {
    const dezenasApostadas = (ap.dezenas || []).map(String);
    const acertos = dezenasApostadas.filter(d => dezenasSorteadas.includes(d));
    const erros = dezenasApostadas.filter(d => !dezenasSorteadas.includes(d));
    const acertouMilhar = String(ap.milhar) === String(concurso.milhar_sorteada);
    return {
      jogador: ap.jogador,
      dezenas_apostadas: dezenasApostadas,
      acertos_dezenas: acertos,
      erros_dezenas: erros,
      quantidade_acertos: acertos.length,
      milhar_apostada: String(ap.milhar),
      acertou_milhar: acertouMilhar
    };
  });

  resultados.sort((a, b) => {
    if (b.quantidade_acertos !== a.quantidade_acertos) return b.quantidade_acertos - a.quantidade_acertos;
    return (b.acertou_milhar === a.acertou_milhar) ? 0 : (b.acertou_milhar ? 1 : -1);
  });

  res.json({
    concurso: concurso.concurso,
    data: concurso.data,
    hora: concurso.hora,
    dezenas_sorteadas: concurso.dezenas_sorteadas.map(String),
    milhar_sorteada: String(concurso.milhar_sorteada),
    total_apostas: resultados.length,
    resultados
  });
}

module.exports = { listarConcursos, criarConcurso, informarResultado, relatorioConcurso };
