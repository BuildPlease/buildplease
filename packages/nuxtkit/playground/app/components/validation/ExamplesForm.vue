<template>
  <UForm
    ref="form"
    :schema="schema"
    :state="state"
    class="space-y-5"
    @submit="passed = true"
    @error="passed = false"
  >
    <div class="flex flex-wrap gap-3 sm:justify-end">
      <UButton
        type="button"
        color="neutral"
        variant="subtle"
        icon="i-lucide-circle-alert"
        class="min-h-10 rounded-full px-4"
        :label="t('page.complexValidation.showErrors')"
        @click="loadExamples(false)"
      />
      <UButton
        type="button"
        color="primary"
        variant="soft"
        icon="i-lucide-circle-check"
        class="min-h-10 rounded-full px-4"
        :label="t('page.complexValidation.fillValid')"
        @click="loadExamples(true)"
      />
    </div>

    <UCard
      v-for="(section, index) in sections"
      :key="index"
    >
      <template
        v-if="section.heading"
        #header
      >
        <h2 class="text-highlighted font-semibold">{{ t('page.complexValidation.groups.' + section.heading) }}</h2>
      </template>

      <div class="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <UFormField
          v-for="field in section.fields"
          :key="field.name"
          :name="field.name"
          :error-pattern="field.nestedPath"
          :label="t('page.complexValidation.fields.' + field.name)"
        >
          <USelect
            v-if="field.input === 'sample'"
            v-model="samples[field.name]"
            :items="sampleOptions"
            class="w-full"
            @update:model-value="passed = false"
          />
          <UInput
            v-else
            v-model="inputs[field.name]"
            :type="field.input"
            :step="field.input === 'number' ? 'any' : undefined"
            class="w-full"
            @update:model-value="passed = false"
          />
        </UFormField>
      </div>
    </UCard>

    <div class="flex flex-col items-center gap-3 pt-2">
      <UButton
        type="submit"
        size="lg"
        class="min-h-11 w-full max-w-xs justify-center rounded-full"
        :label="t('page.complexValidation.validate')"
      />
      <p
        v-if="passed"
        role="status"
        class="text-success text-center text-sm"
      >
        {{ t('page.complexValidation.valid') }}
      </p>
    </div>
  </UForm>
</template>

<script setup lang="ts">
import type { Form } from '@nuxt/ui';
import { z } from 'zod';

import type { ValidationSection } from '~/schema/validation/types';

type SampleChoice = 'invalid' | 'valid';

const props = defineProps<{ sections: readonly ValidationSection[] }>();
const { t, locale } = useI18n();

const sections = props.sections.map((section) => ({
  heading: section.heading,
  fields: Object.entries(section.examples).map(([name, example]) => ({
    ...example,
    name: name,
    nestedPath: new RegExp('^' + name + '\\.'),
  })),
}));
const fields = sections.flatMap((section) => section.fields);

const schema = z.object(
  Object.fromEntries(
    fields.map((field) => {
      if (field.input !== 'sample') return [field.name, field.schema];

      const schema = z.preprocess((choice) => (choice === 'valid' ? field.valid : field.invalid), field.schema);
      return [field.name, schema];
    }),
  ),
);

const inputs = reactive<Record<string, string | number>>({});
const samples = reactive<Record<string, SampleChoice>>({});
const state = computed(() => ({ ...inputs, ...samples }));
const form = useTemplateRef<Form<typeof schema>>('form');
const passed = ref(false);

const sampleOptions = computed<{ label: string; value: SampleChoice }[]>(() => [
  { label: t('page.complexValidation.invalidSample'), value: 'invalid' },
  { label: t('page.complexValidation.validSample'), value: 'valid' },
]);

function fillExamples(valid: boolean): void {
  for (const field of fields) {
    if (field.input === 'sample') {
      samples[field.name] = valid ? 'valid' : 'invalid';
    } else {
      inputs[field.name] = valid ? field.valid : field.invalid;
    }
  }
}

async function validateExamples(): Promise<void> {
  const result = await form.value?.validate({ silent: true });
  passed.value = result !== undefined && result !== false;
}

async function loadExamples(valid: boolean): Promise<void> {
  fillExamples(valid);
  await nextTick();
  await validateExamples();
}

fillExamples(false);
onMounted(validateExamples);

watch(locale, async () => {
  const names = new Set(form.value?.getErrors().map(({ name }) => name?.split('.')[0]));
  const visibleFields = fields.filter(({ name }) => names.has(name)).map(({ name }) => name);
  if (visibleFields.length) await form.value?.validate({ name: visibleFields, silent: true });
});
</script>
