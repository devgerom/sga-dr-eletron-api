const express = require("express");
const router = express.Router();
const autenticarToken = require("../middlewares/auth");
const {
  criarCliente,
  listarClientes,
  obterClientePorId,
  atualizarCliente,
  excluirCliente
} = require("../controllers/clienteController");

// Todas as rotas de clientes exigem token válido
router.use(autenticarToken);

router.post("/", criarCliente);
router.get("/", listarClientes);
router.get("/:id", obterClientePorId);
router.put("/:id", atualizarCliente);
router.delete("/:id", excluirCliente);

module.exports = router;
