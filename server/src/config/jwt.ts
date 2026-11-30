const INSECURE_PLACEHOLDERS = new Set([
  "your_jwt_secret_key_here",
  "default_dev_secret",
  "replace_with_strong_random_secret_at_least_32_characters",
  "secret",
  "jwt_secret",
  "change_me",
  "changeme",
  "123456",
  "admin"
]);

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error(
      "FATAL: JWT_SECRET environment variable is missing or empty. Server cannot run without a secure signing key."
    );
  }

  if (INSECURE_PLACEHOLDERS.has(secret.toLowerCase())) {
    throw new Error(
      "FATAL: JWT_SECRET cannot be a publicly documented example or predictable placeholder. Please generate a unique secret."
    );
  }

  if (secret.length < 32) {
    throw new Error(
      "FATAL: JWT_SECRET is too short. It must be at least 32 characters long for cryptographic security."
    );
  }

  return secret;
};
