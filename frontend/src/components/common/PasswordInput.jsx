import { useState } from 'react';
import Input from './Input.jsx';

export default function PasswordInput({ label, ...props }) {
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
          className="rounded px-1 text-sm font-medium text-brand-600 hover:text-brand-800"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      }
      {...props}
    />
  );
}
