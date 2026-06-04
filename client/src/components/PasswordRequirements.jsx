function PasswordRequirements({ checks, show }) {
  if (!show) {
    return null;
  }

  return (
    <ul className="password-requirements">
      {checks.map((check) => (
        <li
          key={check.id}
          className={check.passed ? 'requirement-passed' : 'requirement-failed'}
        >
          <span className="requirement-icon" aria-hidden="true">
            {check.passed ? '✓' : '○'}
          </span>
          {check.label}
        </li>
      ))}
    </ul>
  );
}

export default PasswordRequirements;
