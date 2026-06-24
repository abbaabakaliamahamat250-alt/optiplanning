const jwt = require('jsonwebtoken');
const { User } = require('../models'); // ✅ via index.js

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Accès refusé : aucun token fourni' });
    }

    const token   = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['motDePasse'] },
    });

    if (!user) {
      return res.status(401).json({ message: 'Utilisateur introuvable' });
    }

    req.utilisateur = user; // ✅ req.utilisateur (cohérent avec tous les contrôleurs)
    next();

  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expiré, reconnecte-toi' });
    }
    return res.status(401).json({ message: 'Token invalide' });
  }
};

const autoriser = (...roles) => {
  return (req, res, next) => {
    if (!req.utilisateur || !roles.includes(req.utilisateur.role)) {
      return res.status(403).json({
        message: `Accès refusé : rôle '${req.utilisateur?.role}' non autorisé pour cette action`,
      });
    }
    next();
  };
};

module.exports = { protect, autoriser };