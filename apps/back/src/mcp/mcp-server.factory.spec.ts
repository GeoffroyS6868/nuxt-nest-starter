import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it, vi } from "vitest";
import { User } from "src/user/domain/user.entity";
import type { UserService } from "src/user/user.service";
import { McpServerFactory } from "./mcp-server.factory";

async function connect(user: User | null) {
  const users = { findById: vi.fn().mockResolvedValue(user) };
  const server = new McpServerFactory(users as unknown as UserService).create({
    userId: "user-1",
    clientId: "client-1",
  });
  const client = new Client({ name: "test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { client, users };
}

describe("McpServerFactory", () => {
  it("lists read-only tools that declare the OAuth scope", async () => {
    const { client } = await connect(null);
    const { tools } = await client.listTools();

    expect(tools.map(({ name }) => name)).toEqual(["get_profile"]);
    expect(tools[0]?.annotations).toMatchObject({ readOnlyHint: true });
    expect(tools[0]?._meta?.securitySchemes).toEqual([{ type: "oauth2", scopes: ["starter:mcp"] }]);
  });

  it("returns the profile of the signed-in user", async () => {
    const user = new User("a@b.com", "alice");
    user.id = "user-1";
    const { client, users } = await connect(user);

    const result = await client.callTool({ name: "get_profile", arguments: {} });
    const [content] = result.content as Array<{ text: string }>;

    expect(users.findById).toHaveBeenCalledWith("user-1");
    expect(JSON.parse(content!.text)).toEqual({
      id: "user-1",
      role: "user",
      email: "a@b.com",
      userName: "alice",
    });
  });
});
