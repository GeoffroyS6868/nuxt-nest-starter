import { Module } from "@nestjs/common";
import { UserModule } from "src/user/user.module";
import { McpAccessTokenVerifier } from "./auth/mcp-access-token";
import { McpAuthGuard } from "./auth/mcp-auth.guard";
import { McpResourceSeeder } from "./auth/mcp-resource.seeder";
import { OAuthDiscoveryController } from "./auth/oauth-discovery.controller";
import { McpController } from "./mcp.controller";
import { McpServerFactory } from "./mcp-server.factory";

@Module({
  imports: [UserModule],
  controllers: [McpController, OAuthDiscoveryController],
  providers: [McpServerFactory, McpAccessTokenVerifier, McpAuthGuard, McpResourceSeeder],
})
export class McpModule {}
