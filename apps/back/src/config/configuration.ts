import { resolveCorsOrigins } from "src/common/environment/cors-origins";
import {
  getApiUrl,
  getBetterAuthSecret,
  getCookieDomain,
  getDatabasePassword,
  getFrontUrl,
  getGoogleClientId,
  getGoogleClientSecret,
} from "src/common/environment/secrets";

export default () => {
  const production = process.env.NODE_ENV === "production";
  const frontUrl = getFrontUrl();

  return {
    databasePassword: getDatabasePassword(),
    better_auth_secret: getBetterAuthSecret(),
    google_client_secret: getGoogleClientSecret(),
    google_client_id: getGoogleClientId(),
    api_url: getApiUrl(),
    front_url: frontUrl,
    cors_origins: resolveCorsOrigins({
      isProduction: production,
      frontUrl,
      extraOrigins: process.env.CORS_ORIGINS ?? "",
    }),
    cookie_domain: getCookieDomain(),
    production,
  };
};
