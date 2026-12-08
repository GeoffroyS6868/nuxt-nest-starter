import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuthDatabase } from "./auth-database";
import { AuthGuard } from "./auth.guard";
import { BETTER_AUTH, createBetterAuth } from "./better-auth";

@Global()
@Module({
  providers: [
    AuthDatabase,
    AuthGuard,
    {
      provide: BETTER_AUTH,
      inject: [ConfigService, AuthDatabase],
      useFactory: (config: ConfigService, database: AuthDatabase) => {
        const production = config.getOrThrow<boolean>("production");
        const cookieDomain = config.get<string>("cookie_domain");
        return createBetterAuth(database.pool, {
          apiUrl: config.getOrThrow<string>("api_url"),
          frontUrl: config.getOrThrow<string>("front_url"),
          secret: config.getOrThrow<string>("better_auth_secret"),
          trustedOrigins: config.getOrThrow<string[]>("cors_origins"),
          google: {
            clientId: config.get<string>("google_client_id") ?? "",
            clientSecret: config.get<string>("google_client_secret") ?? "",
          },
          cookieDomain: production && cookieDomain ? cookieDomain : undefined,
          secureCookies: production,
        });
      },
    },
  ],
  exports: [BETTER_AUTH, AuthGuard],
})
export class AuthModule {}
