const express = require("express");
const router = express.Router();
const {
  listarConcursos,
  criarConcurso,
  informarResultado,
  relatorioConcurso
} = require("../controllers/concursosController");

router.get("/", listarConcursos);
router.post("/", criarConcurso);
router.put("/:id", informarResultado);
router.get("/:id/relatorio", relatorioConcurso);

module.exports = router;
