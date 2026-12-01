<template>
  <UContainer class="max-w-6xl py-8 sm:py-12">
    <header class="mb-6">
      <h1 class="text-highlighted text-3xl font-semibold tracking-tight sm:text-4xl">
        {{ t('page.complexValidation.title') }}
      </h1>
      <p class="text-muted mt-2 max-w-xl text-sm leading-6">
        {{ t('page.complexValidation.description') }}
      </p>
    </header>

    <UTabs
      :items="items"
      default-value="string"
      :unmount-on-hide="false"
      class="items-start"
      :ui="{ list: 'max-w-full overflow-x-auto sm:w-fit', trigger: 'shrink-0', content: 'pt-4' }"
    >
      <template #content="{ item }">
        <ValidationExamplesForm :sections="item.sections" />
      </template>
    </UTabs>
  </UContainer>
</template>

<script setup lang="ts">
import { collectionSections } from '~/schema/validation/collection';
import { dateSections } from '~/schema/validation/date';
import { fileSections } from '~/schema/validation/file';
import { numberSections } from '~/schema/validation/number';
import { otherSections } from '~/schema/validation/other';
import { makeStringSections } from '~/schema/validation/string';

definePageMeta({ layout: 'logged-in', key: 'zod-validation' });

const { t } = useI18n();
const categories = [
  { value: 'string', sections: makeStringSections(() => t('page.complexValidation.overrideEmail')) },
  { value: 'number', sections: numberSections },
  { value: 'date', sections: dateSections },
  { value: 'collection', sections: collectionSections },
  { value: 'file', sections: fileSections },
  { value: 'other', sections: otherSections },
];
const items = computed(() =>
  categories.map((category) => ({
    ...category,
    label: t('page.complexValidation.tabs.' + category.value),
  })),
);
</script>
