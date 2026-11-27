<template>
  <div>
    <PageHeader
      :title="t('accounts.title')"
      :subtitle="t('accounts.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('accounts.title') }]"
    />

    <div class="grid gap-4 sm:grid-cols-2">
      <div v-for="acc in accounts" :key="acc.id" class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <AccountCard :account="acc" :balance="acc.type === 'crypto' ? cryptoVal : acc.balance" />
        <div class="mt-3 flex gap-2">
          <button
            type="button"
            class="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="openModal(acc, 'deposit')"
          >
            <IconBase name="plus" :size="15" /> {{ t('accounts.deposit') }}
          </button>
          <button
            type="button"
            :disabled="acc.type === 'crypto'"
            class="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
            @click="openModal(acc, 'withdraw')"
          >
            <IconBase name="minus" :size="15" /> {{ t('accounts.withdraw') }}
          </button>
        </div>
      </div>
    </div>

    <ModalBase
      v-model="modalOpen"
      :title="op === 'deposit' ? t('accounts.depositTitle') : t('accounts.withdrawTitle')"
      :subtitle="selected?.name"
    >
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('accounts.amount') }}</label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted">R$</span>
            <input
              v-model="amount"
              type="number"
              :min="0"
              step="0.01"
              placeholder="0,00"
              class="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-lg font-semibold tabular-nums text-heading"
            />
          </div>
          <p v-if="selected" class="mt-1.5 text-xs text-muted">
            {{ t('accounts.currentBalance') }}:
            {{ formatCurrency(selected.balance, locale, selected.currency === 'USD' ? 'USD' : 'BRL') }}
          </p>
        </div>

        <div v-if="accountTx.length > 0">
          <p class="mb-2 text-xs font-medium uppercase text-muted">{{ t('accounts.statement') }}</p>
          <div class="max-h-52 space-y-1 overflow-y-auto">
            <TransactionRow v-for="tx in accountTx" :key="tx.id" :tx="tx" />
          </div>
        </div>
      </div>

      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm text-body" @click="close">
          {{ t('common.cancel') }}
        </button>
        <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600" @click="submit">
          {{ t('common.confirm') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { usePageTitle } from '@/composables/usePageTitle'
import { useBankStore } from '@/stores/bank'
import { useInvestStore } from '@/stores/invest'
import { useUiStore } from '@/stores/ui'
import { portfolioValue, sortByDateDesc } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import AccountCard from '@/components/fin/AccountCard.vue'
import TransactionRow from '@/components/fin/TransactionRow.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Account } from '@/data/types'

type Op = 'deposit' | 'withdraw'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('accounts.title')))

const bank = useBankStore()
const invest = useInvestStore()
const ui = useUiStore()
const { accounts, transactions } = storeToRefs(bank)
const { holdings } = storeToRefs(invest)

const cryptoVal = computed(() => portfolioValue(holdings.value))
const selected = ref<Account | null>(null)
const op = ref<Op>('deposit')
const amount = ref('')

const modalOpen = computed({
  get: () => selected.value !== null,
  set: (val: boolean) => {
    if (!val) selected.value = null
  },
})

const accountTx = computed(() =>
  selected.value
    ? sortByDateDesc(transactions.value.filter((tx) => tx.accountId === selected.value!.id)).slice(0, 8)
    : []
)

function openModal(acc: Account, operation: Op) {
  selected.value = acc
  op.value = operation
  amount.value = ''
}

function submit() {
  if (!selected.value) return
  const value = Number(amount.value)
  if (value <= 0) {
    ui.notifyError(t('accounts.invalidAmount'))
    return
  }
  if (op.value === 'deposit') {
    bank.deposit(selected.value.id, value, t('accounts.depositDesc'))
    ui.notifySuccess(t('accounts.deposited'))
  } else {
    const ok = bank.withdraw(selected.value.id, value, t('accounts.withdrawDesc'))
    if (!ok) {
      ui.notifyError(t('accounts.insufficient'))
      return
    }
    ui.notifySuccess(t('accounts.withdrawn'))
  }
  selected.value = null
}
</script>
