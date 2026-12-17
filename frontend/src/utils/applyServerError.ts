import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { getErrorMessage, getFieldErrors } from './getErrorMessage';

/**
 * Puts the server's field errors under the matching inputs and returns the message for
 * the alert box at the top of the form.
 */
export const applyServerError = <T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly string[]
): string => {
  Object.entries(getFieldErrors(error))
    .filter(([field]) => fields.includes(field))
    .forEach(([field, message]) => setError(field as Path<T>, { message }));

  return getErrorMessage(error);
};
