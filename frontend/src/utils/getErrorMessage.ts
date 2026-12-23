import axios from 'axios';

/** The body our API sends with every error. */
interface ApiErrorBody {
  error?: {
    message?: string;
    details?: { field: string; message: string }[];
  };
}

/** The HTTP status of a failed request, or undefined when there was no answer (or no request). */
export const getErrorStatus = (error: unknown): number | undefined =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

/**
 * Turns any error from the API client into a message that is safe to show a user.
 * Uses the server's own message when there is one (our API always sends error.message).
 */
export const getErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string => {
  if (!axios.isAxiosError<ApiErrorBody>(error)) return fallback;
  if (error.response?.data?.error?.message) return error.response.data.error.message;
  if (error.response?.status === 429) return 'Too many attempts. Please wait a few minutes.';
  if (error.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection.';
  return fallback;
};

/** Field-level validation messages from the API, as { fieldName: message }. */
export const getFieldErrors = (error: unknown): Record<string, string> => {
  if (!axios.isAxiosError<ApiErrorBody>(error)) return {};
  const details = error.response?.data?.error?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.map(({ field, message }) => [field, message]));
};
