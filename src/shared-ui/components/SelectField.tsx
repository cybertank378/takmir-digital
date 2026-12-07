import { type SelectHTMLAttributes, useId } from "react";

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SelectFieldProps extends Readonly<SelectHTMLAttributes<HTMLSelectElement>> {
  readonly label: string;
  readonly options: readonly SelectOption[];
  readonly placeholder?: string;
  readonly error?: string;
  readonly helperText?: string;
}

export function SelectField({
  label,
  options,
  placeholder,
  error,
  helperText,
  required,
  id,
  className = "",
  ...rest
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-[#172b24]">
        {label}
        {required ? (
          <span className="ml-1 text-[#b91c1c]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <select
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#172b24] focus:border-[#0b8c87] focus:outline-none focus:ring-2 focus:ring-[#0b8c87]/30 disabled:cursor-not-allowed disabled:bg-[#f4f7f5] ${
          error ? "border-[#b91c1c]" : "border-[#e2e8f0]"
        } ${className}`.trim()}
        {...rest}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#b91c1c]">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[#64748b]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
