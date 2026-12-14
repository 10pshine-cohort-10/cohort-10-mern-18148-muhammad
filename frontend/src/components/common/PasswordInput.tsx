import { useState } from 'react';
import Input, { type InputProps } from './Input';

export default function PasswordInput({ label, ...props }: Omit<InputProps, 'trailing'>) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      label={label}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="rounded px-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      }
      {...props}
    />
  );
}
