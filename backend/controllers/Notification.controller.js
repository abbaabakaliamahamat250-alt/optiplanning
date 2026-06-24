const notifService = require('../services/notification.service');
const { User, Equipe, Service } = require('../models');
// GET /api/notifications
exports.mesNotifications = async (req, res) => {
  try {
    const data = await notifService.mesNotifications(req.utilisateur.id);
    res.status(200).json({ succes: true, total: data.length, data });
  } catch (e) {
    res.status(500).json({ succes: false, message: e.message });
  }
};

// GET /api/notifications/non-lues
exports.nombreNonLues = async (req, res) => {
  try {
    const data = await notifService.nombreNonLues(req.utilisateur.id);
    res.status(200).json({ succes: true, ...data });
  } catch (e) {
    res.status(500).json({ succes: false, message: e.message });
  }
};

// PATCH /api/notifications/:id/lu
exports.marquerLu = async (req, res) => {
  try {
    const data = await notifService.marquerLu(req.params.id, req.utilisateur.id);
    res.status(200).json({ succes: true, data });
  } catch (e) {
    res.status(e.statusCode || 500).json({ succes: false, message: e.message });
  }
};