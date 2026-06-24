// services/auth.service.js
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');

// ✅ CORRECTION : importer depuis l'index pour que les associations soient chargées
const { Utilisateur, Equipe, Service } = require('../models');

const login = async (email, motDePasse) => {
  const user = await Utilisateur.findOne({
    where: { email },
    include: [
      { model: Equipe,   as: 'equipe'   },
      { model: Service,  as: 'service'  }
    ]
  });

  if (!user) throw new Error('Email introuvable');

  const ok = await bcrypt.compare(motDePasse, user.motDePasse);
  if (!ok) throw new Error('Mot de passe incorrect');

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  return {
    token,
    user: {
      id:      user.id,
      nom:     user.nom,
      email:   user.email,
      role:    user.role,
      equipe:  user.equipe,
      service: user.service
    }
  };
};

const register = async (donnees) => {
  const { nom, email, motDePasse, role = 'employe' } = donnees;

  if (!nom || !email || !motDePasse) {
    throw new Error('Nom, email et mot de passe requis');
  }

  const existing = await Utilisateur.findOne({ where: { email } });
  if (existing) throw new Error('Email déjà utilisé');

  const user = await Utilisateur.create({
    nom, email, motDePasse, role, statut: 'actif'
  });

  return {
    message: 'Inscription réussie, vous pouvez vous connecter.',
    utilisateur: {
      id:     user.id,
      nom:    user.nom,
      email:  user.email,
      role:   user.role,
      statut: user.statut
    }
  };
};

const getUserById = async (id) => {
  const user = await Utilisateur.findByPk(id, {
    attributes: { exclude: ['motDePasse'] },
    include: [
      { model: Equipe,   as: 'equipe'   },
      { model: Service,  as: 'service'  }
    ]
  });
  if (!user) throw new Error('Utilisateur introuvable');
  return user;
};

module.exports = { login, register, getUserById };