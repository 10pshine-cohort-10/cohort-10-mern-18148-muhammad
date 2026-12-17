import { type ComponentPropsWithRef, type ReactNode, useId } from 'react';

export interface InputProps extends ComponentPropsWithRef<'input'> {
  label: string;
  error?: string;
  /** Shown inside the right edge of the field. */
  trailing?: ReactNode;
}

/**
 * A labelled input with its error message. Extra props (including `ref` from react-hook-form's
 * register) go to the <input>. `trailing` is shown inside the right edge of the field.
 */
export default function Input({ label, error, trailing, ...props }: InputProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`block w-full rounded-md border bg-white px-3 py-2 text-base focus:outline-2 focus:outline-indigo-600 ${
            error ? 'border-red-500' : 'border-slate-300'
          } ${trailing ? 'pr-16' : ''}`}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>}
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
