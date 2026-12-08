import { Injectable } from "@nestjs/common";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { MCP_SCOPE } from "src/auth/better-auth";
import { UserMapper } from "src/user/user.mapper";
import { UserService } from "src/user/user.service";
import type { McpAccess } from "./auth/mcp-auth.guard";

const READ_TOOL = {
  annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  _meta: { securitySchemes: [{ type: "oauth2", scopes: [MCP_SCOPE] }] },
} as const;

function json(value: object): CallToolResult {
  return { content: [{ type: "text", text: JSON.stringify(value) }] };
}

/** Builds one MCP server per request, bound to the signed-in user. Register new tools here. */
@Injectable()
export class McpServerFactory {
  constructor(private readonly users: UserService) {}

  create(access: McpAccess): McpServer {
    const server = new McpServer(
      { name: "starter", title: "Nuxt Nest Starter", version: "1.0.0" },
      { instructions: "Tools of the Nuxt Nest Starter API, on behalf of the signed-in user." },
    );

    server.registerTool(
      "get_profile",
      {
        title: "Get profile",
        description: "The profile of the signed-in user: email, username and role.",
        ...READ_TOOL,
      },
      async () => {
        const user = await this.users.findById(access.userId);
        return user
          ? json(UserMapper.toDto(user))
          : { isError: true, content: [{ type: "text", text: "User not found." }] };
      },
    );

    return server;
  }
}
