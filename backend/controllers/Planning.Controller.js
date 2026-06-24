const db = require('../config/connection');

// Requête de base réutilisable
const SELECT_PLANNING = `
  SELECT p.*,
         u.nom  AS employe_nom,  u.role AS employe_role,
         s.libelle AS service_nom, s.departement AS service_departement,
         c.nom  AS cree_par_nom
  FROM planning p
  JOIN utilisateurs u ON p.utilisateur_id = u.id
  JOIN services s     ON p.service_id = s.id
  LEFT JOIN utilisateurs c ON p.cree_par_id = c.id
`;

// Formater la ligne pour que le frontend reçoive les objets imbriqués attendus
function format(row) {
  return {
    ...row,
    employe: { nom: row.employe_nom, role: row.employe_role },
    service: { libelle: row.service_nom, departement: row.service_departement },
  };
}

// GET /planning — tous les plannings (admin)
exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(SELECT_PLANNING + ' ORDER BY p.heureDebut DESC');
    res.json({ data: rows.map(format), total: rows.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /planning/mon-planning — planning de l'employé connecté
exports.getMonPlanning = async (req, res) => {
  try {
    // L'utilisateur connecté est dans req.user (middleware auth)
    // Si pas de middleware auth, on lit l'id depuis query ou body
    const userId = req.user?.id || req.query.userId;
    if (!userId) return res.status(400).json({ message: 'Utilisateur non identifié' });

    const [rows] = await db.query(
      SELECT_PLANNING + ' WHERE p.utilisateur_id = ? ORDER BY p.heureDebut DESC',
      [userId]
    );
    res.json({ data: rows.map(format), total: rows.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /planning/service/:serviceId — planning par service (surveillant)
exports.getByService = async (req, res) => {
  try {
    const [rows] = await db.query(
      SELECT_PLANNING + ' WHERE p.service_id = ? ORDER BY p.heureDebut DESC',
      [req.params.serviceId]
    );
    res.json({ data: rows.map(format), total: rows.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /planning/employe/:userId
exports.getByEmploye = async (req, res) => {
  try {
    const [rows] = await db.query(
      SELECT_PLANNING + ' WHERE p.utilisateur_id = ? ORDER BY p.heureDebut DESC',
      [req.params.userId]
    );
    res.json({ data: rows.map(format), total: rows.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /planning/date?date=2026-06-09
exports.getByDate = async (req, res) => {
  try {
    const { date } = req.query;
    const [rows] = await db.query(
      SELECT_PLANNING + ' WHERE DATE(p.heureDebut) = ? ORDER BY p.heureDebut ASC',
      [date]
    );
    res.json({ data: rows.map(format), total: rows.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /planning
exports.create = async (req, res) => {
  try {
    const { heureDebut, heureFin, notes, utilisateur_id, service_id, statut } = req.body;
    const cree_par_id = req.user?.id || null;

    // Vérification jours consécutifs
    const [shifts] = await db.query(`
      SELECT heureDebut FROM planning
      WHERE utilisateur_id = ? AND statut != 'annule' AND DATE(heureDebut) < DATE(?)
      ORDER BY heureDebut DESC LIMIT 7
    `, [utilisateur_id, heureDebut]);

    let joursConsecutifs = 0;
    let dateCourante = new Date(heureDebut);
    dateCourante.setDate(dateCourante.getDate() - 1);
    for (const shift of shifts) {
      const d = new Date(shift.heureDebut);
      if (d.toDateString() === dateCourante.toDateString()) {
        joursConsecutifs++;
        dateCourante.setDate(dateCourante.getDate() - 1);
      } else break;
    }

    const alerte = joursConsecutifs >= 6
      ? 'Attention : repos obligatoire recommandé (6+ jours consécutifs)'
      : null;

    const [result] = await db.query(
      `INSERT INTO planning (heureDebut, heureFin, notes, utilisateur_id, service_id, statut, cree_par_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [heureDebut, heureFin, notes || null, utilisateur_id, service_id, statut || 'planifie', cree_par_id]
    );

    res.status(201).json({ id: result.insertId, alerte });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /planning/:id
exports.update = async (req, res) => {
  try {
    const { heureDebut, heureFin, statut, notes } = req.body;
    await db.query(
      `UPDATE planning SET
        heureDebut = COALESCE(?, heureDebut),
        heureFin   = COALESCE(?, heureFin),
        statut     = COALESCE(?, statut),
        notes      = COALESCE(?, notes)
       WHERE id = ?`,
      [heureDebut || null, heureFin || null, statut || null, notes || null, req.params.id]
    );
    res.json({ message: 'Planning mis à jour' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /planning/:id
exports.remove = async (req, res) => {
  try {
    await db.query('DELETE FROM planning WHERE id = ?', [req.params.id]);
    res.json({ message: 'Planning supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};