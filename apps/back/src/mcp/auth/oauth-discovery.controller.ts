import { Controller, Get, Inject, Res } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SkipThrottle } from "@nestjs/throttler";
import {
  oauthProviderAuthServerMetadata,
  oauthProviderOpenIdConfigMetadata,
} from "@better-auth/oauth-provider";
import type { FastifyReply } from "fastify";
import {
  BETTER_AUTH,
  MCP_SCOPES_SUPPORTED,
  mcpOAuthUrls,
  type McpOAuthUrls,
  type BetterAuth,
} from "src/auth/better-auth";

async function send(reply: FastifyReply, response: Response): Promise<void> {
  reply.status(response.status);
  for (const [key, value] of response.headers) {
    reply.header(key, value);
  }
  await reply.send(await response.text());
}

/** OAuth discovery documents MCP clients read before they register and sign in. */
@SkipThrottle()
@Controller(".well-known")
export class OAuthDiscoveryController {
  private readonly urls: McpOAuthUrls;
  private readonly authServerMetadata: (request: Request) => Promise<Response>;
  private readonly openIdConfiguration: (request: Request) => Promise<Response>;

  constructor(@Inject(BETTER_AUTH) auth: BetterAuth, config: ConfigService) {
    this.urls = mcpOAuthUrls(config.getOrThrow<string>("api_url"));
    this.authServerMetadata = oauthProviderAuthServerMetadata(auth);
    this.openIdConfiguration = oauthProviderOpenIdConfigMetadata(auth);
  }

  @Get(["oauth-protected-resource", "oauth-protected-resource/mcp"])
  protectedResource() {
    return {
      resource: this.urls.resource,
      resource_name: "Nuxt Nest Starter",
      authorization_servers: [this.urls.issuer],
      bearer_methods_supported: ["header"],
      scopes_supported: MCP_SCOPES_SUPPORTED,
    };
  }

  @Get(["oauth-authorization-server", "oauth-authorization-server/auth"])
  async authorizationServer(@Res() reply: FastifyReply) {
    await send(reply, await this.authServerMetadata(this.metadataRequest()));
  }

  @Get("openid-configuration/auth")
  async openIdConfigurationDocument(@Res() reply: FastifyReply) {
    await send(reply, await this.openIdConfiguration(this.metadataRequest()));
  }

  private metadataRequest(): Request {
    return new Request(this.urls.issuer, { headers: { accept: "application/json" } });
  }
}
