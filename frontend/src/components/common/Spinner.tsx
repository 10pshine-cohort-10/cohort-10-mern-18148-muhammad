interface SpinnerProps {
  label?: string;
  fullScreen?: boolean;
}

export default function Spinner({ label = 'Loading', fullScreen = false }: SpinnerProps) {
  const spinner = (
    <span role="status" className="inline-flex items-center">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent"
      />
      <span className="sr-only">{label}</span>
    </span>
  );

  if (!fullScreen) return spinner;
  return (
    <div className="flex min-h-screen items-center justify-center text-indigo-600">{spinner}</div>
  );
}
