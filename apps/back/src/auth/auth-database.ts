import { Injectable, type OnApplicationShutdown } from "@nestjs/common";
import { Pool } from "pg";
import { getDatabasePassword } from "src/common/environment/secrets";

const AUTH_POOL_SIZE = 5;

// WARNING: Better Auth needs its own pool; MikroORM's pool parses timestamptz as strings, which breaks session expiry checks.
@Injectable()
export class AuthDatabase implements OnApplicationShutdown {
  readonly pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5433", 10),
    user: process.env.DB_USER || "starter",
    password: getDatabasePassword(),
    database: process.env.DB_NAME || "starter",
    max: AUTH_POOL_SIZE,
  });

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
