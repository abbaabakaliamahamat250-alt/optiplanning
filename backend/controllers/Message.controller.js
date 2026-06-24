const messageService = require('../services/message.service');
const { User, Equipe, Service } = require('../models');
// POST /api/messages
exports.envoyerMessage = async (req, res) => {
  try {
    const { destinataire_id, objet, contenu } = req.body;
    if (!destinataire_id || !contenu) {
      return res.status(400).json({ succes: false, message: 'destinataire_id et contenu sont obligatoires' });
    }
    const data = await messageService.envoyerMessage({
      expediteur_id: req.utilisateur.id,
      destinataire_id, objet, contenu,
    });
    res.status(201).json({ succes: true, data });
  } catch (e) {
    res.status(e.statusCode || 500).json({ succes: false, message: e.message });
  }
};

// GET /api/messages/recus
exports.messagesRecus = async (req, res) => {
  try {
    const data = await messageService.messagesRecus(req.utilisateur.id);
    res.status(200).json({ succes: true, total: data.length, data });
  } catch (e) {
    res.status(500).json({ succes: false, message: e.message });
  }
};

// GET /api/messages/envoyes
exports.messagesEnvoyes = async (req, res) => {
  try {
    const data = await messageService.messagesEnvoyes(req.utilisateur.id);
    res.status(200).json({ succes: true, total: data.length, data });
  } catch (e) {
    res.status(500).json({ succes: false, message: e.message });
  }
};

// PATCH /api/messages/:id/lu
exports.marquerLu = async (req, res) => {
  try {
    const data = await messageService.marquerLu(req.params.id, req.utilisateur.id);
    res.status(200).json({ succes: true, data });
  } catch (e) {
    res.status(e.statusCode || 500).json({ succes: false, message: e.message });
  }
};

// GET /api/messages/non-lus
exports.nombreNonLus = async (req, res) => {
  try {
    const data = await messageService.nombreNonLus(req.utilisateur.id);
    res.status(200).json({ succes: true, ...data });
  } catch (e) {
    res.status(500).json({ succes: false, message: e.message });
  }
};