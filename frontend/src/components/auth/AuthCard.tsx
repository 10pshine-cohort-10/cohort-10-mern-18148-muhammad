import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthCardProps {
  title: string;
  serverError?: string;
  footer: {
    text: string;
    to: string;
    label: string;
    /** Router state to carry over, so "where the user came from" survives login <-> signup. */
    state?: unknown;
  };
  children: ReactNode;
}

/** The shared frame of the login and signup screens. */
export default function AuthCard({ title, serverError, footer, children }: AuthCardProps) {
  const location = footer.state;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-4 py-10">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-5 text-2xl font-semibold tracking-tight">{title}</h1>
        {serverError && (
          <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {serverError}
          </p>
        )}
        {children}
      </div>
      <p className="mt-4 text-center text-sm text-slate-600">
        {footer.text}{' '}
        <Link to={footer.to} state={location} className="font-medium text-indigo-600 underline">
          {footer.label}
        </Link>
      </p>
    </main>
  );
}
