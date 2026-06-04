function PasswordStrength({ strength, show }) {
  if (!show || strength.level === 'none') {
    return null;
  }

  return (
    <div className="password-strength">
      <div className="password-strength-header">
        <span>Password strength</span>
        <span className={`strength-label strength-${strength.level}`}>
          {strength.label}
        </span>
      </div>
      <div className="password-strength-bar" aria-hidden="true">
        <div
          className={`password-strength-fill strength-${strength.level}`}
          style={{ width: `${(strength.score / 3) * 100}%` }}
        />
      </div>
    </div>
  );
}

export default PasswordStrength;
