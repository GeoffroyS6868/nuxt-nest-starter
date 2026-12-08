import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { FastifyReply, FastifyRequest } from "fastify";
import { MCP_SCOPE, mcpOAuthUrls } from "src/auth/better-auth";
import { bearerToken, McpAccessTokenVerifier } from "./mcp-access-token";

export interface McpAccess {
  userId: string;
  clientId: string;
}

export type McpRequest = FastifyRequest & { mcpAccess: McpAccess };

export function protectedResourceMetadataUrl(apiUrl: string): string {
  return `${new URL(mcpOAuthUrls(apiUrl).resource).origin}/.well-known/oauth-protected-resource/mcp`;
}

/** Requires an MCP access token and answers with the challenge MCP clients start OAuth from. */
@Injectable()
export class McpAuthGuard implements CanActivate {
  private readonly resourceMetadataUrl: string;

  constructor(
    private readonly verifier: McpAccessTokenVerifier,
    config: ConfigService,
  ) {
    this.resourceMetadataUrl = protectedResourceMetadataUrl(config.getOrThrow<string>("api_url"));
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<McpRequest>();
    const reply = context.switchToHttp().getResponse<FastifyReply>();
    const token = bearerToken(request.headers.authorization);
    const check = token === null ? null : await this.verifier.check(token);

    const challenge = (error?: string) => {
      const attributes = [
        ...(error === undefined ? [] : [`error="${error}"`]),
        `scope="${MCP_SCOPE}"`,
        `resource_metadata="${this.resourceMetadataUrl}"`,
      ];
      reply.header("WWW-Authenticate", `Bearer ${attributes.join(", ")}`);
    };

    switch (check?.status) {
      case "valid":
        request.mcpAccess = { userId: check.userId, clientId: check.clientId };
        return true;
      case "insufficient_scope":
        challenge("insufficient_scope");
        throw new ForbiddenException(`Reconnect and grant the ${MCP_SCOPE} scope.`);
      case "invalid":
      case undefined:
        challenge(token === null ? undefined : "invalid_token");
        throw new UnauthorizedException("Sign in to use the MCP server.");
      default: {
        const unreachable: never = check;
        return unreachable;
      }
    }
  }
}
