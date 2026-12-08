/**
 * Better Auth owns these tables and writes them through its own pg pool. MikroORM declares
 * them only so `mikro:migrate:create` keeps them in sync instead of dropping them.
 */
import { defineEntity, p } from "@mikro-orm/core";
import { User } from "../../user/domain/user.entity";

export const SessionSchema = defineEntity({
  name: "Session",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    user: p.manyToOne(User).deleteRule("cascade").index(),
    token: p.text().unique(),
    expiresAt: p.datetime().type("timestamptz"),
    ipAddress: p.text().nullable(),
    userAgent: p.text().nullable(),
    createdAt: p.datetime().type("timestamptz").defaultRaw("now()"),
    updatedAt: p.datetime().type("timestamptz").defaultRaw("now()"),
  },
});

export const AccountSchema = defineEntity({
  name: "Account",
  uniques: [{ properties: ["providerId", "accountId"] }],
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    user: p.manyToOne(User).deleteRule("cascade").index(),
    accountId: p.text(),
    providerId: p.text(),
    accessToken: p.text().nullable(),
    refreshToken: p.text().nullable(),
    accessTokenExpiresAt: p.datetime().type("timestamptz").nullable(),
    refreshTokenExpiresAt: p.datetime().type("timestamptz").nullable(),
    scope: p.text().nullable(),
    idToken: p.text().nullable(),
    password: p.text().nullable(),
    createdAt: p.datetime().type("timestamptz").defaultRaw("now()"),
    updatedAt: p.datetime().type("timestamptz").defaultRaw("now()"),
  },
});

export const VerificationSchema = defineEntity({
  name: "Verification",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    identifier: p.text().index(),
    value: p.text(),
    expiresAt: p.datetime().type("timestamptz"),
    createdAt: p.datetime().type("timestamptz").defaultRaw("now()"),
    updatedAt: p.datetime().type("timestamptz").defaultRaw("now()"),
  },
});
