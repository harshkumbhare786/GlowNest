export type SignInFieldErrors = {
  email?: string | undefined;
  password?: string | undefined;
};

export type SignUpFieldErrors = {
  name?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  password?: string | undefined;
  confirmPassword?: string | undefined;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
const PHONE_10_DIGIT_REGEX = /^\d{10}$/;

export function getPasswordChecks(password: string) {
  return {
    minLength: password.length >= 8,
    hasUpperAndLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

export function validateSignIn(email: string, password: string): SignInFieldErrors {
  const errors: SignInFieldErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Enter a valid email address (e.g. name@example.com).";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  return errors;
}

export function validateSignUp(values: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}): SignUpFieldErrors {
  const errors: SignUpFieldErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedPhone = values.phone.trim();

  if (!trimmedName) {
    errors.name = "Full name is required.";
  } else if (trimmedName.length < 2 || trimmedName.length > 60) {
    errors.name = "Name must be between 2 and 60 characters.";
  } else if (!NAME_REGEX.test(trimmedName)) {
    errors.name = "Name can only contain letters and spaces.";
  }

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Enter a valid email address (e.g. name@example.com).";
  }

  if (!trimmedPhone) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_10_DIGIT_REGEX.test(trimmedPhone)) {
    errors.phone = "Phone number must be exactly 10 digits.";
  }

  const checks = getPasswordChecks(values.password);
  if (!values.password) {
    errors.password = "Password is required.";
  } else if (!checks.minLength || !checks.hasUpperAndLower || !checks.hasNumber) {
    errors.password = "Use 8+ chars with uppercase, lowercase, and a number.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}
