<script lang="ts" setup>
const toast = useToast();
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();

interface RegisterState {
  email: string;
  userName: string;
  password: string;
}

const state = reactive<RegisterState>({
  email: "",
  userName: "",
  password: "",
});

const pending = ref(false);

onMounted(async () => {
  const user = useUser();
  if (user.value === undefined) {
    user.value = await getProfile();
  }
  if (user.value && !isOAuthSignIn(route.query)) {
    await navigateTo(localePath("/"));
  }
});

async function onSubmit(event: Event) {
  event.preventDefault();
  if (pending.value) {
    return;
  }

  pending.value = true;

  try {
    const { data, error } = await useAuthClient().signUp.email({
      email: state.email.trim(),
      name: state.userName.trim(),
      password: state.password,
    });

    if (error) {
      toast.add({
        title: error.message ?? t("page.authentication.errors.signupFailed"),
        color: "error",
      });
      return;
    }

    if (followOAuthRedirect(data as OAuthRedirect | null)) {
      return;
    }

    const user = useUser();
    user.value = await getProfile();
    await navigateTo(localePath("/"));
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center px-4">
    <div class="border-default w-full max-w-sm rounded-lg border p-6">
      <h1 class="text-2xl font-semibold">{{ $t("page.authentication.register") }}</h1>
      <p class="text-muted mt-2 mb-6 text-sm">
        {{ $t("page.authentication.hasAccount") }}
        <ULink class="text-primary" :to="{ path: $localePath('/login'), query: route.query }">
          {{ $t("page.authentication.login") }}
        </ULink>
      </p>

      <form class="flex flex-col gap-3" @submit="onSubmit">
        <UFormField :label="$t('page.authentication.userName')">
          <UInput v-model="state.userName" autocomplete="username" class="w-full" />
        </UFormField>
        <UFormField :label="$t('page.authentication.email')">
          <UInput v-model="state.email" type="email" autocomplete="email" class="w-full" />
        </UFormField>
        <UFormField
          :label="$t('page.authentication.password')"
          :description="$t('page.authentication.passwordHint')"
        >
          <UInput
            v-model="state.password"
            type="password"
            autocomplete="new-password"
            class="w-full"
          />
        </UFormField>
        <UButton type="submit" :loading="pending" block>
          {{ $t("page.authentication.register") }}
        </UButton>
      </form>
    </div>
  </div>
</template>
