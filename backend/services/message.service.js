const { Message, User } = require('../models'); // ✅ via index.js

const envoyerMessage = async (data) => {
  const { expediteur_id, destinataire_id, objet, contenu } = data;
  const destinataire = await User.findByPk(destinataire_id);
  if (!destinataire) throw new Error('Destinataire non trouvé');
  const message = await Message.create({
    expediteur_id,
    destinataire_id,
    objet,
    contenu,
    lu: false
  });
  return message;
};

const messagesRecus = async (utilisateurId) => {
  const messages = await Message.findAll({
    where: { destinataire_id: utilisateurId },
    include: [
      { model: User, as: 'expediteur', attributes: ['id', 'nom', 'email'] }
    ],
    order: [['date', 'DESC']],
    limit: 50
  });
  return messages;
};

const messagesEnvoyes = async (utilisateurId) => {
  const messages = await Message.findAll({
    where: { expediteur_id: utilisateurId },
    include: [
      { model: User, as: 'destinataire', attributes: ['id', 'nom', 'email'] }
    ],
    order: [['date', 'DESC']],
    limit: 50
  });
  return messages;
};

const marquerLu = async (messageId, utilisateurId) => {
  const message = await Message.findByPk(messageId);
  if (!message) throw new Error('Message non trouvé');
  if (message.destinataire_id !== utilisateurId) {
    const error = new Error('Accès refusé');
    error.statusCode = 403;
    throw error;
  }
  await message.update({ lu: true });
  return message;
};

const nombreNonLus = async (utilisateurId) => {
  const count = await Message.count({
    where: { destinataire_id: utilisateurId, lu: false }
  });
  return { nombreNonLus: count };
};

module.exports = { envoyerMessage, messagesRecus, messagesEnvoyes, marquerLu, nombreNonLus };