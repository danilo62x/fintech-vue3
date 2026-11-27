<template>
  <div v-if="active">
    <PageHeader
      :title="t('cards.title')"
      :subtitle="t('cards.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('cards.title') }]"
    >
      <template #action>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="createOpen = true"
        >
          <IconBase name="plus" :size="16" /> {{ t('cards.createVirtual') }}
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-6 lg:grid-cols-[340px_1fr]">
      <!-- Card list -->
      <div class="space-y-3">
        <button
          v-for="card in cards"
          :key="card.id"
          type="button"
          :class="`block w-full rounded-2xl transition ${card.id === activeId ? 'ring-2 ring-brand-500' : 'opacity-90 hover:opacity-100'}`"
          @click="activeId = card.id"
        >
          <CreditCardVisual :card="card" compact />
        </button>
      </div>

      <!-- Active card detail -->
      <div class="space-y-6">
        <div class="grid gap-4 sm:grid-cols-3">
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <p class="text-sm text-muted">{{ t('cards.invoice') }}</p>
            <p class="mt-1 text-xl font-bold tabular-nums text-heading">{{ formatCurrency(active.invoice, locale, 'BRL') }}</p>
          </div>
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <p class="text-sm text-muted">{{ t('cards.limit') }}</p>
            <p class="mt-1 text-xl font-bold tabular-nums text-heading">{{ formatCurrency(active.limit, locale, 'BRL') }}</p>
          </div>
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <p class="text-sm text-muted">{{ t('cards.available') }}</p>
            <p class="mt-1 text-xl font-bold tabular-nums text-heading">{{ formatCurrency(active.limit - active.invoice, locale, 'BRL') }}</p>
          </div>
        </div>

        <div class="surface-card flex items-center justify-between rounded-2xl border p-5 shadow-theme-sm">
          <div>
            <p class="text-sm font-medium text-heading">{{ t('cards.status') }}</p>
            <p class="text-xs text-muted">{{ active.status === 'active' ? t('cards.statusActive') : t('cards.statusLocked') }}</p>
          </div>
          <button
            type="button"
            :class="`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition ${
              active.status === 'active'
                ? 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                : 'bg-success-500 text-white hover:bg-success-600'
            }`"
            @click="toggleLock"
          >
            <IconBase :name="active.status === 'active' ? 'lock' : 'check'" :size="16" />
            {{ active.status === 'active' ? t('cards.lock') : t('cards.unlock') }}
          </button>
        </div>

        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 class="text-sm font-semibold text-heading">{{ t('cards.transactions') }}</h3>
          <div class="mt-3 space-y-1">
            <p v-if="cardTx.length === 0" class="py-8 text-center text-sm text-muted">{{ t('common.noResults') }}</p>
            <TransactionRow v-for="tx in cardTx" v-else :key="tx.id" :tx="tx" />
          </div>
        </div>
      </div>
    </div>

    <ModalBase v-model="createOpen" :title="t('cards.createVirtual')" :subtitle="t('cards.createSubtitle')">
      <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('cards.linkedAccount') }}</label>
      <select v-model="accountId" class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body">
        <option v-for="a in fiatAccounts" :key="a.id" :value="a.id">{{ a.name }}</option>
      </select>

      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm text-body" @click="close">{{ t('common.cancel') }}</button>
        <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600" @click="handleCreate">{{ t('common.confirm') }}</button>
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
import { useUiStore } from '@/stores/ui'
import { sortByDateDesc } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import CreditCardVisual from '@/components/fin/CreditCardVisual.vue'
import TransactionRow from '@/components/fin/TransactionRow.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('cards.title')))

const bank = useBankStore()
const ui = useUiStore()
const { cards, accounts, transactions } = storeToRefs(bank)

const activeId = ref(cards.value[0]?.id ?? '')
const createOpen = ref(false)
const accountId = ref(accounts.value[0]?.id ?? '')

const active = computed(() => cards.value.find((c) => c.id === activeId.value) ?? cards.value[0])
const fiatAccounts = computed(() => accounts.value.filter((a) => a.type !== 'crypto'))

const cardTx = computed(() =>
  active.value
    ? sortByDateDesc(transactions.value.filter((tx) => tx.method === 'card' && tx.accountId === active.value!.accountId)).slice(0, 8)
    : []
)

function toggleLock() {
  if (!active.value) return
  const wasActive = active.value.status === 'active'
  bank.toggleCardLock(active.value.id)
  ui.notifySuccess(wasActive ? t('cards.lockedToast') : t('cards.unlockedToast'))
}

function handleCreate() {
  bank.createVirtualCard(accountId.value)
  createOpen.value = false
  ui.notifySuccess(t('cards.created'))
}
</script>
