const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "chave-secreta-desenvolvimento";

function autenticarToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Espera "Bearer <token>"

  if (!token) {
    return res.status(401).json({
      erro: "Token de autenticação não fornecido."
    });
  }

  jwt.verify(token, JWT_SECRET, (err, usuario) => {
    if (err) {
      return res.status(403).json({
        erro: "Token inválido ou expirado."
      });
    }

    req.usuario = usuario;
    next();
  });
}

module.exports = autenticarToken;
