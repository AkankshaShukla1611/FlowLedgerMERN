import { useState } from 'react';
import PasswordRequirements from './PasswordRequirements';
import PasswordStrength from './PasswordStrength';
import { getPasswordChecks, getPasswordStrength } from '../utils/passwordValidation';

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.88" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.16 4.19" />
      <path d="M1 1l22 22" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    </svg>
  );
}

function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  touched,
  showStrength = false,
  showRequirements = false,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);
  const checks = getPasswordChecks(value);
  const strength = getPasswordStrength(value);
  const showHints = showStrength || showRequirements;

  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className={`password-input-wrapper ${error && touched ? 'input-invalid' : ''} ${touched && !error && value ? 'input-valid' : ''}`}>
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="password-input"
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          <EyeIcon open={visible} />
        </button>
      </div>

      {error && touched && <p className="field-error">{error}</p>}

      {showHints && (
        <div className="password-hints">
          <PasswordStrength strength={strength} show={showStrength && value.length > 0} />
          <PasswordRequirements checks={checks} show={showRequirements && value.length > 0} />
        </div>
      )}
    </div>
  );
}

export default PasswordInput;
