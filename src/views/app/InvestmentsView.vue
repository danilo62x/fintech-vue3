<template>
  <div>
    <PageHeader
      :title="t('invest.title')"
      :subtitle="t('invest.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('invest.title') }]"
    />

    <div class="mb-6 grid gap-4 sm:grid-cols-3">
      <KpiCard :title="t('invest.kpis.value')" :value="formatCurrency(stats.value, locale, 'BRL')" icon="wallet" accent="brand" />
      <KpiCard :title="t('invest.kpis.invested')" :value="formatCurrency(stats.cost, locale, 'BRL')" icon="coins" accent="info" />
      <KpiCard
        :title="t('invest.kpis.pnl')"
        :value="formatCurrency(stats.pnl, locale, 'BRL')"
        :icon="stats.pnl >= 0 ? 'trending-up' : 'trending-down'"
        :accent="stats.pnl >= 0 ? 'success' : 'error'"
        :trend="stats.pnl >= 0 ? 'up' : 'down'"
        :trend-value="formatPercent(stats.pnlPercent, locale)"
      />
    </div>

    <Tabs v-model="tab" :tabs="tabItems">
      <template #tab-0>
        <div class="space-y-6">
          <div class="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <h3 class="text-sm font-semibold text-heading">{{ t('invest.portfolio.allocation') }}</h3>
              <div class="mt-3">
                <PortfolioDonut :allocation="allocation" :total="stats.value" />
              </div>
            </div>

            <div class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead>
                    <tr class="border-b border-themed text-muted">
                      <th class="px-5 py-3 font-medium">{{ t('invest.holdings.asset') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('invest.holdings.qty') }}</th>
                      <th class="hidden px-5 py-3 font-medium sm:table-cell">{{ t('invest.holdings.price') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('invest.holdings.value') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('invest.holdings.pnl') }}</th>
                      <th class="px-5 py-3 text-right font-medium">{{ t('invest.market.action') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="h in holdings"
                      :key="h.id"
                      class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <td class="px-5 py-3">
                        <div class="flex items-center gap-3">
                          <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15">
                            <IconBase :name="h.assetClass === 'crypto' ? 'bitcoin' : h.assetClass === 'fund' ? 'pie-chart' : 'bar-chart'" :size="16" />
                          </span>
                          <div>
                            <p class="font-semibold text-heading">{{ h.symbol }}</p>
                            <p class="text-xs text-muted">{{ h.name }}</p>
                          </div>
                        </div>
                      </td>
                      <td class="px-5 py-3 tabular-nums text-body">{{ h.quantity }}</td>
                      <td class="hidden px-5 py-3 tabular-nums text-body sm:table-cell">{{ formatCurrency(h.price, locale, 'BRL') }}</td>
                      <td class="px-5 py-3 font-medium tabular-nums text-heading">{{ formatCurrency(holdingValue(h), locale, 'BRL') }}</td>
                      <td :class="`px-5 py-3 font-medium tabular-nums ${deltaColor(holdingPnlPercent(h))}`">{{ formatPercent(holdingPnlPercent(h), locale) }}</td>
                      <td class="px-5 py-3 text-right">
                        <button
                          type="button"
                          class="rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                          @click="openSell(h)"
                        >
                          {{ t('invest.sell') }}
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template #tab-1>
        <MarketTable :assets="market" buyable @buy="openBuy" />
      </template>
    </Tabs>

    <ModalBase v-model="modalOpen" :title="modalTitle">
      <div v-if="trade?.kind === 'buy'" class="space-y-3">
        <p class="text-sm text-muted">{{ t('invest.price') }}: {{ formatCurrency(trade.asset.price, locale, 'BRL') }}</p>
        <label class="block text-sm font-medium text-heading">{{ t('invest.buyAmount') }}</label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted">R$</span>
          <input
            v-model="input"
            type="number"
            :min="0"
            placeholder="0,00"
            class="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-lg font-semibold tabular-nums text-heading"
          />
        </div>
        <p v-if="Number(input) > 0" class="text-xs text-muted">
          ≈ {{ formatCrypto(Number(input) / trade.asset.price, trade.asset.symbol as Currency, locale) }}
        </p>
      </div>
      <div v-else-if="trade?.kind === 'sell'" class="space-y-3">
        <p class="text-sm text-muted">{{ t('invest.available') }}: {{ trade.holding.quantity }} {{ trade.holding.symbol }}</p>
        <label class="block text-sm font-medium text-heading">{{ t('invest.sellQty') }}</label>
        <input
          v-model="input"
          type="number"
          :min="0"
          step="any"
          placeholder="0"
          class="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent px-3 text-lg font-semibold tabular-nums text-heading"
        />
        <p v-if="Number(input) > 0" class="text-xs text-muted">
          ≈ {{ formatCurrency(Number(input) * trade.holding.price, locale, 'BRL') }}
        </p>
      </div>

      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm text-body" @click="close">{{ t('common.cancel') }}</button>
        <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600" @click="submitTrade">{{ t('common.confirm') }}</button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { usePageTitle } from '@/composables/usePageTitle'
import { useInvestStore } from '@/stores/invest'
import { useUiStore } from '@/stores/ui'
import { portfolioStats, portfolioAllocation, holdingValue, holdingPnlPercent } from '@/data/query'
import { formatCurrency, formatPercent, formatCrypto, deltaColor } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/fin/KpiCard.vue'
import PortfolioDonut from '@/components/fin/PortfolioDonut.vue'
import MarketTable from '@/components/fin/MarketTable.vue'
import Tabs from '@/components/ui/Tabs.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Currency, Holding, MarketAsset } from '@/data/types'

type Trade = { kind: 'buy'; asset: MarketAsset } | { kind: 'sell'; holding: Holding }

const { t, locale } = useI18n()
usePageTitle(computed(() => t('invest.title')))

const invest = useInvestStore()
const ui = useUiStore()
const { holdings, market } = storeToRefs(invest)

const stats = computed(() => portfolioStats(holdings.value))
const allocation = computed(() => portfolioAllocation(holdings.value))

const trade = ref<Trade | null>(null)
const input = ref('')
const tab = ref(0)

const tabItems = computed(() => [
  { label: t('invest.tabs.portfolio'), icon: 'pie-chart' },
  { label: t('invest.tabs.market'), icon: 'bitcoin' },
])

const modalOpen = computed({
  get: () => trade.value !== null,
  set: (val: boolean) => {
    if (!val) trade.value = null
  },
})

const modalTitle = computed(() => {
  if (trade.value?.kind === 'buy') return t('invest.buyTitle', { symbol: trade.value.asset.symbol })
  if (trade.value?.kind === 'sell') return t('invest.sellTitle', { symbol: trade.value.holding.symbol })
  return ''
})

function openBuy(asset: MarketAsset) {
  trade.value = { kind: 'buy', asset }
  input.value = ''
}

function openSell(holding: Holding) {
  trade.value = { kind: 'sell', holding }
  input.value = ''
}

function submitTrade() {
  const val = Number(input.value)
  if (val <= 0) {
    ui.notifyError(t('invest.invalidAmount'))
    return
  }
  if (trade.value?.kind === 'buy') {
    invest.buy(trade.value.asset.id, val)
    ui.notifySuccess(t('invest.bought', { symbol: trade.value.asset.symbol }))
  } else if (trade.value?.kind === 'sell') {
    const ok = invest.sell(trade.value.holding.id, val)
    if (!ok) {
      ui.notifyError(t('invest.invalidQty'))
      return
    }
    ui.notifySuccess(t('invest.sold', { symbol: trade.value.holding.symbol }))
  }
  trade.value = null
  input.value = ''
}
</script>
