<template>
  <!-- receipt view -->
  <div v-if="receipt" class="surface-card mx-auto max-w-lg rounded-2xl border p-8 text-center shadow-theme-sm">
    <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
      <IconBase name="check-circle" :size="32" />
    </span>
    <h3 class="mt-5 text-xl font-bold text-heading">{{ t('transfer.receipt.title') }}</h3>
    <p class="mt-1 text-sm text-muted">{{ t('transfer.receipt.subtitle') }}</p>

    <dl class="mt-6 space-y-3 rounded-xl border border-dashed border-themed p-5 text-left text-sm">
      <div class="flex items-center justify-between gap-4">
        <dt class="text-muted">{{ t('transfer.receipt.amount') }}</dt>
        <dd class="text-right text-base font-bold text-heading">{{ formatCurrency(Math.abs(receipt.amount), locale, 'BRL') }}</dd>
      </div>
      <div class="flex items-center justify-between gap-4">
        <dt class="text-muted">{{ t('transfer.receipt.to') }}</dt>
        <dd class="text-right font-medium text-body">{{ receipt.counterparty }}</dd>
      </div>
      <div class="flex items-center justify-between gap-4">
        <dt class="text-muted">{{ t('transfer.receipt.method') }}</dt>
        <dd class="text-right font-medium text-body">{{ t(`tx.methods.${receipt.method}`) }}</dd>
      </div>
      <div class="flex items-center justify-between gap-4">
        <dt class="text-muted">{{ t('transfer.receipt.date') }}</dt>
        <dd class="text-right font-medium text-body">{{ formatDateTime(receipt.date, locale) }}</dd>
      </div>
      <div class="flex items-center justify-between gap-4">
        <dt class="text-muted">{{ t('transfer.receipt.id') }}</dt>
        <dd class="text-right font-medium text-body">{{ receipt.id }}</dd>
      </div>
    </dl>

    <button
      type="button"
      class="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
      @click="bank.resetDraft()"
    >
      <IconBase name="plus" :size="16" /> {{ t('transfer.receipt.new') }}
    </button>
  </div>

  <!-- wizard -->
  <div v-else class="surface-card mx-auto max-w-2xl rounded-2xl border p-6 shadow-theme-sm md:p-8">
    <StepIndicator :steps="steps" :current="draft.step" />

    <div class="mt-8 min-h-[260px]">
      <!-- Step 0 — type -->
      <div v-if="draft.step === 0">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('transfer.steps.type') }}</h3>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            v-for="tp in TYPES"
            :key="tp.id"
            type="button"
            :class="`flex flex-col items-center gap-2 rounded-xl border p-4 transition ${
              draft.type === tp.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300'
            }`"
            @click="bank.setDraft({ type: tp.id, beneficiaryId: null, manualKey: '', asset: tp.id === 'crypto' ? 'BTC' : null })"
          >
            <span
              :class="`flex h-11 w-11 items-center justify-center rounded-full ${
                draft.type === tp.id ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
              }`"
            >
              <IconBase :name="tp.icon" :size="20" />
            </span>
            <span :class="`text-sm font-medium ${draft.type === tp.id ? 'text-brand-600 dark:text-brand-400' : 'text-body'}`">
              {{ t(`transfer.types.${tp.id}`) }}
            </span>
          </button>
        </div>
      </div>

      <!-- Step 1 — destination -->
      <div v-else-if="draft.step === 1">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('transfer.steps.destination') }}</h3>
        <div class="space-y-2">
          <button
            v-for="b in filteredBeneficiaries"
            :key="b.id"
            type="button"
            :class="`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
              draft.beneficiaryId === b.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300'
            }`"
            @click="bank.setDraft({ beneficiaryId: b.id, manualKey: '' })"
          >
            <span class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15">
              <IconBase :name="b.kind === 'crypto' ? 'bitcoin' : b.kind === 'pix' ? 'pix' : 'bank'" :size="18" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ b.name }}</p>
              <p class="truncate text-xs text-muted">{{ b.bank }} · {{ b.key }}</p>
            </div>
            <IconBase v-if="draft.beneficiaryId === b.id" name="check" :size="18" class="text-brand-500" />
          </button>
        </div>
        <div class="mt-4">
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('transfer.destination.manual') }}</label>
          <input
            :value="draft.manualKey"
            :placeholder="draft.type === 'crypto' ? t('transfer.destination.walletPlaceholder') : t('transfer.destination.keyPlaceholder')"
            class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
            @input="bank.setDraft({ manualKey: ($event.target as HTMLInputElement).value, beneficiaryId: null })"
          />
        </div>
      </div>

      <!-- Step 2 — amount + description -->
      <div v-else-if="draft.step === 2">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('transfer.steps.amount') }}</h3>
        <div class="space-y-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('transfer.amount.from') }}</label>
            <select
              :value="draft.fromAccountId"
              class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              @change="bank.setDraft({ fromAccountId: ($event.target as HTMLSelectElement).value })"
            >
              <option v-for="a in fiatAccounts" :key="a.id" :value="a.id">
                {{ a.name }} — {{ formatCurrency(a.balance, locale, a.currency === 'USD' ? 'USD' : 'BRL') }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('transfer.amount.value') }}</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted">R$</span>
              <input
                type="number"
                :min="0"
                step="0.01"
                :value="draft.amount || ''"
                placeholder="0,00"
                class="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-lg font-semibold tabular-nums text-heading"
                @input="bank.setDraft({ amount: Number(($event.target as HTMLInputElement).value) })"
              />
            </div>
            <p v-if="fromAccount && draft.amount > fromAccount.balance" class="mt-1 text-xs text-error-500">
              {{ t('transfer.amount.insufficient') }}
            </p>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('transfer.amount.description') }}</label>
            <input
              :value="draft.description"
              :placeholder="t('transfer.amount.descriptionPlaceholder')"
              class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              @input="bank.setDraft({ description: ($event.target as HTMLInputElement).value })"
            />
          </div>
        </div>
      </div>

      <!-- Step 3 — review + confirm -->
      <div v-else-if="draft.step === 3">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('transfer.steps.review') }}</h3>
        <dl class="space-y-3 rounded-xl border border-themed p-5 text-sm">
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('transfer.review.type') }}</dt>
            <dd class="text-right font-medium text-body">{{ t(`transfer.types.${draft.type}`) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('transfer.review.to') }}</dt>
            <dd class="text-right font-medium text-body">{{ beneficiary?.name || draft.manualKey || '—' }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('transfer.review.from') }}</dt>
            <dd class="text-right font-medium text-body">{{ fromAccount?.name || '—' }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('transfer.review.amount') }}</dt>
            <dd class="text-right text-base font-bold text-heading">{{ formatCurrency(draft.amount, locale, 'BRL') }}</dd>
          </div>
          <div v-if="draft.description" class="flex items-center justify-between gap-4">
            <dt class="text-muted">{{ t('transfer.review.description') }}</dt>
            <dd class="text-right font-medium text-body">{{ draft.description }}</dd>
          </div>
        </dl>
        <div class="mt-4">
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('transfer.review.password') }}</label>
          <input
            v-model="password"
            type="password"
            placeholder="••••••"
            class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          />
          <p class="mt-1 text-xs text-muted">{{ t('transfer.review.passwordHint') }}</p>
        </div>
      </div>
    </div>

    <!-- nav -->
    <div class="mt-6 flex items-center justify-between border-t border-themed pt-5">
      <button
        type="button"
        :disabled="draft.step === 0"
        class="flex h-11 items-center gap-1.5 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
        @click="back"
      >
        <IconBase name="chevron-left" :size="16" /> {{ t('common.back') }}
      </button>

      <button
        v-if="draft.step < 3"
        type="button"
        :disabled="!canNext"
        class="flex h-11 items-center gap-1.5 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
        @click="next"
      >
        {{ t('common.next') }} <IconBase name="chevron-right" :size="16" />
      </button>
      <button
        v-else
        type="button"
        class="flex h-11 items-center gap-1.5 rounded-lg bg-success-500 px-5 text-sm font-medium text-white transition hover:bg-success-600"
        @click="handleConfirm"
      >
        <IconBase name="check" :size="16" /> {{ t('transfer.review.confirm') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useBankStore } from '@/stores/bank'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatDateTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import StepIndicator from './StepIndicator.vue'
import type { TransferType } from '@/data/types'

const TYPES: { id: TransferType; icon: string }[] = [
  { id: 'pix', icon: 'pix' },
  { id: 'ted', icon: 'bank' },
  { id: 'boleto', icon: 'file-invoice' },
  { id: 'crypto', icon: 'bitcoin' },
]

const { t, locale } = useI18n()
const bank = useBankStore()
const ui = useUiStore()
const { draft, accounts, beneficiaries, transactions, lastReceiptId } = storeToRefs(bank)

const password = ref('')

const steps = computed(() => [
  t('transfer.steps.type'),
  t('transfer.steps.destination'),
  t('transfer.steps.amount'),
  t('transfer.steps.review'),
])

const fromAccount = computed(() => accounts.value.find((a) => a.id === draft.value.fromAccountId))
const beneficiary = computed(() => beneficiaries.value.find((b) => b.id === draft.value.beneficiaryId))
const receipt = computed(() => transactions.value.find((tx) => tx.id === lastReceiptId.value))

const fiatAccounts = computed(() => accounts.value.filter((a) => a.type !== 'crypto'))
const filteredBeneficiaries = computed(() =>
  beneficiaries.value.filter((b) => (draft.value.type === 'crypto' ? b.kind === 'crypto' : b.kind !== 'crypto'))
)

const canNext = computed(() => {
  if (draft.value.step === 0) return draft.value.type !== null
  if (draft.value.step === 1) return Boolean(draft.value.beneficiaryId || draft.value.manualKey.trim())
  if (draft.value.step === 2)
    return draft.value.amount > 0 && !!fromAccount.value && draft.value.amount <= fromAccount.value.balance
  return true
})

function next() {
  bank.setDraft({ step: Math.min(draft.value.step + 1, 3) })
}
function back() {
  bank.setDraft({ step: Math.max(draft.value.step - 1, 0) })
}

function handleConfirm() {
  if (!password.value) {
    ui.notifyError(t('transfer.review.passwordRequired'))
    return
  }
  const tx = bank.confirmTransfer()
  if (tx) {
    password.value = ''
    ui.notifySuccess(t('transfer.review.success'))
  } else {
    ui.notifyError(t('transfer.review.failed'))
  }
}
</script>
