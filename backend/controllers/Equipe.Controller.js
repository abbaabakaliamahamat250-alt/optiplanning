const db = require('../config/connection');
const { creerNotification } = require('../services/notification.service');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.*, s.libelle AS service_nom
      FROM equipe e
      JOIN services s ON e.service_id = s.id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT e.*, s.libelle AS service_nom
       FROM equipe e JOIN services s ON e.service_id = s.id
       WHERE e.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Équipe non trouvée' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMembres = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.nom, u.email, u.role, u.statut, u.equipe_id, u.service_id
       FROM utilisateurs u
       WHERE u.equipe_id = ?`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.ajouterMembre = async (req, res) => {
  try {
    const equipeId = req.params.id;
    const { utilisateur_id } = req.body;

    if (!utilisateur_id) {
      return res.status(400).json({ message: 'utilisateur_id requis' });
    }

    const [equipes] = await db.query('SELECT * FROM equipe WHERE id = ?', [equipeId]);
    if (equipes.length === 0) return res.status(404).json({ message: 'Équipe non trouvée' });

    const [users] = await db.query('SELECT id, equipe_id FROM utilisateurs WHERE id = ?', [utilisateur_id]);
    if (users.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });

    if (users[0].equipe_id !== null) {
      return res.status(400).json({ message: 'Cet utilisateur est déjà affecté à une équipe' });
    }

    const [count] = await db.query(
      'SELECT COUNT(*) AS nb FROM utilisateurs WHERE equipe_id = ?',
      [equipeId]
    );
    if (count[0].nb >= 3) {
      return res.status(400).json({ message: 'Cette équipe a déjà atteint le maximum de 3 membres' });
    }

    await db.query(
      'UPDATE utilisateurs SET equipe_id = ?, service_id = ? WHERE id = ?',
      [equipeId, equipes[0].service_id, utilisateur_id]
    );

    res.json({ message: 'Membre ajouté avec succès', equipe_id: equipeId, utilisateur_id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.retirerMembre = async (req, res) => {
  try {
    const { id: equipeId, userId } = req.params;

    const [users] = await db.query(
      'SELECT id, equipe_id FROM utilisateurs WHERE id = ? AND equipe_id = ?',
      [userId, equipeId]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: "Cet utilisateur n'est pas dans cette équipe" });
    }

    await db.query(
      'UPDATE utilisateurs SET equipe_id = NULL WHERE id = ?',
      [userId]
    );

    res.json({ message: 'Membre retiré avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /equipes/remplacer ───────────────────────────────────────
// Échange les équipes de deux employés + envoie notifications
exports.remplacer = async (req, res) => {
  try {
    const { ancien_id, nouveau_id, type_garde } = req.body;

    if (!ancien_id || !nouveau_id) {
      return res.status(400).json({ message: 'ancien_id et nouveau_id sont requis' });
    }

    // ✅ Forcer en number pour éviter le mismatch string/number
    const ancienIdNum  = Number(ancien_id);
    const nouveauIdNum = Number(nouveau_id);

    const [users] = await db.query(
      'SELECT id, nom, equipe_id, service_id FROM utilisateurs WHERE id IN (?, ?)',
      [ancienIdNum, nouveauIdNum]
    );

    if (users.length < 2) {
      return res.status(404).json({ message: 'Un ou plusieurs utilisateurs introuvables' });
    }

    const ancien  = users.find(u => u.id === ancienIdNum);
    const nouveau = users.find(u => u.id === nouveauIdNum);

    if (!ancien || !nouveau) {
      return res.status(404).json({ message: 'Impossible d\'identifier les deux utilisateurs' });
    }

    // Échange des equipe_id
    await db.query(
      'UPDATE utilisateurs SET equipe_id = ?, service_id = ? WHERE id = ?',
      [nouveau.equipe_id, nouveau.service_id, ancienIdNum]
    );
    await db.query(
      'UPDATE utilisateurs SET equipe_id = ?, service_id = ? WHERE id = ?',
      [ancien.equipe_id, ancien.service_id, nouveauIdNum]
    );

    // Label lisible du type de garde
    const gardeLabel = type_garde === 'matin' ? 'la garde du matin (07h30–16h00)'
                     : type_garde === 'soir'  ? 'la garde du soir/nuit (16h00–07h30)'
                     : 'la période de repos';

    // Notification → nouveau (il prend la garde)
    await creerNotification(
      nouveauIdNum,
      `Vous remplacez ${ancien.nom} pour ${gardeLabel}.`
    );

    // Notification → ancien (il est remplacé)
    await creerNotification(
      ancienIdNum,
      `Vous avez été remplacé par ${nouveau.nom} pour ${gardeLabel}.`
    );

    res.json({ message: 'Remplacement effectué avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nom, service_id } = req.body;
    const [result] = await db.query(
      'INSERT INTO equipe (nom, service_id) VALUES (?, ?)',
      [nom, service_id]
    );
    res.status(201).json({ id: result.insertId, nom, service_id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { nom, service_id } = req.body;
    await db.query(
      'UPDATE equipe SET nom = ?, service_id = ? WHERE id = ?',
      [nom, service_id, req.params.id]
    );
    res.json({ message: 'Équipe mise à jour' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await db.query('DELETE FROM equipe WHERE id = ?', [req.params.id]);
    res.json({ message: 'Équipe supprimée' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};