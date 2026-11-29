require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const ordemServicoRoutes = require('./routes/ordemServicoRoutes');
const clienteRoutes = require('./routes/clienteRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);

app.use('/categorias', categoriaRoutes);

app.use('/ordens-servico', ordemServicoRoutes);

app.use('/clientes', clienteRoutes);

app.get('/', (req, res) => res.json({ message: 'API SGA - Dr. Eletron rodando!' }));

const authMiddleware = require('./middlewares/authMiddleware');
app.get('/perfil', authMiddleware, (req, res) => {
  res.json({ message: 'Acesso autorizado!', usuarioId: req.usuarioId });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));
