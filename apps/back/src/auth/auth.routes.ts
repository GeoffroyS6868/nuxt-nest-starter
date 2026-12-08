import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { fromNodeHeaders } from "better-auth/node";
import type { FastifyInstance } from "fastify";
import { AUTH_BASE_PATH, BETTER_AUTH, type BetterAuth } from "./better-auth";

/** Serves Better Auth under /auth/* in its own Fastify scope, with the raw request body. */
function authRoutes(auth: BetterAuth) {
  return async (instance: FastifyInstance) => {
    instance.removeAllContentTypeParsers();
    instance.addContentTypeParser("*", { parseAs: "string" }, (_request, body, done) => {
      done(null, body);
    });

    instance.route({
      method: ["GET", "POST"],
      url: `${AUTH_BASE_PATH}/*`,
      handler: async (request, reply) => {
        const response = await auth.handler(
          new Request(new URL(request.url, auth.options.baseURL), {
            method: request.method,
            headers: fromNodeHeaders(request.headers),
            body: typeof request.body === "string" ? request.body : undefined,
          }),
        );

        reply.status(response.status);
        for (const [key, value] of response.headers) {
          if (key !== "set-cookie") {
            reply.header(key, value);
          }
        }
        const cookies = response.headers.getSetCookie();
        if (cookies.length > 0) {
          reply.header("set-cookie", cookies);
        }

        return reply.send(response.body ? Buffer.from(await response.arrayBuffer()) : null);
      },
    });
  };
}

export async function registerAuthRoutes(app: NestFastifyApplication): Promise<void> {
  await app.register(authRoutes(app.get<BetterAuth>(BETTER_AUTH)));
}
