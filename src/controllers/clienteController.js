const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const TIPOS_VALIDOS = ["PF", "PJ"];

function validarPayloadCliente({ tipo, nome, documento, telefone }, parcial = false) {
  const erros = [];

  if (!parcial || tipo !== undefined) {
    const tipoNorm = typeof tipo === "string" ? tipo.trim().toUpperCase() : "";
    if (!TIPOS_VALIDOS.includes(tipoNorm)) {
      erros.push("O campo 'tipo' deve ser 'PF' ou 'PJ'.");
    }
  }

  if (!parcial || nome !== undefined) {
    if (!nome || typeof nome !== "string" || !nome.trim()) {
      erros.push("O campo 'nome' é obrigatório.");
    }
  }

  if (!parcial || documento !== undefined) {
    if (!documento || typeof documento !== "string" || !documento.trim()) {
      erros.push("O campo 'documento' é obrigatório.");
    }
  }

  if (!parcial || telefone !== undefined) {
    if (!telefone || typeof telefone !== "string" || !telefone.trim()) {
      erros.push("O campo 'telefone' é obrigatório.");
    }
  }

  return erros;
}

// POST /clientes
async function criarCliente(req, res) {
  try {
    const { tipo, nome, documento, telefone, endereco } = req.body;
    const erros = validarPayloadCliente({ tipo, nome, documento, telefone });

    if (erros.length > 0) {
      return res.status(400).json({ erros });
    }

    const cliente = await prisma.cliente.create({
      data: {
        tipo: tipo.trim().toUpperCase(),
        nome: nome.trim(),
        documento: documento.trim(),
        telefone: telefone.trim(),
        endereco: endereco !== undefined && endereco !== null && String(endereco).trim() !== ""
          ? String(endereco).trim()
          : null
      }
    });

    return res.status(201).json(cliente);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({
        erro: "Já existe um cliente cadastrado com este documento."
      });
    }
    console.error("Erro ao criar cliente:", err);
    return res.status(500).json({ erro: "Erro interno ao criar cliente." });
  }
}

// GET /clientes
async function listarClientes(req, res) {
  try {
    const { busca, tipo } = req.query;
    const where = {};

    if (tipo && TIPOS_VALIDOS.includes(String(tipo).toUpperCase())) {
      where.tipo = String(tipo).toUpperCase();
    }

    if (busca && String(busca).trim() !== "") {
      const termo = String(busca).trim();
      where.OR = [
        { nome: { contains: termo } },
        { documento: { contains: termo } },
        { telefone: { contains: termo } }
      ];
    }

    const clientes = await prisma.cliente.findMany({
      where,
      orderBy: { id: "desc" }
    });

    return res.status(200).json(clientes);
  } catch (err) {
    console.error("Erro ao listar clientes:", err);
    return res.status(500).json({ erro: "Erro interno ao listar clientes." });
  }
}

// GET /clientes/:id
async function obterClientePorId(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID de cliente inválido." });
    }

    const cliente = await prisma.cliente.findUnique({
      where: { id },
      include: {
        ordensServico: true
      }
    });

    if (!cliente) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    return res.status(200).json(cliente);
  } catch (err) {
    console.error("Erro ao buscar cliente:", err);
    return res.status(500).json({ erro: "Erro interno ao buscar cliente." });
  }
}

// PUT /clientes/:id
async function atualizarCliente(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID de cliente inválido." });
    }

    const existente = await prisma.cliente.findUnique({ where: { id } });
    if (!existente) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    const { tipo, nome, documento, telefone, endereco } = req.body;
    const erros = validarPayloadCliente({ tipo, nome, documento, telefone });

    if (erros.length > 0) {
      return res.status(400).json({ erros });
    }

    const clienteAtualizado = await prisma.cliente.update({
      where: { id },
      data: {
        tipo: tipo.trim().toUpperCase(),
        nome: nome.trim(),
        documento: documento.trim(),
        telefone: telefone.trim(),
        endereco: endereco !== undefined && endereco !== null && String(endereco).trim() !== ""
          ? String(endereco).trim()
          : null
      }
    });

    return res.status(200).json(clienteAtualizado);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({
        erro: "Já existe outro cliente cadastrado com este documento."
      });
    }
    console.error("Erro ao atualizar cliente:", err);
    return res.status(500).json({ erro: "Erro interno ao atualizar cliente." });
  }
}

// DELETE /clientes/:id
async function excluirCliente(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID de cliente inválido." });
    }

    const cliente = await prisma.cliente.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ordensServico: true }
        }
      }
    });

    if (!cliente) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    if (cliente._count.ordensServico > 0) {
      return res.status(409).json({
        erro: "Não é possível excluir o cliente pois existem ordens de serviço vinculadas a ele."
      });
    }

    await prisma.cliente.delete({ where: { id } });

    return res.status(200).json({ mensagem: "Cliente excluído com sucesso." });
  } catch (err) {
    console.error("Erro ao excluir cliente:", err);
    return res.status(500).json({ erro: "Erro interno ao excluir cliente." });
  }
}

module.exports = {
  criarCliente,
  listarClientes,
  obterClientePorId,
  atualizarCliente,
  excluirCliente
};
