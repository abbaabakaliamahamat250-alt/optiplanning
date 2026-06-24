const { Notification } = require('../models'); // ✅ via index.js

// Créer une notification — fonction utilitaire réutilisable
const creerNotification = async (utilisateur_id, contenu) => {
  return await Notification.create({
    utilisateur_id,
    contenu,
    lu: false,
  });
};

// Mes notifications
const mesNotifications = async (utilisateurId) => {
  const notifications = await Notification.findAll({
    where: { utilisateur_id: utilisateurId },
    order: [['createdAt', 'DESC']],
    limit: 50
  });
  return notifications;
};

// Nombre de notifications non lues
const nombreNonLues = async (utilisateurId) => {
  const count = await Notification.count({
    where: {
      utilisateur_id: utilisateurId,
      lu: false  // ✅ 'lu' pas 'lue' (nom du champ dans le modèle)
    }
  });
  return { nombreNonLues: count };
};

// Marquer une notification comme lue
const marquerLu = async (notificationId, utilisateurId) => {
  const notif = await Notification.findByPk(notificationId);
  if (!notif) throw new Error('Notification non trouvée');
  if (notif.utilisateur_id !== utilisateurId) {
    const error = new Error('Accès refusé');
    error.statusCode = 403;
    throw error;
  }
  await notif.update({ lu: true });
  return notif;
};

module.exports = { creerNotification, mesNotifications, nombreNonLues, marquerLu };