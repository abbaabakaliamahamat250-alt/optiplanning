const db = require('../config/connection');
const bcrypt = require('bcrypt');

// GET /api/utilisateurs
exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.nom, u.email, u.statut, u.role, u.dateCreation,
             u.equipe_id, u.service_id,
             e.nom     AS equipe_nom,
             s.libelle AS service_nom
      FROM utilisateurs u
      LEFT JOIN equipe    e ON u.equipe_id  = e.id
      LEFT JOIN services  s ON u.service_id = s.id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/utilisateurs/:id
exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.nom, u.email, u.statut, u.role,
             u.equipe_id, u.service_id,
             e.nom     AS equipe_nom,
             s.libelle AS service_nom
      FROM utilisateurs u
      LEFT JOIN equipe   e ON u.equipe_id  = e.id
      LEFT JOIN services s ON u.service_id = s.id
      WHERE u.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/utilisateurs/service/:serviceId
exports.getByService = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.nom, u.email, u.role, u.statut,
             u.equipe_id, u.service_id,
             e.nom AS equipe_nom
      FROM utilisateurs u
      LEFT JOIN equipe e ON u.equipe_id = e.id
      WHERE u.service_id = ? AND u.statut = 'actif' AND u.role = 'employe'
      ORDER BY e.nom ASC, u.nom ASC
    `, [req.params.serviceId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/utilisateurs
exports.create = async (req, res) => {
  try {
    const { nom, email, motDePasse, role, equipe_id, service_id } = req.body;
    const hash = await bcrypt.hash(motDePasse, 10);
    const [result] = await db.query(
      'INSERT INTO utilisateurs (nom, email, motDePasse, role, equipe_id, service_id) VALUES (?, ?, ?, ?, ?, ?)',
      [nom, email, hash, role || 'employe', equipe_id || null, service_id || null]
    );
    res.status(201).json({ id: result.insertId, nom, email, role, service_id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/utilisateurs/:id
exports.update = async (req, res) => {
  try {
    const { nom, email, statut, role, equipe_id, service_id } = req.body;
    const [existing] = await db.query('SELECT id FROM utilisateurs WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });

    await db.query(
      'UPDATE utilisateurs SET nom=?, email=?, statut=?, role=?, equipe_id=?, service_id=? WHERE id=?',
      [nom, email, statut, role, equipe_id ?? null, service_id ?? null, req.params.id]
    );
    res.json({ message: 'Utilisateur mis à jour' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/utilisateurs/:id/activer
exports.activate = async (req, res) => {
  try {
    const [existing] = await db.query('SELECT id, statut FROM utilisateurs WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    if (existing[0].statut === 'actif') return res.status(400).json({ message: 'Utilisateur déjà actif' });
    await db.query('UPDATE utilisateurs SET statut = ? WHERE id = ?', ['actif', req.params.id]);
    res.json({ message: 'Utilisateur activé avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/utilisateurs/:id/desactiver
exports.deactivate = async (req, res) => {
  try {
    const [existing] = await db.query('SELECT id, statut FROM utilisateurs WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    if (existing[0].statut === 'inactif') return res.status(400).json({ message: 'Utilisateur déjà inactif' });
    await db.query('UPDATE utilisateurs SET statut = ? WHERE id = ?', ['inactif', req.params.id]);
    res.json({ message: 'Utilisateur désactivé avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/utilisateurs/:id/mot-de-passe
exports.changePassword = async (req, res) => {
  try {
    const { ancienMotDePasse, nouveauMotDePasse } = req.body;
    if (!ancienMotDePasse || !nouveauMotDePasse)
      return res.status(400).json({ message: 'Les deux mots de passe sont requis' });

    const [rows] = await db.query('SELECT motDePasse FROM utilisateurs WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });

    const match = await bcrypt.compare(ancienMotDePasse, rows[0].motDePasse);
    if (!match) return res.status(401).json({ message: 'Ancien mot de passe incorrect' });

    const hash = await bcrypt.hash(nouveauMotDePasse, 10);
    await db.query('UPDATE utilisateurs SET motDePasse = ? WHERE id = ?', [hash, req.params.id]);
    res.json({ message: 'Mot de passe mis à jour avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/utilisateurs/:id
exports.remove = async (req, res) => {
  try {
    const [existing] = await db.query('SELECT id FROM utilisateurs WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    await db.query('DELETE FROM utilisateurs WHERE id = ?', [req.params.id]);
    res.json({ message: 'Utilisateur supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};