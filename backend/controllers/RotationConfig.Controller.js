const { RotationConfig } = require('../models');
const { Op } = require('sequelize');

// Utilitaire pour s'assurer que cycles est toujours un tableau
function parseCycles(config) {
  if (!config) return null;
  const data = config.toJSON ? config.toJSON() : { ...config };
  if (typeof data.cycles === 'string') {
    try { data.cycles = JSON.parse(data.cycles); } catch { data.cycles = []; }
  }
  return data;
}

// GET /api/rotation-config/active
exports.getConfigActive = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const config = await RotationConfig.findOne({
      where: { date_debut: { [Op.lte]: today } },
      order: [['date_debut', 'DESC']],
    });

    if (!config) {
      return res.json({
        data: {
          cycles: [
            { matin:'A', soir:'B', repos:'C' },
            { matin:'A', soir:'B', repos:'C' },
            { matin:'C', soir:'A', repos:'B' },
            { matin:'C', soir:'A', repos:'B' },
            { matin:'B', soir:'C', repos:'A' },
            { matin:'B', soir:'C', repos:'A' },
          ],
          date_debut: '2026-01-01',
          isDefault: true,
        }
      });
    }

    res.json({ data: parseCycles(config) });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// GET /api/rotation-config
exports.getAllConfigs = async (req, res) => {
  try {
    const configs = await RotationConfig.findAll({
      order: [['date_debut', 'DESC']],
      include: [{ association: 'createur', attributes: ['id', 'nom'] }],
    });
    res.json({ data: configs.map(parseCycles) });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// POST /api/rotation-config
exports.creerConfig = async (req, res) => {
  try {
    const { cycles, date_debut } = req.body;

    if (!cycles || !Array.isArray(cycles) || cycles.length !== 6) {
      return res.status(400).json({ message: 'Le tableau cycles doit contenir exactement 6 entrées' });
    }
    if (!date_debut) {
      return res.status(400).json({ message: 'La date de début est obligatoire' });
    }

    const equipes = ['A', 'B', 'C'];
    for (const ligne of cycles) {
      if (!equipes.includes(ligne.matin) || !equipes.includes(ligne.soir) || !equipes.includes(ligne.repos)) {
        return res.status(400).json({ message: 'Chaque ligne doit avoir matin, soir, repos parmi A, B, C' });
      }
    }

    const config = await RotationConfig.create({
      cycles,
      date_debut,
      cree_par: req.utilisateur.id,
    });

    res.status(201).json({ message: 'Configuration créée avec succès', data: parseCycles(config) });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// DELETE /api/rotation-config/:id
exports.supprimerConfig = async (req, res) => {
  try {
    const config = await RotationConfig.findByPk(req.params.id);
    if (!config) return res.status(404).json({ message: 'Configuration introuvable' });
    await config.destroy();
    res.json({ message: 'Configuration supprimée' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};