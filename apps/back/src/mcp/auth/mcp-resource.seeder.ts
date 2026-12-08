import { Inject, Injectable, type OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { BETTER_AUTH, mcpOAuthUrls, type BetterAuth } from "src/auth/better-auth";

/** Registers the MCP server as the OAuth resource access tokens are issued for. */
@Injectable()
export class McpResourceSeeder implements OnApplicationBootstrap {
  private readonly resource: string;

  constructor(
    @Inject(BETTER_AUTH) private readonly auth: BetterAuth,
    config: ConfigService,
  ) {
    this.resource = mcpOAuthUrls(config.getOrThrow<string>("api_url")).resource;
  }

  async onApplicationBootstrap(): Promise<void> {
    const { adapter } = await this.auth.$context;
    const where = [{ field: "identifier", value: this.resource }];
    if ((await adapter.findOne({ model: "oauthResource", where })) !== null) {
      return;
    }

    const now = new Date();
    await adapter.create({
      model: "oauthResource",
      data: {
        identifier: this.resource,
        name: "Starter MCP server",
        dpopBoundAccessTokensRequired: false,
        disabled: false,
        policyVersion: 1,
        createdAt: now,
        updatedAt: now,
      },
    });
  }
}
