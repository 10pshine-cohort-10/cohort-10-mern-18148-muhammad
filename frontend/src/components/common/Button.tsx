import type { ComponentPropsWithoutRef } from 'react';
import { type ButtonVariant, buttonClasses } from './buttonClasses';
import Spinner from './Spinner';

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant;
  loading?: boolean;
}

export default function Button({
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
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
