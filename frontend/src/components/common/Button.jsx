import Spinner from './Spinner.jsx';
import { buttonClasses } from './buttonClasses.js';

export default function Button({
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${buttonClasses(variant)} ${className}`}
      {...props}
    >
      {loading && <Spinner label="Please wait" />}
      {children}
    </button>
  );
}
