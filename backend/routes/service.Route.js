const router = require('express').Router();
const ctrl   = require('../controllers/Services.Controller');

router.get('/',       ctrl.getAll);
router.get('/:id',    ctrl.getOne);
router.post('/',      ctrl.create);
router.patch('/:id',  ctrl.update);   // ✅ PATCH au lieu de PUT (pour matcher le frontend)
router.delete('/:id', ctrl.remove);

module.exports = router;