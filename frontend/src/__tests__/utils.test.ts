import { loginSchema, signupSchema } from '../schemas/auth.schema';
import { applyServerError } from '../utils/applyServerError';
import { formatDate, formatRelativeTime } from '../utils/formatDate';
import { getErrorMessage, getFieldErrors } from '../utils/getErrorMessage';
import { getInitials } from '../utils/getInitials';
import { normalizeUrl } from '../utils/normalizeUrl';
import { sanitizeHtml } from '../utils/sanitizeHtml';
import { stripHtml, truncate } from '../utils/stripHtml';
import { apiError } from '../testUtils/fixtures';

describe('text helpers', () => {
  it('stripHtml keeps words from different blocks apart', () => {
    expect(stripHtml('<h1>One</h1><p>two<br>three</p>')).toBe('One two three');
    expect(stripHtml()).toBe('');
  });

  it('truncate adds an ellipsis only when needed', () => {
    expect(truncate('abc', 5)).toBe('abc');
    expect(truncate('abcdef', 3)).toBe('abc…');
  });

  it('getInitials uses the first and last word', () => {
    expect(getInitials('ali raza khan')).toBe('AK');
    expect(getInitials('Ali')).toBe('A');
    expect(getInitials('  ')).toBe('?');
  });
});

describe('dates', () => {
  const now = Date.parse('2026-12-12T12:00:00Z');

  it('formats relative times', () => {
    expect(formatRelativeTime('2026-12-12T11:59:30Z', now)).toBe('just now');
    expect(formatRelativeTime('2026-12-12T10:00:00Z', now)).toBe('2 hours ago');
    expect(formatRelativeTime('2026-12-11T12:00:00Z', now)).toBe('yesterday');
    expect(formatRelativeTime(null, now)).toBe('');
  });

  it('formats a full date', () => {
    expect(formatDate('2026-01-15T10:00:00Z')).toBe('15 January 2026');
    expect(formatDate('nonsense')).toBe('');
  });
});

describe('safety helpers', () => {
  it('sanitizeHtml removes scripts, images and handlers', () => {
    const clean = sanitizeHtml(
      '<p onclick="x()">Hi<img src=x onerror=y()><script>z()</script></p>'
    );
    expect(clean).toBe('<p>Hi</p>');
  });

  it('normalizeUrl accepts web and mail links only', () => {
    expect(normalizeUrl('example.com')).toBe('https://example.com');
    expect(normalizeUrl('localhost:3000')).toBe('https://localhost:3000');
    expect(normalizeUrl('mailto:a@b.com')).toBe('mailto:a@b.com');
    expect(normalizeUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeUrl('two words')).toBeNull();
  });
});

describe('errors', () => {
  it('prefers the server message and has fallbacks', () => {
    expect(getErrorMessage(apiError(400, 'Bad'))).toBe('Bad');
    expect(getErrorMessage({ response: { status: 429 } })).toMatch(/too many/i);
    expect(getErrorMessage({ code: 'ERR_NETWORK' })).toMatch(/cannot reach/i);
    expect(getErrorMessage({}, 'Fallback')).toBe('Fallback');
  });

  it('puts field errors on the matching inputs only', () => {
    const error = apiError(400, 'Invalid input', [
      { field: 'email', message: 'Email is invalid' },
      { field: 'other', message: 'x' },
    ]);
    const setError = jest.fn();

    expect(applyServerError(error, setError, ['email'])).toBe('Invalid input');
    expect(setError).toHaveBeenCalledTimes(1);
    expect(setError).toHaveBeenCalledWith('email', { message: 'Email is invalid' });
    expect(getFieldErrors({})).toEqual({});
  });
});

describe('auth schemas', () => {
  const valid = {
    name: 'Ali',
    email: 'a@b.com',
    password: 'secret123',
    confirmPassword: 'secret123',
  };

  it('accepts valid values', () => {
    expect(signupSchema.safeParse(valid).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
  });

  it.each([
    ['name', 'A'],
    ['email', 'nope'],
    ['password', 'short1'],
    ['password', 'lettersonly'],
    ['password', `a1${'x'.repeat(71)}`],
    ['confirmPassword', 'different1'],
  ])('rejects a bad %s: %s', (field, value) => {
    const values = { ...valid, [field]: value };
    if (field === 'password') values.confirmPassword = value;
    expect(signupSchema.safeParse(values).success).toBe(false);
  });
});
