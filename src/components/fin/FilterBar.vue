<template>
  <div class="surface-card rounded-2xl border p-4">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="16" />
        </span>
        <input
          :value="filters.query"
          :placeholder="t('tx.searchPlaceholder')"
          class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          @input="emit('change', { query: ($event.target as HTMLInputElement).value })"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          :class="selectClass"
          :value="filters.period"
          @change="emit('change', { period: ($event.target as HTMLSelectElement).value as TxFilters['period'] })"
        >
          <option value="all">{{ t('tx.filters.allPeriods') }}</option>
          <option value="7d">{{ t('tx.filters.last7') }}</option>
          <option value="30d">{{ t('tx.filters.last30') }}</option>
          <option value="90d">{{ t('tx.filters.last90') }}</option>
        </select>

        <select
          :class="selectClass"
          :value="filters.accountId"
          @change="emit('change', { accountId: ($event.target as HTMLSelectElement).value })"
        >
          <option value="">{{ t('tx.filters.allAccounts') }}</option>
          <option v-for="a in accounts" :key="a.id" :value="a.id">{{ a.name }}</option>
        </select>

        <select
          :class="selectClass"
          :value="filters.category"
          @change="emit('change', { category: ($event.target as HTMLSelectElement).value as TxFilters['category'] })"
        >
          <option value="">{{ t('tx.filters.allCategories') }}</option>
          <option v-for="c in CATEGORIES" :key="c" :value="c">{{ t(`tx.categories.${c}`) }}</option>
        </select>

        <select
          :class="selectClass"
          :value="filters.method"
          @change="emit('change', { method: ($event.target as HTMLSelectElement).value as TxFilters['method'] })"
        >
          <option value="">{{ t('tx.filters.allMethods') }}</option>
          <option v-for="m in METHODS" :key="m" :value="m">{{ t(`tx.methods.${m}`) }}</option>
        </select>

        <select
          :class="selectClass"
          :value="filters.status"
          @change="emit('change', { status: ($event.target as HTMLSelectElement).value as TxFilters['status'] })"
        >
          <option value="">{{ t('tx.filters.allStatuses') }}</option>
          <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`tx.statuses.${s}`) }}</option>
        </select>

        <button
          v-if="hasFilters"
          type="button"
          class="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="emit('reset')"
        >
          <IconBase name="x" :size="15" /> {{ t('tx.filters.clear') }}
        </button>

        <button
          v-if="exportable"
          type="button"
          class="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="emit('export')"
        >
          <IconBase name="download" :size="15" /> {{ t('tx.export') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { EMPTY_TX_FILTERS, type TxFilters } from '@/data/query'
import type { Account } from '@/data/types'

const props = withDefaults(
  defineProps<{
    filters: TxFilters
    accounts: Account[]
    exportable?: boolean
  }>(),
  { exportable: false }
)

const emit = defineEmits<{
  change: [patch: Partial<TxFilters>]
  reset: []
  export: []
}>()

const { t } = useI18n()

const CATEGORIES = ['income', 'transfer', 'food', 'shopping', 'transport', 'housing', 'health', 'leisure', 'investment', 'crypto', 'bills']
const METHODS = ['pix', 'ted', 'boleto', 'card', 'crypto']
const STATUSES = ['completed', 'pending', 'failed']

const selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

const hasFilters = computed(() => JSON.stringify(props.filters) !== JSON.stringify(EMPTY_TX_FILTERS))
</script>
