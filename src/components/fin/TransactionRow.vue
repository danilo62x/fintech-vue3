<template>
  <button
    type="button"
    class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
    @click="emit('click')"
  >
    <CategoryIcon :category="tx.category" />
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-heading">{{ tx.description }}</p>
      <p class="truncate text-xs text-muted">
        {{ t(`tx.categories.${tx.category}`) }} · {{ formatDate(tx.date, locale) }}
      </p>
    </div>
    <div class="flex flex-col items-end gap-1">
      <AmountText :value="tx.amount" :currency="tx.currency" />
      <StatusPill v-if="showStatus && tx.status !== 'completed'" :status="tx.status" />
    </div>
  </button>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { formatDate } from '@/lib/format'
import CategoryIcon from './CategoryIcon.vue'
import AmountText from './AmountText.vue'
import StatusPill from './StatusPill.vue'
import type { Transaction } from '@/data/types'

withDefaults(
  defineProps<{
    tx: Transaction
    showStatus?: boolean
  }>(),
  { showStatus: false }
)

const emit = defineEmits<{ click: [] }>()

const { t, locale } = useI18n()
</script>
