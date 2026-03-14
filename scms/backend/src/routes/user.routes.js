const router = require('express').Router();
const { isAdmin } = require('../middleware/auth');
const { User } = require('../models');

// Admin: list all users (for assignment)
router.get('/', isAdmin, async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['id', 'name', 'email', 'role', 'avatar'] });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: promote user to admin
router.patch('/:id/role', isAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    await User.update({ role }, { where: { id: req.params.id } });
    res.json({ message: 'Role updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
