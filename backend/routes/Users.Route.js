const router = require('express').Router();
const ctrl   = require('../controllers/Users.Controller');

router.get('/',       ctrl.getAll);
router.get('/:id',    ctrl.getOne);
router.post('/',      ctrl.create);
router.put('/:id',    ctrl.update);
router.patch('/:id',  ctrl.update);   // ← frontend utilise PATCH
router.delete('/:id', ctrl.remove);

module.exports = router;