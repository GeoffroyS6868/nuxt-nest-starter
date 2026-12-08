import { Migration } from "@mikro-orm/migrations";

export class Migration20261208202111 extends Migration {
  override name = "Migration20261208202111";

  override up(): void | Promise<void> {
    this.addSql(
      `create table "jwks" ("id" uuid not null default gen_random_uuid(), "public_key" text not null, "private_key" text not null, "alg" text null, "crv" text null, "created_at" timestamptz not null, "expires_at" timestamptz null, primary key ("id"));`,
    );

    this.addSql(
      `create table "oauth_client_assertion" ("id" text not null, "expires_at" timestamptz not null, primary key ("id"));`,
    );

    this.addSql(
      `create table "oauth_resource" ("id" uuid not null default gen_random_uuid(), "identifier" text not null, "name" text not null, "access_token_ttl" int null, "refresh_token_ttl" int null, "signing_algorithm" text null, "signing_key_id" text null, "allowed_scopes" jsonb null, "custom_claims" jsonb null, "dpop_bound_access_tokens_required" boolean null, "disabled" boolean null, "policy_version" int null, "metadata" jsonb null, "created_at" timestamptz null, "updated_at" timestamptz null, primary key ("id"));`,
    );
    this.addSql(
      `alter table "oauth_resource" add constraint "oauth_resource_identifier_unique" unique ("identifier");`,
    );

    this.addSql(
      `create table "user" ("id" uuid not null default gen_random_uuid(), "role" varchar(255) not null default 'user', "email" varchar(255) not null, "email_verified" boolean not null default false, "user_name" varchar(255) not null, "avatar_url" varchar(255) null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), primary key ("id"));`,
    );
    this.addSql(`alter table "user" add constraint "user_email_unique" unique ("email");`);

    this.addSql(
      `create table "session" ("id" uuid not null default gen_random_uuid(), "user_id" uuid not null, "token" text not null, "expires_at" timestamptz not null, "ip_address" text null, "user_agent" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), primary key ("id"));`,
    );
    this.addSql(`create index "session_user_id_index" on "session" ("user_id");`);
    this.addSql(`alter table "session" add constraint "session_token_unique" unique ("token");`);

    this.addSql(
      `create table "oauth_client" ("id" uuid not null default gen_random_uuid(), "client_id" text not null, "client_secret" text null, "client_discovery_id" text null, "disabled" boolean null, "skip_consent" boolean null, "enable_end_session" boolean null, "subject_type" text null, "scopes" jsonb null, "client_credentials_scopes" jsonb null, "user_id" uuid null, "created_at" timestamptz null, "updated_at" timestamptz null, "name" text null, "uri" text null, "icon" text null, "contacts" jsonb null, "tos" text null, "policy" text null, "software_id" text null, "software_version" text null, "software_statement" text null, "redirect_uris" jsonb not null, "post_logout_redirect_uris" jsonb null, "backchannel_logout_uri" text null, "backchannel_logout_session_required" boolean null, "token_endpoint_auth_method" text null, "application_type" text null, "jwks" text null, "jwks_uri" text null, "grant_types" jsonb null, "response_types" jsonb null, "require_pkce" boolean null, "dpop_bound_access_tokens" boolean null, "reference_id" text null, "metadata" jsonb null, primary key ("id"));`,
    );
    this.addSql(
      `alter table "oauth_client" add constraint "oauth_client_client_id_unique" unique ("client_id");`,
    );
    this.addSql(`create index "oauth_client_user_id_index" on "oauth_client" ("user_id");`);

    this.addSql(
      `create table "oauth_refresh_token" ("id" uuid not null default gen_random_uuid(), "token" text not null, "client_id" text not null, "session_id" uuid null, "user_id" uuid not null, "reference_id" text null, "authorization_code_id" text null, "resources" jsonb null, "requested_user_info_claims" jsonb null, "expires_at" timestamptz not null, "created_at" timestamptz not null, "revoked" timestamptz null, "rotated_at" timestamptz null, "rotation_replay_response" text null, "rotation_replay_expires_at" timestamptz null, "auth_time" timestamptz null, "confirmation" jsonb null, "scopes" jsonb not null, primary key ("id"));`,
    );
    this.addSql(
      `alter table "oauth_refresh_token" add constraint "oauth_refresh_token_token_unique" unique ("token");`,
    );
    this.addSql(
      `create index "oauth_refresh_token_client_id_index" on "oauth_refresh_token" ("client_id");`,
    );
    this.addSql(
      `create index "oauth_refresh_token_session_id_index" on "oauth_refresh_token" ("session_id");`,
    );
    this.addSql(
      `create index "oauth_refresh_token_user_id_index" on "oauth_refresh_token" ("user_id");`,
    );
    this.addSql(
      `create index "oauth_refresh_token_authorization_code_id_index" on "oauth_refresh_token" ("authorization_code_id");`,
    );

    this.addSql(
      `create table "oauth_consent" ("id" uuid not null default gen_random_uuid(), "client_id" text not null, "user_id" uuid null, "reference_id" text null, "resources" jsonb null, "requested_user_info_claims" jsonb null, "scopes" jsonb not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, primary key ("id"));`,
    );
    this.addSql(`create index "oauth_consent_client_id_index" on "oauth_consent" ("client_id");`);
    this.addSql(`create index "oauth_consent_user_id_index" on "oauth_consent" ("user_id");`);

    this.addSql(
      `create table "oauth_client_resource" ("id" uuid not null default gen_random_uuid(), "client_id" text not null, "resource_id" text not null, "metadata" jsonb null, "created_at" timestamptz null, primary key ("id"));`,
    );
    this.addSql(
      `create index "oauth_client_resource_client_id_index" on "oauth_client_resource" ("client_id");`,
    );
    this.addSql(
      `create index "oauth_client_resource_resource_id_index" on "oauth_client_resource" ("resource_id");`,
    );
    this.addSql(
      `alter table "oauth_client_resource" add constraint "oauth_client_resource_client_id_resource_id_unique" unique ("client_id", "resource_id");`,
    );

    this.addSql(
      `create table "oauth_access_token" ("id" uuid not null default gen_random_uuid(), "token" text not null, "client_id" text not null, "session_id" uuid null, "user_id" uuid null, "reference_id" text null, "authorization_code_id" text null, "resources" jsonb null, "requested_user_info_claims" jsonb null, "refresh_id" uuid null, "expires_at" timestamptz not null, "created_at" timestamptz not null, "revoked" timestamptz null, "confirmation" jsonb null, "scopes" jsonb not null, primary key ("id"));`,
    );
    this.addSql(
      `alter table "oauth_access_token" add constraint "oauth_access_token_token_unique" unique ("token");`,
    );
    this.addSql(
      `create index "oauth_access_token_client_id_index" on "oauth_access_token" ("client_id");`,
    );
    this.addSql(
      `create index "oauth_access_token_session_id_index" on "oauth_access_token" ("session_id");`,
    );
    this.addSql(
      `create index "oauth_access_token_user_id_index" on "oauth_access_token" ("user_id");`,
    );
    this.addSql(
      `create index "oauth_access_token_authorization_code_id_index" on "oauth_access_token" ("authorization_code_id");`,
    );
    this.addSql(
      `create index "oauth_access_token_refresh_id_index" on "oauth_access_token" ("refresh_id");`,
    );

    this.addSql(
      `create table "account" ("id" uuid not null default gen_random_uuid(), "user_id" uuid not null, "account_id" text not null, "provider_id" text not null, "access_token" text null, "refresh_token" text null, "access_token_expires_at" timestamptz null, "refresh_token_expires_at" timestamptz null, "scope" text null, "id_token" text null, "password" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), primary key ("id"));`,
    );
    this.addSql(`create index "account_user_id_index" on "account" ("user_id");`);
    this.addSql(
      `alter table "account" add constraint "account_provider_id_account_id_unique" unique ("provider_id", "account_id");`,
    );

    this.addSql(
      `create table "verification" ("id" uuid not null default gen_random_uuid(), "identifier" text not null, "value" text not null, "expires_at" timestamptz not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), primary key ("id"));`,
    );
    this.addSql(`create index "verification_identifier_index" on "verification" ("identifier");`);

    this.addSql(
      `alter table "session" add constraint "session_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "oauth_client" add constraint "oauth_client_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "oauth_refresh_token" add constraint "oauth_refresh_token_client_id_foreign" foreign key ("client_id") references "oauth_client" ("client_id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "oauth_refresh_token" add constraint "oauth_refresh_token_session_id_foreign" foreign key ("session_id") references "session" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "oauth_refresh_token" add constraint "oauth_refresh_token_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "oauth_consent" add constraint "oauth_consent_client_id_foreign" foreign key ("client_id") references "oauth_client" ("client_id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "oauth_consent" add constraint "oauth_consent_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "oauth_client_resource" add constraint "oauth_client_resource_client_id_foreign" foreign key ("client_id") references "oauth_client" ("client_id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "oauth_client_resource" add constraint "oauth_client_resource_resource_id_foreign" foreign key ("resource_id") references "oauth_resource" ("identifier") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "oauth_access_token" add constraint "oauth_access_token_client_id_foreign" foreign key ("client_id") references "oauth_client" ("client_id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "oauth_access_token" add constraint "oauth_access_token_session_id_foreign" foreign key ("session_id") references "session" ("id") on update cascade on delete set null;`,
    );
    this.addSql(
      `alter table "oauth_access_token" add constraint "oauth_access_token_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete cascade;`,
    );
    this.addSql(
      `alter table "oauth_access_token" add constraint "oauth_access_token_refresh_id_foreign" foreign key ("refresh_id") references "oauth_refresh_token" ("id") on update cascade on delete cascade;`,
    );

    this.addSql(
      `alter table "account" add constraint "account_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade on delete cascade;`,
    );
  }
}
