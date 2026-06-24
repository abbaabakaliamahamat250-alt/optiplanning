const db = require('../config/connection');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT d.*,
             u.nom AS demandeur_nom,
             t.nom AS traite_par_nom
      FROM demande_remplacement d
      JOIN utilisateurs u      ON d.utilisateur_id = u.id
      LEFT JOIN utilisateurs t ON d.traite_par_id  = t.id
      ORDER BY d.date DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { contenu, date, planning_id } = req.body;
    const utilisateur_id = req.utilisateur.id; // ✅ corrigé
    const [result] = await db.query(
      `INSERT INTO demande_remplacement (contenu, date, statut, utilisateur_id, planning_id)
       VALUES (?, ?, 'en_attente', ?, ?)`,
      [contenu, date, utilisateur_id, planning_id || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.creerDemande = exports.create;

exports.mesDemandes = async (req, res) => {
  try {
    const userId = req.utilisateur.id; // ✅ corrigé
    const [rows] = await db.query(`
      SELECT
        d.*,
        p.heureDebut   AS planning_date,
        s.libelle      AS service,
        t.nom          AS traite_par_nom
      FROM demande_remplacement d
      LEFT JOIN planning     p ON d.planning_id    = p.id
      LEFT JOIN services     s ON p.service_id     = s.id
      LEFT JOIN utilisateurs t ON d.traite_par_id  = t.id
      WHERE d.utilisateur_id = ?
      ORDER BY d.date DESC
    `, [userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.demandesEnAttente = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        d.*,
        u.nom        AS demandeur_nom,
        p.heureDebut AS planning_date,
        s.libelle    AS service
      FROM demande_remplacement d
      JOIN  utilisateurs u ON d.utilisateur_id = u.id
      LEFT JOIN planning  p ON d.planning_id   = p.id
      LEFT JOIN services  s ON p.service_id    = s.id
      WHERE d.statut = 'en_attente'
      ORDER BY d.date ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toutesDemandes = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        d.*,
        u.nom          AS demandeur_nom,
        t.nom          AS traite_par_nom,
        p.heureDebut   AS planning_date,
        s.libelle      AS service
      FROM demande_remplacement d
      JOIN  utilisateurs u       ON d.utilisateur_id = u.id
      LEFT JOIN utilisateurs t   ON d.traite_par_id  = t.id
      LEFT JOIN planning    p    ON d.planning_id     = p.id
      LEFT JOIN services    s    ON p.service_id      = s.id
      ORDER BY d.date DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.changerStatut = async (req, res) => {
  try {
    const { statut, commentaire } = req.body;
    const demandeId = req.params.id;
    const userId    = req.utilisateur.id; // ✅ corrigé

    if (!['en_attente', 'accepte', 'refuse', 'valide'].includes(statut)) {
      return res.status(400).json({ message: 'Statut invalide' });
    }

    await db.query(
      `UPDATE demande_remplacement
       SET statut = ?, commentaire = ?, traite_par_id = ?
       WHERE id = ?`,
      [statut, commentaire || null, userId, demandeId]
    );
    res.json({ message: 'Demande mise a jour' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.traiter = async (req, res) => {
  try {
    const { statut, commentaire } = req.body;
    const traite_par_id = req.utilisateur.id; // ✅ corrigé — depuis le token, pas le body
    await db.query(
      `UPDATE demande_remplacement
       SET statut = ?, commentaire = ?, traite_par_id = ?
       WHERE id = ?`,
      [statut, commentaire || null, traite_par_id, req.params.id]
    );
    res.json({ message: 'Demande traitee' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};