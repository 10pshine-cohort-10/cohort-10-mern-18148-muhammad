import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import Input, { type InputProps } from './Input';

export default function PasswordInput({ label, ...props }: Omit<InputProps, 'trailing'>) {
  const [visible, setVisible] = useState(false);
  const action = `${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`;
  const Icon = visible ? EyeOff : Eye;

  return (
    <Input
      label={label}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={action}
          aria-pressed={visible}
          title={action}
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-brand-700"
        >
          <Icon className="size-4.5" aria-hidden="true" />
        </button>
      }
      {...props}
    />
  );
}
