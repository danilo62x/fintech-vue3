<template>
  <span :class="`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONE[category]}`">
    <IconBase :name="ICON[category]" :size="size" />
  </span>
</template>

<script setup lang="ts">
import IconBase from '@/components/ui/IconBase.vue'
import type { TxCategory } from '@/data/types'

withDefaults(
  defineProps<{
    category: TxCategory
    size?: number
  }>(),
  { size: 18 }
)

const ICON: Record<TxCategory, string> = {
  income: 'arrow-down-left',
  transfer: 'send',
  food: 'coffee',
  shopping: 'shopping-bag',
  transport: 'car',
  housing: 'home',
  health: 'heart',
  leisure: 'bolt',
  investment: 'trending-up',
  crypto: 'bitcoin',
  bills: 'file-invoice',
}

const TONE: Record<TxCategory, string> = {
  income: 'bg-success-50 text-success-600 dark:bg-success-500/15',
  transfer: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15',
  food: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  shopping: 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15',
  transport: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  housing: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15',
  health: 'bg-error-50 text-error-600 dark:bg-error-500/15',
  leisure: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  investment: 'bg-success-50 text-success-600 dark:bg-success-500/15',
  crypto: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  bills: 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15',
}
</script>
