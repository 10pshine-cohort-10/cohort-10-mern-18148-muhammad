const userService = require('../services/user.service');

const stats = async (req, res) => {
  const data = await userService.getStats(req.user.id);
  res.status(200).json({ success: true, data });
};

const update = async (req, res) => {
  const user = await userService.updateName(req.user.id, req.body.name);
  res.status(200).json({ success: true, data: { user } });
};

module.exports = { stats, update };
