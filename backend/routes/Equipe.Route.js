const router = require('express').Router();
const ctrl   = require('../controllers/Equipe.Controller');

router.get('/',                         ctrl.getAll);
router.get('/:id',                      ctrl.getOne);
router.get('/:id/membres',              ctrl.getMembres);       // membres d'une équipe
router.post('/:id/membres',             ctrl.ajouterMembre);    // assigner un membre
router.delete('/:id/membres/:userId',   ctrl.retirerMembre);    // retirer un membre
router.post('/',                        ctrl.create);
router.post('/remplacer',              ctrl.remplacer);
router.put('/:id',                      ctrl.update);
router.delete('/:id',                   ctrl.remove);

module.exports = router;