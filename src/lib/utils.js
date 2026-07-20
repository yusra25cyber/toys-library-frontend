export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function getErrorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || err?.message || fallback;
}

export function validate(validations, values) {
  const errors = {};
  for (const [field, rules] of Object.entries(validations)) {
    for (const rule of rules) {
      const error = rule(values[field], values);
      if (error) { errors[field] = error; break; }
    }
  }
  return errors;
}

export const rules = {
  required: (msg) => (v) => (!v || (typeof v === 'string' && !v.trim()) ? (msg || 'This field is required') : null),
  email: () => (v) => (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Invalid email address' : null),
  minLength: (min) => (v) => (v && v.length < min ? `Must be at least ${min} characters` : null),
};
