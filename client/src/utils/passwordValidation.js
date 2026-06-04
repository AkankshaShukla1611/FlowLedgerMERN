export const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'Minimum 8 characters',
    test: (password) => password.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'At least one uppercase letter',
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: 'lowercase',
    label: 'At least one lowercase letter',
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: 'number',
    label: 'At least one number',
    test: (password) => /\d/.test(password),
  },
];

export function getPasswordChecks(password) {
  return PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
}

export function isPasswordValid(password) {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}

export function getPasswordStrength(password) {
  if (!password) {
    return { level: 'none', label: '', score: 0 };
  }

  const passedCount = PASSWORD_RULES.filter((rule) => rule.test(password)).length;

  if (passedCount <= 1) {
    return { level: 'weak', label: 'Weak', score: 1 };
  }

  if (passedCount <= 3) {
    return { level: 'medium', label: 'Medium', score: 2 };
  }

  return { level: 'strong', label: 'Strong', score: 3 };
}
