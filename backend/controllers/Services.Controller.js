const db = require('../config/connection');

// GET /api/services — récupère tous les services
exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM services ORDER BY libelle ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/services/:id — un seul service
exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM services WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Service non trouvé' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/services — créer un service
exports.create = async (req, res) => {
  try {
    const { libelle, nombre_personnel } = req.body;

    if (!libelle || !libelle.trim()) {
      return res.status(400).json({ message: 'Le nom du service est requis' });
    }

    const [result] = await db.query(
      'INSERT INTO services (libelle, nombre_personnel) VALUES (?, ?)',
      [libelle.trim(), nombre_personnel || 0]
    );
    res.status(201).json({ id: result.insertId, libelle: libelle.trim(), nombre_personnel: nombre_personnel || 0 });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Un service avec ce nom existe déjà' });
    }
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/services/:id — modifier un service
exports.update = async (req, res) => {
  try {
    const { libelle, nombre_personnel } = req.body;

    const [existing] = await db.query('SELECT id FROM services WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Service non trouvé' });

    if (!libelle || !libelle.trim()) {
      return res.status(400).json({ message: 'Le nom du service est requis' });
    }

    await db.query(
      'UPDATE services SET libelle = ?, nombre_personnel = ? WHERE id = ?',
      [libelle.trim(), nombre_personnel || 0, req.params.id]
    );
    res.json({ message: 'Service mis à jour' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Un service avec ce nom existe déjà' });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/services/:id — supprimer un service
exports.remove = async (req, res) => {
  try {
    const [existing] = await db.query('SELECT id FROM services WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Service non trouvé' });

    await db.query('DELETE FROM services WHERE id = ?', [req.params.id]);
    res.json({ message: 'Service supprimé' });
  } catch (err) {
    // Erreur MySQL si des équipes ou utilisateurs référencent encore ce service
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.errno === 1451) {
      return res.status(400).json({
        message: 'Impossible de supprimer ce service : des équipes ou utilisateurs y sont encore rattachés.'
      });
    }
    res.status(500).json({ message: err.message });
  }
};