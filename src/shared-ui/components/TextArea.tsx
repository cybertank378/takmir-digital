import { type TextareaHTMLAttributes, useId } from "react";

export interface TextAreaProps extends Readonly<TextareaHTMLAttributes<HTMLTextAreaElement>> {
  readonly label: string;
  readonly error?: string;
  readonly helperText?: string;
}

export function TextArea({
  label,
  error,
  helperText,
  required,
  id,
  rows = 4,
  className = "",
  ...rest
}: TextAreaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={textareaId} className="text-sm font-medium text-[#172b24]">
        {label}
        {required ? (
          <span className="ml-1 text-[#b91c1c]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#172b24] placeholder:text-[#64748b] focus:border-[#0b8c87] focus:outline-none focus:ring-2 focus:ring-[#0b8c87]/30 disabled:cursor-not-allowed disabled:bg-[#f4f7f5] ${
          error ? "border-[#b91c1c]" : "border-[#e2e8f0]"
        } ${className}`.trim()}
        {...rest}
      />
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
