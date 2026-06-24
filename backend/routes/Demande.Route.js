const express = require('express');
const router  = express.Router();
const ctrl = require('../controllers/DemandeRemplacement.controller');
const { protect, autoriser } = require('../middleware/protect.middleware');

router.use(protect);

// Tout employé connecté
router.post('/',            ctrl.creerDemande);
router.get('/mes-demandes', ctrl.mesDemandes);

// Surveillant général + admin
router.get('/en-attente',   autoriser('surveillant_general', 'admin'), ctrl.demandesEnAttente);
router.patch('/:id/statut', autoriser('surveillant_general', 'admin'), ctrl.changerStatut);

// Surveillant général + admin : toutes les demandes (tous statuts)
router.get('/',             autoriser('surveillant_general', 'admin'), ctrl.toutesDemandes);

module.exports = router;