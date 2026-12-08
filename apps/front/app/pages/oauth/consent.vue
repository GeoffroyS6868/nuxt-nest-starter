<script lang="ts" setup>
import { getApiErrorMessage } from "~/utils/apiError";

definePageMeta({
  middleware: [
    function (to) {
      if (!useUser().value) {
        return navigateTo({ path: "/login", query: to.query });
      }
    },
  ],
});

const SCOPE_KEYS = {
  "starter:mcp": "mcp",
  openid: "openid",
  profile: "profile",
  email: "email",
  offline_access: "offlineAccess",
} as const;
type KnownScope = keyof typeof SCOPE_KEYS;

function redirectTarget(uri: string): string {
  if (!URL.canParse(uri)) {
    return uri;
  }
  const url = new URL(uri);
  return ["http:", "https:"].includes(url.protocol) ? url.host : `${url.protocol}//${url.host}`;
}

const route = useRoute();
const toast = useToast();
const { t } = useI18n();
const user = useUser();
const clientId = computed(() => String(route.query.client_id ?? ""));
const requestedScopes = computed(() => String(route.query.scope ?? "").split(" "));
const scopeKeys = computed(() =>
  (Object.keys(SCOPE_KEYS) as KnownScope[])
    .filter((scope) => requestedScopes.value.includes(scope))
    .map((scope) => SCOPE_KEYS[scope]),
);
const target = computed(() => redirectTarget(String(route.query.redirect_uri ?? "")));
const pending = ref<"accept" | "deny" | null>(null);

const { data: client } = await useAsyncData(
  () => `oauth-client-${clientId.value}`,
  async () => {
    const { data } = await useAuthClient().oauth2.publicClient({
      query: { client_id: clientId.value },
    });
    return data;
  },
  { server: false },
);
const clientName = computed(
  () => client.value?.client_name || t("page.oauthConsent.unknownClient"),
);

async function decide(accept: boolean) {
  if (pending.value) {
    return;
  }
  pending.value = accept ? "accept" : "deny";
  try {
    const { data, error } = await useAuthClient().oauth2.consent({ accept });
    if (!error && followOAuthRedirect(data)) {
      return;
    }
    toast.add({ title: error?.message ?? t("page.oauthConsent.failed"), color: "error" });
  } catch (error) {
    toast.add({
      title: getApiErrorMessage(error) ?? t("page.oauthConsent.failed"),
      color: "error",
    });
  }
  pending.value = null;
}

useSeoMeta({ title: () => t("page.oauthConsent.pageTitle") });
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center px-4">
    <div class="border-default w-full max-w-md rounded-lg border p-6">
      <h1 class="text-2xl font-semibold">
        {{ $t("page.oauthConsent.title", { client: clientName }) }}
      </h1>
      <p class="text-muted mt-2 text-sm">
        {{ $t("page.oauthConsent.redirectsTo") }}
        <span class="text-highlighted font-mono">{{ target }}</span>
      </p>
      <p class="text-muted mt-4 text-sm">{{ $t("page.oauthConsent.description") }}</p>

      <ul class="border-default mt-4 space-y-3 border-y py-4 text-sm">
        <li v-for="key in scopeKeys" :key="key" class="flex items-start gap-3">
          <UIcon name="i-lucide-check" class="text-muted mt-0.5 size-4 shrink-0" />
          <span>{{ $t(`page.oauthConsent.scopes.${key}`) }}</span>
        </li>
      </ul>

      <p v-if="user" class="text-muted mt-4 text-xs">
        {{ $t("page.oauthConsent.signedInAs", { email: user.email }) }}
      </p>

      <div class="mt-6 grid grid-cols-2 gap-3">
        <UButton
          color="neutral"
          variant="outline"
          block
          :loading="pending === 'deny'"
          :disabled="pending !== null"
          @click="decide(false)"
        >
          {{ $t("page.oauthConsent.deny") }}
        </UButton>
        <UButton
          block
          :loading="pending === 'accept'"
          :disabled="pending !== null"
          @click="decide(true)"
        >
          {{ $t("page.oauthConsent.allow") }}
        </UButton>
      </div>
    </div>
  </div>
</template>
