export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error(
      "FATAL: JWT_SECRET environment variable is missing or empty. Server cannot run without a secure signing key."
    );
  }
  return secret;
};
