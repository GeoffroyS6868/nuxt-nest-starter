import { Controller, Delete, Get, HttpCode, Post, Req, Res, UseGuards } from "@nestjs/common";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { FastifyReply } from "fastify";
import { log } from "evlog";
import { McpAuthGuard, type McpRequest } from "./auth/mcp-auth.guard";
import { McpThrottlerGuard } from "./auth/mcp-throttler.guard";
import { McpServerFactory } from "./mcp-server.factory";

const METHOD_NOT_ALLOWED = {
  jsonrpc: "2.0",
  error: { code: -32_000, message: "Method not allowed." },
  id: null,
};

/** Stateless Streamable HTTP MCP endpoint: one server and transport per POST. */
@Controller("mcp")
export class McpController {
  constructor(private readonly servers: McpServerFactory) {}

  @Post()
  @UseGuards(McpAuthGuard, McpThrottlerGuard)
  async handle(@Req() request: McpRequest, @Res() reply: FastifyReply) {
    const server = this.servers.create(request.mcpAccess);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    // WARNING: attach before handleRequest; on the stateless JSON path the response usually ends inside it.
    reply.raw.on("close", () => {
      void transport.close();
      void server.close();
    });

    reply.hijack();
    try {
      await server.connect(transport);
      await transport.handleRequest(request.raw, reply.raw, request.body);
    } catch (error) {
      log.error({
        component: McpController.name,
        message: "MCP request failed",
        error: error instanceof Error ? error : new Error(String(error)),
        userId: request.mcpAccess.userId,
      });
      if (!reply.raw.headersSent) {
        reply.raw.writeHead(500, { "Content-Type": "application/json" }).end(
          JSON.stringify({
            jsonrpc: "2.0",
            error: { code: -32_603, message: "Internal server error" },
            id: null,
          }),
        );
      }
    }
  }

  @Get()
  @HttpCode(405)
  noStream() {
    return METHOD_NOT_ALLOWED;
  }

  @Delete()
  @HttpCode(405)
  noSession() {
    return METHOD_NOT_ALLOWED;
  }
}
