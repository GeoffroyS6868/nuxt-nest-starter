<script lang="ts" setup>
const config = useRuntimeConfig();
const toast = useToast();
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();

interface LoginState {
  email: string;
  password: string;
}

const state = reactive<LoginState>({
  email: "",
  password: "",
});

const pending = ref(false);

function safeRedirectTarget(): string {
  const raw = route.query.redirect;
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) {
    return localePath("/");
  }
  return raw;
}

onMounted(async () => {
  const user = useUser();

  if (user.value === undefined) {
    user.value = await getProfile();
  }

  // An MCP client sends a signed-in user here to sign in again: keep the form.
  if (!user.value || isOAuthSignIn(route.query)) {
    return;
  }

  await navigateTo(safeRedirectTarget());
});

async function onSubmit(event: Event) {
  event.preventDefault();
  if (pending.value) {
    return;
  }

  pending.value = true;

  try {
    const { data, error } = await useAuthClient().signIn.email({
      email: state.email.trim(),
      password: state.password,
    });

    if (error) {
      toast.add({
        title: error.message ?? t("page.authentication.errors.loginFailed"),
        color: "error",
      });
      return;
    }

    if (followOAuthRedirect(data)) {
      return;
    }

    const user = useUser();
    user.value = await getProfile();
    await navigateTo(safeRedirectTarget());
  } finally {
    pending.value = false;
  }
}

async function googleLogin() {
  const { origin } = window.location;
  await useAuthClient().signIn.social({
    provider: "google",
    callbackURL: new URL(safeRedirectTarget(), origin).href,
    errorCallbackURL: new URL("/?authError=google", origin).href,
  });
}
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center px-4">
    <div class="border-default w-full max-w-sm rounded-lg border p-6">
      <h1 class="text-2xl font-semibold">{{ $t("page.authentication.login") }}</h1>
      <p class="text-muted mt-2 mb-6 text-sm">
        {{ $t("page.authentication.noAccount") }}
        <ULink class="text-primary" :to="{ path: $localePath('/register'), query: route.query }">
          {{ $t("page.authentication.register") }}
        </ULink>
      </p>

      <form class="flex flex-col gap-3" @submit="onSubmit">
        <UFormField :label="$t('page.authentication.email')">
          <UInput v-model="state.email" type="email" autocomplete="email" class="w-full" />
        </UFormField>
        <UFormField :label="$t('page.authentication.password')">
          <UInput
            v-model="state.password"
            type="password"
            autocomplete="current-password"
            class="w-full"
          />
        </UFormField>
        <UButton type="submit" :loading="pending" block>
          {{ $t("page.authentication.login") }}
        </UButton>
      </form>

      <UButton
        v-if="config.public.googleAuth && !isOAuthSignIn(route.query)"
        class="mt-3"
        variant="outline"
        color="neutral"
        block
        @click="googleLogin"
      >
        {{ $t("page.authentication.google") }}
      </UButton>
    </div>
  </div>
</template>
