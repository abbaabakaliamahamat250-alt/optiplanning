const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/notification.controller');
// Partout où tu as ce middleware, toujours utiliser :
const { protect, autoriser } = require('../middleware/protect.middleware'); // si tu utilises aussi autoriser
const { User, Equipe, Service } = require('../models');

router.use(protect);

router.get('/',          ctrl.mesNotifications);
router.get('/non-lues',  ctrl.nombreNonLues);
router.patch('/:id/lu',  ctrl.marquerLu);

module.exports = router;