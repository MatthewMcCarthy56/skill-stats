const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
const SYNTHETIC_EMAIL_DOMAIN = "users.skillstats.internal";

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_PATTERN.test(username);
}

export function toSyntheticEmail(username: string): string {
  return `${normalizeUsername(username)}@${SYNTHETIC_EMAIL_DOMAIN}`;
}
