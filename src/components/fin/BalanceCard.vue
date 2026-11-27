<template>
  <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 p-6 text-white shadow-theme-lg">
    <div class="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
    <div class="absolute -bottom-12 -left-6 h-36 w-36 rounded-full bg-white/5" />

    <div class="relative flex items-start justify-between">
      <div class="flex items-center gap-2 text-sm text-white/80">
        <IconBase name="wallet" :size="16" />
        {{ t('dashboard.totalBalance') }}
      </div>
      <button
        type="button"
        :aria-label="t('appNav.toggleBalance')"
        class="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
        @click="ui.toggleBalanceHidden()"
      >
        <IconBase :name="ui.balanceHidden ? 'eye-off' : 'eye'" :size="18" />
      </button>
    </div>

    <div class="relative mt-4">
      <p class="text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">
        {{ ui.balanceHidden ? '••••••••' : formatCurrency(value, locale, 'BRL') }}
      </p>
      <p
        v-if="changePercent != null"
        class="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium"
      >
        <IconBase :name="changePercent >= 0 ? 'arrow-up-right' : 'arrow-down-left'" :size="12" :stroke-width="2.4" />
        {{ Math.abs(changePercent).toFixed(1) }}% {{ t('dashboard.thisMonth') }}
      </p>
    </div>

    <div class="relative mt-6 flex flex-wrap gap-2">
      <RouterLink
        to="/app/transferir"
        class="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-white/90"
      >
        <IconBase name="send" :size="16" /> {{ t('dashboard.actions.transfer') }}
      </RouterLink>
      <RouterLink
        to="/app/contas"
        class="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
      >
        <IconBase name="plus" :size="16" /> {{ t('dashboard.actions.deposit') }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{
  value: number
  changePercent?: number
}>()

const { t, locale } = useI18n()
const ui = useUiStore()
</script>
