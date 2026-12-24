import { useId } from 'react';
import './Input.css';

export function Input({
  label,
  hint,
  error,
  leftIcon,
  rightElement,
  className = '',
  id,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={`rr-field ${className}`}>
      {label && (
        <label htmlFor={inputId} className="rr-field__label">
          {label}
        </label>
      )}
      <div className="rr-field__control">
        {leftIcon && <span className="rr-field__icon">{leftIcon}</span>}
        <input
          id={inputId}
          className={[
            'rr-input',
            leftIcon ? 'rr-input--with-icon' : '',
            rightElement ? 'rr-input--with-right' : '',
            error ? 'rr-input--error' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />
        {rightElement && (
          <span className="rr-field__right">{rightElement}</span>
        )}
      </div>
      {error && <span className="rr-field__error">{error}</span>}
      {!error && hint && <span className="rr-field__hint">{hint}</span>}
    </div>
  );
}

export function Select({ label, hint, error, children, className = '', id, ...props }) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={`rr-field ${className}`}>
      {label && (
        <label htmlFor={selectId} className="rr-field__label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`rr-select ${error ? 'rr-input--error' : ''}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="rr-field__error">{error}</span>}
      {!error && hint && <span className="rr-field__hint">{hint}</span>}
    </div>
  );
}

export function Textarea({ label, hint, error, className = '', id, ...props }) {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className={`rr-field ${className}`}>
      {label && (
        <label htmlFor={textareaId} className="rr-field__label">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`rr-textarea ${error ? 'rr-input--error' : ''}`}
        {...props}
      />
      {error && <span className="rr-field__error">{error}</span>}
      {!error && hint && <span className="rr-field__hint">{hint}</span>}
    </div>
  );
}
