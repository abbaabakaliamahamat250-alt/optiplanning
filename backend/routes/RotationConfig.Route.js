const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/RotationConfig.Controller');
const { protect, autoriser } = require('../middleware/protect.middleware');

router.get('/active',   protect, ctrl.getConfigActive);
router.get('/',         protect, autoriser('surveillant_general', 'admin'), ctrl.getAllConfigs);
router.post('/',        protect, autoriser('surveillant_general', 'admin'), ctrl.creerConfig);
router.delete('/:id',   protect, autoriser('surveillant_general', 'admin'), ctrl.supprimerConfig);

module.exports = router;