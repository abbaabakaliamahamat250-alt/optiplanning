// controllers/auth.controller.js
const authService = require('../services/auth.service');
const { User, Equipe, Service } = require('../models');
// POST /api/auth/login ou /api/auth/connexion
const login = async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    if (!email || !motDePasse) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    const result = await authService.login(email, motDePasse);
    
    // Renommer 'user' en 'utilisateur' pour cohérence frontend
    res.json({
      token: result.token,
      utilisateur: result.user
    });

  } catch (err) {
    res.status(401).json({ message: err.message || 'Identifiants incorrects' });
  }
};

// POST /api/auth/inscription
const register = async (req, res) => {
  try {
    const { nom, email, motDePasse, role } = req.body;

    const result = await authService.register({ nom, email, motDePasse, role });
    res.status(201).json(result);

  } catch (err) {
    res.status(400).json({ message: err.message || 'Erreur d\'inscription' });
  }
};

// GET /api/auth/me  (utilisateur connecté)
const getMe = async (req, res) => {
  try {
    const user = await authService.getUserById(req.user.id);
    res.json(user);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

module.exports = { login, register, getMe };