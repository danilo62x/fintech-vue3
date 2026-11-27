<template>
  <div>
    <PageHeader
      :title="t('tx.title')"
      :subtitle="t('tx.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('tx.title') }]"
    />

    <div class="space-y-4">
      <FilterBar
        :filters="filters"
        :accounts="accounts"
        exportable
        @change="onChange"
        @reset="onReset"
        @export="ui.notifySuccess(t('tx.exported'))"
      />

      <div v-if="filtered.length === 0" class="surface-card rounded-2xl border">
        <EmptyState icon="repeat" :title="t('tx.emptyTitle')" :description="t('tx.emptyDesc')" />
      </div>
      <template v-else>
        <TransactionTable :data="pageRows" @row-click="detail = $event" />
        <Pagination :page="currentPage" :page-count="pageCount" :total="filtered.length" :page-size="PAGE_SIZE" @change="page = $event" />
      </template>
    </div>

    <Drawer :open="detail !== null" :title="t('tx.detail.title')" @close="detail = null">
      <div v-if="detail" class="space-y-6">
        <div class="flex flex-col items-center text-center">
          <CategoryIcon :category="detail.category" :size="24" />
          <p class="mt-3 text-lg font-semibold text-heading">{{ detail.description }}</p>
          <p :class="`mt-1 text-2xl font-bold tabular-nums ${detail.amount > 0 ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500'}`">
            {{ formatSigned(detail.amount, detail.currency, locale) }}
          </p>
          <div class="mt-2"><StatusPill :status="detail.status" /></div>
        </div>

        <dl class="space-y-3 rounded-xl border border-themed p-4 text-sm">
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('tx.detail.counterparty') }}</dt>
            <dd class="text-right font-medium text-body">{{ detail.counterparty }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('tx.columns.category') }}</dt>
            <dd class="text-right font-medium text-body">{{ t(`tx.categories.${detail.category}`) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('tx.columns.method') }}</dt>
            <dd class="text-right font-medium text-body">{{ t(`tx.methods.${detail.method}`) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('tx.detail.account') }}</dt>
            <dd class="text-right font-medium text-body">{{ accountName(detail.accountId) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('tx.columns.date') }}</dt>
            <dd class="text-right font-medium text-body">{{ formatDateTime(detail.date, locale) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('tx.detail.id') }}</dt>
            <dd class="text-right font-medium text-body">{{ detail.id }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('tx.detail.amount') }}</dt>
            <dd class="text-right font-medium text-body">{{ formatCurrency(Math.abs(detail.amount), locale, 'BRL') }}</dd>
          </div>
        </dl>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBankStore } from '@/stores/bank'
import { useUiStore } from '@/stores/ui'
import { EMPTY_TX_FILTERS, filterTransactions, sortByDateDesc, paginate, type TxFilters } from '@/data/query'
import { formatCurrency, formatDateTime, formatSigned } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/fin/FilterBar.vue'
import TransactionTable from '@/components/fin/TransactionTable.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Drawer from '@/components/ui/Drawer.vue'
import CategoryIcon from '@/components/fin/CategoryIcon.vue'
import StatusPill from '@/components/fin/StatusPill.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import type { Transaction } from '@/data/types'

const PAGE_SIZE = 10

const { t, locale } = useI18n()
usePageTitle(computed(() => t('tx.title')))

const bank = useBankStore()
const ui = useUiStore()
const { transactions, accounts } = storeToRefs(bank)

const filters = ref<TxFilters>({ ...EMPTY_TX_FILTERS })
const page = ref(1)
const detail = ref<Transaction | null>(null)

const filtered = computed(() => sortByDateDesc(filterTransactions(transactions.value, filters.value)))
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const currentPage = computed(() => Math.min(page.value, pageCount.value))
const pageRows = computed(() => paginate(filtered.value, currentPage.value, PAGE_SIZE))

function onChange(patch: Partial<TxFilters>) {
  filters.value = { ...filters.value, ...patch }
  page.value = 1
}

function onReset() {
  filters.value = { ...EMPTY_TX_FILTERS }
  page.value = 1
}

function accountName(id: string) {
  return accounts.value.find((a) => a.id === id)?.name ?? '—'
}
</script>
