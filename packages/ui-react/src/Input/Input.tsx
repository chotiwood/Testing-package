import { forwardRef, useState, type InputHTMLAttributes } from 'react';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  inputSize?: InputSize;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, inputSize = 'md', disabled, className, ...props },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const hasError = !!error;

  const inputCls = [
    'asd-input',
    `asd-input--${inputSize}`,
    focused && 'asd-input--focused',
    hasError && 'asd-input--error',
    disabled && 'asd-input--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const labelCls = ['asd-input-label', hasError && 'asd-input-label--error']
    .filter(Boolean)
    .join(' ');

  const helperCls = ['asd-input-helper', hasError && 'asd-input-helper--error']
    .filter(Boolean)
    .join(' ');

  return (
    <div className="asd-input-wrapper">
      {label && <label className={labelCls}>{label}</label>}
      <input
        ref={ref}
        disabled={disabled}
        className={inputCls}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        {...props}
      />
      {(error || hint) && <span className={helperCls}>{error || hint}</span>}
    </div>
  );
});
