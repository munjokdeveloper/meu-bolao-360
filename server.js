const path = require("path");
const express = require("express");
const cors = require("cors");

const concursosRoutes = require("./src/routes/concursos");
const jogadoresRoutes = require("./src/routes/jogadores");
const apostasRoutes = require("./src/routes/apostas");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Rotas da API
app.use("/concursos", concursosRoutes);
app.use("/jogadores", jogadoresRoutes);
app.use("/apostas", apostasRoutes);

// Servir frontend
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
