<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: firstName })" />

    <div class="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div class="space-y-6">
        <BalanceCard :value="total" :change-percent="changePercent" />

        <div class="grid gap-4 sm:grid-cols-2">
          <KpiCard
            :title="t('dashboard.kpis.income')"
            :value="formatCurrency(flow.income, locale, 'BRL')"
            icon="arrow-down-left"
            accent="success"
            trend="up"
            trend-value="8.2%"
          />
          <KpiCard
            :title="t('dashboard.kpis.expense')"
            :value="formatCurrency(flow.expense, locale, 'BRL')"
            icon="arrow-up-right"
            accent="error"
            trend="down"
            trend-value="3.1%"
          />
        </div>
      </div>

      <!-- Quick actions -->
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <h3 class="text-sm font-semibold text-heading">{{ t('dashboard.quickActions') }}</h3>
        <div class="mt-4 grid grid-cols-2 gap-3">
          <RouterLink
            v-for="a in QUICK_ACTIONS"
            :key="a.key"
            :to="a.to"
            class="flex flex-col items-center gap-2 rounded-xl border border-themed p-4 text-center transition hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
          >
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase :name="a.icon" :size="20" />
            </span>
            <span class="text-xs font-medium text-body">{{ t(`dashboard.actions.${a.key}`) }}</span>
          </RouterLink>
        </div>

        <h3 class="mt-6 text-sm font-semibold text-heading">{{ t('dashboard.accounts') }}</h3>
        <div class="mt-3 space-y-2">
          <AccountCard
            v-for="a in accounts.slice(0, 3)"
            :key="a.id"
            :account="a"
            :balance="a.type === 'crypto' ? cryptoVal : undefined"
          />
        </div>
      </div>
    </div>

    <!-- Net worth + spending -->
    <div class="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-sm font-semibold text-heading">{{ t('dashboard.netWorth') }}</h3>
            <p class="text-xs text-muted">{{ formatCurrency(total, locale, 'BRL') }}</p>
          </div>
          <div class="flex rounded-lg border border-themed p-0.5">
            <button
              v-for="p in (['week', 'month', 'year'] as Period[])"
              :key="p"
              type="button"
              :class="`rounded-md px-3 py-1 text-xs font-medium transition ${
                period === p ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'
              }`"
              @click="period = p"
            >
              {{ t(`dashboard.periods.${p}`) }}
            </button>
          </div>
        </div>
        <div class="mt-4">
          <ApexChart type="area" :height="280" :series="areaSeries" :options="areaOptions" />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <h3 class="text-sm font-semibold text-heading">{{ t('dashboard.spending') }}</h3>
        <p v-if="spending.length === 0" class="py-12 text-center text-sm text-muted">{{ t('common.noResults') }}</p>
        <ApexChart v-else type="donut" :height="280" :series="spending.map((s) => s.amount)" :options="donutOptions" />
      </div>
    </div>

    <!-- Recent transactions + crypto market -->
    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-heading">{{ t('dashboard.recent') }}</h3>
          <RouterLink to="/app/transacoes" class="text-xs font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <div class="mt-3 space-y-1">
          <TransactionRow v-for="tx in recent" :key="tx.id" :tx="tx" show-status />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-heading">{{ t('dashboard.market') }}</h3>
          <RouterLink to="/app/investimentos" class="text-xs font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <div class="mt-3 space-y-1">
          <AssetRow v-for="a in movers" :key="a.id" :asset="a" :clickable="false" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useBankStore } from '@/stores/bank'
import { useInvestStore } from '@/stores/invest'
import { NET_WORTH } from '@/data/mock'
import { totalBalance, monthFlow, spendingByCategory, portfolioValue, sortByDateDesc } from '@/data/query'
import { formatCurrency, formatCompact } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import IconBase from '@/components/ui/IconBase.vue'
import BalanceCard from '@/components/fin/BalanceCard.vue'
import KpiCard from '@/components/fin/KpiCard.vue'
import AccountCard from '@/components/fin/AccountCard.vue'
import TransactionRow from '@/components/fin/TransactionRow.vue'
import AssetRow from '@/components/fin/AssetRow.vue'

type Period = 'week' | 'month' | 'year'

const QUICK_ACTIONS = [
  { to: '/app/transferir', icon: 'send', key: 'transfer' },
  { to: '/app/transacoes', icon: 'file-invoice', key: 'pay' },
  { to: '/app/contas', icon: 'plus-circle', key: 'deposit' },
  { to: '/app/investimentos', icon: 'trending-up', key: 'invest' },
]

const CAT_COLORS = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff', '#6ce9a6', '#fdb022']

const { t, locale } = useI18n()
usePageTitle(computed(() => t('dashboard.title')))

const auth = useAuthStore()
const bank = useBankStore()
const invest = useInvestStore()
const { accounts, transactions } = storeToRefs(bank)
const { holdings, market } = storeToRefs(invest)

const period = ref<Period>('month')

const firstName = computed(() => auth.user?.name?.split(' ')[0] || '')
const total = computed(() => totalBalance(accounts.value, holdings.value))
const flow = computed(() => monthFlow(transactions.value))
const spending = computed(() => spendingByCategory(transactions.value))
const cryptoVal = computed(() => portfolioValue(holdings.value))
const recent = computed(() => sortByDateDesc(transactions.value).slice(0, 6))
const movers = computed(() => market.value.slice(0, 4))

const series = computed(() => NET_WORTH[period.value])
const changePercent = computed(() => {
  const s = series.value
  return s.length > 1 ? ((s[s.length - 1].value - s[0].value) / s[0].value) * 100 : 0
})

const areaSeries = computed(() => [{ name: t('dashboard.netWorth'), data: series.value.map((p) => p.value) }])

const areaOptions = computed<ApexOptions>(() => ({
  chart: { type: 'area' },
  xaxis: {
    categories: series.value.map((p) => p.date),
    type: 'datetime',
    labels: { format: period.value === 'year' ? 'MMM' : 'dd/MM' },
  },
  yaxis: { labels: { formatter: (v: number) => formatCompact(v, locale.value) } },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
  colors: ['#465fff'],
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, locale.value, 'BRL') } },
}))

const donutOptions = computed<ApexOptions>(() => ({
  labels: spending.value.map((s) => t(`tx.categories.${s.category}`)),
  colors: CAT_COLORS,
  legend: { position: 'bottom' },
  stroke: { width: 0 },
  plotOptions: { pie: { donut: { size: '68%' } } },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, locale.value, 'BRL') } },
}))
</script>
