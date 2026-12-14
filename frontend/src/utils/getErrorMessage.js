/**
 * Turns any error from the API client into a message that is safe to show a user.
 * Uses the server's own message when there is one (our API always sends error.message).
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.error?.message) return error.response.data.error.message;
  if (error?.response?.status === 429) return 'Too many attempts. Please wait a few minutes.';
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection.';
  return fallback;
};

/** Field-level validation messages from the API, as { fieldName: message }. */
export const getFieldErrors = (error) => {
  const details = error?.response?.data?.error?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.map(({ field, message }) => [field, message]));
};
