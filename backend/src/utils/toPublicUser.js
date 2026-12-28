/** The only shape in which a user may leave the API. Never includes password_hash. */
const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.created_at,
  updatedAt: user.updated_at,
});

module.exports = toPublicUser;
