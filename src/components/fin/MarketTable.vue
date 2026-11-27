<template>
  <div class="surface-card overflow-hidden rounded-2xl border">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead>
          <tr class="border-b border-themed text-muted">
            <th class="px-5 py-3 font-medium">{{ t('invest.market.asset') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('invest.market.price') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('invest.market.change') }}</th>
            <th class="hidden px-5 py-3 font-medium md:table-cell">{{ t('invest.market.cap') }}</th>
            <th class="hidden px-5 py-3 font-medium sm:table-cell">{{ t('invest.market.last24h') }}</th>
            <th v-if="buyable" class="px-5 py-3 font-medium text-right">{{ t('invest.market.action') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="a in assets"
            :key="a.id"
            class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
          >
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                  <IconBase name="coins" :size="16" />
                </span>
                <div>
                  <p class="font-semibold text-heading">{{ a.symbol }}</p>
                  <p class="text-xs text-muted">{{ a.name }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-3 font-medium tabular-nums text-heading">
              {{ formatCurrency(a.price, locale, 'BRL') }}
            </td>
            <td :class="`px-5 py-3 font-medium tabular-nums ${deltaColor(a.change24h)}`">
              {{ formatPercent(a.change24h, locale) }}
            </td>
            <td class="hidden px-5 py-3 tabular-nums text-muted md:table-cell">
              {{ formatCompact(a.marketCap, locale) }}
            </td>
            <td class="hidden px-5 py-3 sm:table-cell">
              <Sparkline :data="a.sparkline" :change="a.change24h" />
            </td>
            <td v-if="buyable" class="px-5 py-3 text-right">
              <button
                type="button"
                class="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600"
                @click="emit('buy', a)"
              >
                {{ t('invest.buy') }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { formatCurrency, formatPercent, formatCompact, deltaColor } from '@/lib/format'
import Sparkline from './Sparkline.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { MarketAsset } from '@/data/types'

withDefaults(
  defineProps<{
    assets: MarketAsset[]
    buyable?: boolean
  }>(),
  { buyable: false }
)

const emit = defineEmits<{ buy: [asset: MarketAsset] }>()

const { t, locale } = useI18n()
</script>
