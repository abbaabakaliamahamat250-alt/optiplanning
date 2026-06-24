const router             = require('express').Router(); 
const ctrl               = require('../controllers/Auth.Controller');
const { protect, autoriser } = require('../middleware/protect.middleware');
const { User, Equipe, Service } = require('../models');

router.post('/login',       ctrl.login);
router.post('/connexion',   ctrl.login);
router.post('/inscription', ctrl.register);
router.get('/me', protect,  ctrl.getMe);

module.exports = router;