interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="space-y-1">
      {label && <label className="block text-sm font-medium text-brand-700">{label}</label>}
      <input className={`input ${error ? 'border-danger' : ''} ${className}`} {...props} />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
