<template>
  <button
    type="button"
    class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
    @click="emit('click')"
  >
    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">
      <IconBase name="coins" :size="16" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="text-sm font-semibold text-heading">{{ asset.symbol }}</p>
      <p class="truncate text-xs text-muted">{{ asset.name }}</p>
    </div>
    <Sparkline :data="asset.sparkline" :change="asset.change24h" />
    <div class="w-24 text-right">
      <p class="text-sm font-semibold tabular-nums text-heading">{{ formatCurrency(asset.price, locale, 'BRL') }}</p>
      <p :class="`text-xs font-medium tabular-nums ${deltaColor(asset.change24h)}`">
        {{ formatPercent(asset.change24h, locale) }}
      </p>
    </div>
    <IconBase v-if="clickable" name="chevron-right" :size="16" class="text-gray-400" :aria-label="t('common.viewAll')" />
  </button>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { formatCurrency, formatPercent, deltaColor } from '@/lib/format'
import Sparkline from './Sparkline.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { MarketAsset } from '@/data/types'

withDefaults(
  defineProps<{
    asset: MarketAsset
    clickable?: boolean
  }>(),
  { clickable: true }
)

const emit = defineEmits<{ click: [] }>()

const { t, locale } = useI18n()
</script>
