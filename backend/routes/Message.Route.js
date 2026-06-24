const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/message.controller');
// Partout où tu as ce middleware, toujours utiliser :
const { protect, autoriser } = require('../middleware/protect.middleware'); // si tu utilises aussi autoriser
const { User, Equipe, Service } = require('../models');

router.use(protect);

router.post('/',          ctrl.envoyerMessage);
router.get('/recus',      ctrl.messagesRecus);
router.get('/envoyes',    ctrl.messagesEnvoyes);
router.get('/non-lus',    ctrl.nombreNonLus);
router.patch('/:id/lu',   ctrl.marquerLu);

module.exports = router;