const router = require('express').Router();
const ctrl   = require('../controllers/Planning.Controller');
// Partout où tu as ce middleware, toujours utiliser :
const { protect, autoriser } = require('../middleware/protect.middleware'); // si tu utilises aussi autoriser

// ── Toutes les routes planning nécessitent un token valide ────────
router.use(protect);

// ── Routes spécifiques AVANT /:id ─────────────────────────────────
router.get('/mon-planning',       ctrl.getMonPlanning);   // employé connecté
router.get('/service/:serviceId', ctrl.getByService);     // surveillant par service
router.get('/date',               ctrl.getByDate);        // ?date=2026-06-09
router.get('/employe/:userId',    ctrl.getByEmploye);     // par employé

// ── Routes générales ──────────────────────────────────────────────
router.get('/',      ctrl.getAll);   // admin : tous les plannings

router.post('/',
  autoriser('admin', 'surveillant_general'),
  ctrl.create
);

router.put('/:id',
  autoriser('admin', 'surveillant_general'),
  ctrl.update
);

router.patch('/:id',
  autoriser('admin', 'surveillant_general'),
  ctrl.update
);

router.delete('/:id',
  autoriser('admin', 'surveillant_general'),
  ctrl.remove
);

module.exports = router;