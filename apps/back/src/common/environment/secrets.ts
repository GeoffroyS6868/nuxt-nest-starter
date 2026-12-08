import { readFileSync } from "fs";

function readOptionalSecret(envName: string, fileName: string): string {
  const fromEnv = process.env[envName];
  if (fromEnv !== undefined) {
    return fromEnv;
  }

  try {
    return readFileSync(`/run/secrets/${fileName}`, "utf8").trim();
  } catch {
    return "";
  }
}

function readRequiredSecret(envName: string, fileName: string, label: string): string {
  const value = readOptionalSecret(envName, fileName);
  if (value) {
    return value;
  }
  throw new Error(`${label} not found`);
}

export function getDatabasePassword(): string {
  return readRequiredSecret("DB_PASSWORD", "starter_db_password", "Database password");
}

export function getBetterAuthSecret(): string {
  const value = readRequiredSecret(
    "BETTER_AUTH_SECRET",
    "starter_better_auth_secret",
    "Better Auth secret",
  );
  if (process.env.NODE_ENV === "production" && value.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters in production.");
  }
  return value;
}

export function getGoogleClientSecret(): string {
  return readOptionalSecret("GOOGLE_CLIENT_SECRET", "starter_google_secret");
}

export function getGoogleClientId(): string {
  return readOptionalSecret("GOOGLE_CLIENT_ID", "starter_google_id");
}

function readUrl(envName: string, developmentDefault: string): string {
  const value = process.env[envName];
  if (value) {
    return value.replace(/\/$/, "");
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(`${envName} is required in production.`);
  }
  return developmentDefault;
}

/** Public site origin: CORS, login and OAuth consent pages. */
export function getFrontUrl(): string {
  return readUrl("FRONT_URL", "http://localhost:4000");
}

/** Public API origin: Better Auth base URL, OAuth issuer and MCP resource. */
export function getApiUrl(): string {
  return readUrl("API_URL", "http://localhost:4001");
}

export function getCookieDomain(): string {
  return process.env.COOKIE_DOMAIN ?? "";
}
