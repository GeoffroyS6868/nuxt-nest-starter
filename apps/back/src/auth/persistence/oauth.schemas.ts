/**
 * Tables of Better Auth's JWT and OAuth Provider plugins, which back the MCP sign-in.
 * Declared for migrations only, like `auth.schemas.ts`.
 */
import { defineEntity, p } from "@mikro-orm/core";
import { User } from "../../user/domain/user.entity";
import { SessionSchema } from "./auth.schemas";

export const JwksSchema = defineEntity({
  name: "Jwks",
  tableName: "jwks",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    publicKey: p.text(),
    privateKey: p.text(),
    alg: p.text().nullable(),
    crv: p.text().nullable(),
    createdAt: p.datetime().type("timestamptz"),
    expiresAt: p.datetime().type("timestamptz").nullable(),
  },
});

export const OauthClientSchema = defineEntity({
  name: "OauthClient",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    clientId: p.text().unique(),
    clientSecret: p.text().nullable(),
    clientDiscoveryId: p.text().nullable(),
    disabled: p.boolean().nullable(),
    skipConsent: p.boolean().nullable(),
    enableEndSession: p.boolean().nullable(),
    subjectType: p.text().nullable(),
    scopes: p.json().$type<string[]>().nullable(),
    clientCredentialsScopes: p.json().$type<string[]>().nullable(),
    user: p.manyToOne(User).nullable().deleteRule("cascade").index(),
    createdAt: p.datetime().type("timestamptz").nullable(),
    updatedAt: p.datetime().type("timestamptz").nullable(),
    name: p.text().nullable(),
    uri: p.text().nullable(),
    icon: p.text().nullable(),
    contacts: p.json().$type<string[]>().nullable(),
    tos: p.text().nullable(),
    policy: p.text().nullable(),
    softwareId: p.text().nullable(),
    softwareVersion: p.text().nullable(),
    softwareStatement: p.text().nullable(),
    redirectUris: p.json().$type<string[]>(),
    postLogoutRedirectUris: p.json().$type<string[]>().nullable(),
    backchannelLogoutUri: p.text().nullable(),
    backchannelLogoutSessionRequired: p.boolean().nullable(),
    tokenEndpointAuthMethod: p.text().nullable(),
    applicationType: p.text().nullable(),
    jwks: p.text().nullable(),
    jwksUri: p.text().nullable(),
    grantTypes: p.json().$type<string[]>().nullable(),
    responseTypes: p.json().$type<string[]>().nullable(),
    requirePKCE: p.boolean().nullable(),
    dpopBoundAccessTokens: p.boolean().nullable(),
    referenceId: p.text().nullable(),
    metadata: p.json().nullable(),
  },
});

export const OauthResourceSchema = defineEntity({
  name: "OauthResource",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    identifier: p.text().unique(),
    name: p.text(),
    accessTokenTtl: p.integer().nullable(),
    refreshTokenTtl: p.integer().nullable(),
    signingAlgorithm: p.text().nullable(),
    signingKeyId: p.text().nullable(),
    allowedScopes: p.json().$type<string[]>().nullable(),
    customClaims: p.json().nullable(),
    dpopBoundAccessTokensRequired: p.boolean().nullable(),
    disabled: p.boolean().nullable(),
    policyVersion: p.integer().nullable(),
    metadata: p.json().nullable(),
    createdAt: p.datetime().type("timestamptz").nullable(),
    updatedAt: p.datetime().type("timestamptz").nullable(),
  },
});

export const OauthClientResourceSchema = defineEntity({
  name: "OauthClientResource",
  uniques: [{ properties: ["client", "resource"] }],
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    client: p
      .manyToOne(OauthClientSchema)
      .targetKey("clientId")
      .fieldName("client_id")
      .deleteRule("cascade")
      .index(),
    resource: p
      .manyToOne(OauthResourceSchema)
      .targetKey("identifier")
      .fieldName("resource_id")
      .deleteRule("cascade")
      .index(),
    metadata: p.json().nullable(),
    createdAt: p.datetime().type("timestamptz").nullable(),
  },
});

export const OauthRefreshTokenSchema = defineEntity({
  name: "OauthRefreshToken",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    token: p.text().unique(),
    client: p
      .manyToOne(OauthClientSchema)
      .targetKey("clientId")
      .fieldName("client_id")
      .deleteRule("cascade")
      .index(),
    session: p.manyToOne(SessionSchema).nullable().deleteRule("set null").index(),
    user: p.manyToOne(User).deleteRule("cascade").index(),
    referenceId: p.text().nullable(),
    authorizationCodeId: p.text().nullable().index(),
    resources: p.json().$type<string[]>().nullable(),
    requestedUserInfoClaims: p.json().$type<string[]>().nullable(),
    expiresAt: p.datetime().type("timestamptz"),
    createdAt: p.datetime().type("timestamptz"),
    revoked: p.datetime().type("timestamptz").nullable(),
    rotatedAt: p.datetime().type("timestamptz").nullable(),
    rotationReplayResponse: p.text().nullable(),
    rotationReplayExpiresAt: p.datetime().type("timestamptz").nullable(),
    authTime: p.datetime().type("timestamptz").nullable(),
    confirmation: p.json().nullable(),
    scopes: p.json().$type<string[]>(),
  },
});

export const OauthAccessTokenSchema = defineEntity({
  name: "OauthAccessToken",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    token: p.text().unique(),
    client: p
      .manyToOne(OauthClientSchema)
      .targetKey("clientId")
      .fieldName("client_id")
      .deleteRule("cascade")
      .index(),
    session: p.manyToOne(SessionSchema).nullable().deleteRule("set null").index(),
    user: p.manyToOne(User).nullable().deleteRule("cascade").index(),
    referenceId: p.text().nullable(),
    authorizationCodeId: p.text().nullable().index(),
    resources: p.json().$type<string[]>().nullable(),
    requestedUserInfoClaims: p.json().$type<string[]>().nullable(),
    refresh: p.manyToOne(OauthRefreshTokenSchema).nullable().deleteRule("cascade").index(),
    expiresAt: p.datetime().type("timestamptz"),
    createdAt: p.datetime().type("timestamptz"),
    revoked: p.datetime().type("timestamptz").nullable(),
    confirmation: p.json().nullable(),
    scopes: p.json().$type<string[]>(),
  },
});

export const OauthConsentSchema = defineEntity({
  name: "OauthConsent",
  properties: {
    id: p.uuid().primary().defaultRaw("gen_random_uuid()"),
    client: p
      .manyToOne(OauthClientSchema)
      .targetKey("clientId")
      .fieldName("client_id")
      .deleteRule("cascade")
      .index(),
    user: p.manyToOne(User).nullable().deleteRule("cascade").index(),
    referenceId: p.text().nullable(),
    resources: p.json().$type<string[]>().nullable(),
    requestedUserInfoClaims: p.json().$type<string[]>().nullable(),
    scopes: p.json().$type<string[]>(),
    createdAt: p.datetime().type("timestamptz"),
    updatedAt: p.datetime().type("timestamptz"),
  },
});

export const OauthClientAssertionSchema = defineEntity({
  name: "OauthClientAssertion",
  properties: {
    id: p.text().primary(),
    expiresAt: p.datetime().type("timestamptz"),
  },
});
