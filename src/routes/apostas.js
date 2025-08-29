const express = require("express");
const router = express.Router();
const {
  listarApostas,
  criarAposta,
  atualizarAposta,
  excluirAposta
} = require("../controllers/apostasController");

router.get("/", listarApostas);
router.post("/", criarAposta);

// identificamos a aposta por :concurso e :jogador
router.put("/:concurso/:jogador", atualizarAposta);
router.delete("/:concurso/:jogador", excluirAposta);

module.exports = router;
