<template>
  <span :class="`font-semibold tabular-nums ${color} ${extraClass}`">{{ formatSigned(value, currency, locale) }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatSigned } from '@/lib/format'
import type { Currency } from '@/data/types'

const props = withDefaults(
  defineProps<{
    value: number
    currency: Currency
    signed?: boolean
    extraClass?: string
  }>(),
  { signed: true, extraClass: '' }
)

const { locale } = useI18n()

const color = computed(() =>
  !props.signed
    ? 'text-heading'
    : props.value > 0
      ? 'text-success-600 dark:text-success-500'
      : props.value < 0
        ? 'text-error-600 dark:text-error-500'
        : 'text-body'
)
</script>
