const userRepository = require('../repositories/user.repository');
const noteRepository = require('../repositories/note.repository');
const { NotFoundError } = require('../utils/errors');

/** Total notes and the time of the last update, for the profile page. */
const getStats = (userId) => noteRepository.getStatsByUser(userId);

const updateName = async (userId, name) => {
  const user = await userRepository.updateName(userId, name);
  if (!user) throw new NotFoundError('User not found');
  return user;
};

module.exports = { getStats, updateName };
