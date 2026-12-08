import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { McpRequest } from "./mcp-auth.guard";

/** Rate-limits MCP calls per user rather than per IP, since agents often share egress IPs. */
@Injectable()
export class McpThrottlerGuard extends ThrottlerGuard {
  protected override async getTracker(request: McpRequest): Promise<string> {
    return request.mcpAccess.userId;
  }
}
