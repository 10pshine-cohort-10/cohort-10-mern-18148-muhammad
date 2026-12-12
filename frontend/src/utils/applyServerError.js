import { getErrorMessage, getFieldErrors } from './getErrorMessage.js';

/**
 * Puts the server's field errors under the matching inputs and returns the message for
 * the alert box at the top of the form.
 */
export const applyServerError = (error, setError, fields) => {
  Object.entries(getFieldErrors(error))
    .filter(([field]) => fields.includes(field))
    .forEach(([field, message]) => setError(field, { message }));

  return getErrorMessage(error);
};
