<template>
  <ol class="flex items-center">
    <li
      v-for="(label, i) in steps"
      :key="label"
      :class="`flex items-center ${i === steps.length - 1 ? '' : 'flex-1'}`"
    >
      <div class="flex flex-col items-center gap-1.5">
        <span
          :class="`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition ${
            i < current
              ? 'border-brand-500 bg-brand-500 text-white'
              : i === current
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-themed text-muted'
          }`"
        >
          <IconBase v-if="i < current" name="check" :size="16" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span
          :class="`hidden text-xs font-medium sm:block ${i === current || i < current ? 'text-heading' : 'text-muted'}`"
        >
          {{ label }}
        </span>
      </div>
      <span
        v-if="i !== steps.length - 1"
        :class="`mx-2 h-0.5 flex-1 ${i < current ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'}`"
      />
    </li>
  </ol>
</template>

<script setup lang="ts">
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{
  steps: string[]
  current: number
}>()
</script>
