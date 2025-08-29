const express = require("express");
const router = express.Router();
const {
  listarJogadores,
  criarJogador,
  atualizarJogador,
  excluirJogador,
} = require("../controllers/jogadoresController");

router.get("/", listarJogadores);
router.post("/", criarJogador);

// Usamos o telefone como identificador de rota (chave única)
router.put("/:telefone", atualizarJogador);
router.delete("/:telefone", excluirJogador);

module.exports = router;
