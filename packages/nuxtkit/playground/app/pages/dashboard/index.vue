<template>
  <UPage class="py-10">
    <div class="mx-auto w-full max-w-5xl space-y-8">
      <UCard class="text-center">
        <h1 class="text-2xl font-semibold">
          {{ t('page.dashboard.welcomeBack') }}
        </h1>

        <p class="mt-1 text-sm">
          {{ t('page.dashboard.loginSuccess') }}
        </p>

        <div class="mt-6">
          <UButton
            block
            size="lg"
            color="primary"
            icon="i-lucide-arrow-left"
            :disabled="state.isLoading"
            @click="onGoHome"
          >
            {{ t('page.dashboard.goHome') }}
          </UButton>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h2 class="text-base font-medium">
            {{ t('page.dashboard.sections.basicOperations.title') }}
          </h2>
        </template>

        <div class="grid gap-3">
          <UButton
            color="info"
            variant="ghost"
            :loading="state.isLoading"
            icon="i-lucide-circle-off"
            @click="onTestUnauthorized"
          >
            {{ t('operation.action.testUnauthorized') }}
          </UButton>

          <UButton
            color="warning"
            variant="ghost"
            icon="i-lucide-bug"
            @click="onTestErrorNotifier"
          >
            {{ t('operation.action.testErrorNotifier') }}
          </UButton>
        </div>
      </UCard>
    </div>
  </UPage>
</template>

<script setup lang="ts">
import type { DashboardViewModel } from '~/feature/dashboard/view-model';
import { Routes, Symbols } from '~/symbols';

const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();

const viewModel = useInstance<DashboardViewModel>(Symbols.DI.Playground.Feature.Dashboard.ViewModel);
const notifyError = useErrorNotifier();
const state = viewModel.state;

useBindViewModel(viewModel);

function onGoHome() {
  router.push(localePath(Routes.Root.path));
}

async function onTestUnauthorized() {
  await viewModel.executeUnauthorized();
}

function onTestErrorNotifier() {
  notifyError(new Error('Simulated test error'));
}

definePageMeta({ layout: 'logged-in' });
</script>
