const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const {
  criarCliente,
  listarClientes,
  obterClientePorId,
  atualizarCliente,
  excluirCliente
} = require('../controllers/clienteController');

router.use(authMiddleware);

router.post('/', criarCliente);
router.get('/', listarClientes);
router.get('/:id', obterClientePorId);
router.put('/:id', atualizarCliente);
router.delete('/:id', excluirCliente);

module.exports = router;
