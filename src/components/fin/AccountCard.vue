<template>
  <button
    type="button"
    class="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left shadow-theme-sm transition hover:shadow-theme-md"
    @click="emit('click')"
  >
    <span
      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
      :style="{ backgroundColor: account.color }"
    >
      <IconBase :name="TYPE_ICON[account.type]" :size="22" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="truncate font-semibold text-heading">{{ account.name }}</p>
      <p class="truncate text-xs text-muted">
        {{ t(`accounts.types.${account.type}`) }} · {{ maskTail(account.number) }}
      </p>
    </div>
    <div class="text-right">
      <p class="font-bold tabular-nums text-heading">
        {{ ui.balanceHidden ? '••••' : formatAmount(value, account.currency, locale) }}
      </p>
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '@/stores/ui'
import { formatAmount, maskTail } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import type { Account } from '@/data/types'

const props = defineProps<{
  account: Account
  balance?: number
}>()

const emit = defineEmits<{ click: [] }>()

const { t, locale } = useI18n()
const ui = useUiStore()

const TYPE_ICON: Record<Account['type'], string> = {
  checking: 'bank',
  savings: 'coins',
  crypto: 'bitcoin',
}

const value = computed(() => props.balance ?? props.account.balance)
</script>
