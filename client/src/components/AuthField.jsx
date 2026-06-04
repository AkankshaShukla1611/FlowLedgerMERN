function AuthField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  touched,
  autoComplete,
}) {
  const inputClass = [
    touched && error ? 'input-invalid' : '',
    touched && !error && value ? 'input-valid' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={inputClass || undefined}
      />
      {error && touched && <p className="field-error">{error}</p>}
    </div>
  );
}

export default AuthField;
