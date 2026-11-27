import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ACCOUNTS, BENEFICIARIES, CARDS, TRANSACTIONS } from '@/data/mock'
import type {
  Account,
  Beneficiary,
  Card,
  Transaction,
  TransferDraft,
  TransferType,
  TxCategory,
  TxMethod,
} from '@/data/types'

const emptyDraft = (fromAccountId: string): TransferDraft => ({
  step: 0,
  type: null,
  beneficiaryId: null,
  manualKey: '',
  fromAccountId,
  amount: 0,
  description: '',
  asset: null,
})

const METHOD_BY_TYPE: Record<TransferType, TxMethod> = {
  pix: 'pix',
  ted: 'ted',
  boleto: 'boleto',
  crypto: 'crypto',
}

let seq = 0
const nextId = (p: string) => `${p}-${Date.now()}-${++seq}`

export const useBankStore = defineStore(
  'fin-bank',
  () => {
    const accounts = ref<Account[]>([...ACCOUNTS])
    const cards = ref<Card[]>([...CARDS])
    const transactions = ref<Transaction[]>([...TRANSACTIONS])
    const beneficiaries = ref<Beneficiary[]>([...BENEFICIARIES])
    /** persisted in-progress transfer */
    const draft = ref<TransferDraft>(emptyDraft('acc-checking'))
    /** id of the last completed transfer (for the receipt) */
    const lastReceiptId = ref<string | null>(null)

    // ---- transactions ----
    function addTransaction(t: Omit<Transaction, 'id'>): Transaction {
      const transaction: Transaction = { ...t, id: nextId('tx') }
      transactions.value = [transaction, ...transactions.value]
      return transaction
    }

    // ---- accounts ----
    function deposit(accountId: string, amount: number, description = 'Depósito') {
      if (amount <= 0) return
      accounts.value = accounts.value.map((a) => (a.id === accountId ? { ...a, balance: a.balance + amount } : a))
      addTransaction({
        description,
        category: 'income',
        amount,
        currency: accounts.value.find((a) => a.id === accountId)?.currency ?? 'BRL',
        date: new Date().toISOString(),
        status: 'completed',
        method: 'ted',
        accountId,
        counterparty: 'Depósito',
      })
    }

    function withdraw(accountId: string, amount: number, description = 'Saque'): boolean {
      const acc = accounts.value.find((a) => a.id === accountId)
      if (!acc || amount <= 0 || amount > acc.balance) return false
      accounts.value = accounts.value.map((a) => (a.id === accountId ? { ...a, balance: a.balance - amount } : a))
      addTransaction({
        description,
        category: 'transfer',
        amount: -amount,
        currency: acc.currency,
        date: new Date().toISOString(),
        status: 'completed',
        method: 'ted',
        accountId,
        counterparty: 'Saque',
      })
      return true
    }

    // ---- cards ----
    function toggleCardLock(cardId: string) {
      cards.value = cards.value.map((c) =>
        c.id === cardId ? { ...c, status: c.status === 'active' ? 'locked' : 'active' } : c
      )
    }

    function createVirtualCard(accountId: string): Card {
      const last4 = String(Math.floor(1000 + Math.random() * 9000))
      const card: Card = {
        id: nextId('card'),
        kind: 'virtual',
        brand: 'mastercard',
        holder: 'CLIENTE BANCO',
        last4,
        expiry: '12/30',
        limit: 3000,
        invoice: 0,
        status: 'active',
        gradient: 'from-indigo-600 via-purple-600 to-fuchsia-600',
        accountId,
      }
      cards.value = [...cards.value, card]
      return card
    }

    // ---- beneficiaries ----
    function addBeneficiary(b: Omit<Beneficiary, 'id'>): Beneficiary {
      const beneficiary: Beneficiary = { ...b, id: nextId('ben') }
      beneficiaries.value = [beneficiary, ...beneficiaries.value]
      return beneficiary
    }

    // ---- transfer wizard ----
    function setDraft(patch: Partial<TransferDraft>) {
      draft.value = { ...draft.value, ...patch }
    }

    function resetDraft() {
      draft.value = emptyDraft(draft.value.fromAccountId)
      lastReceiptId.value = null
    }

    function confirmTransfer(): Transaction | null {
      const d = draft.value
      if (!d.type || d.amount <= 0) return null
      const acc = accounts.value.find((a) => a.id === d.fromAccountId)
      if (!acc) return null

      const beneficiary = beneficiaries.value.find((b) => b.id === d.beneficiaryId)
      const counterparty = beneficiary?.name || d.manualKey || 'Destinatário'
      const category: TxCategory = d.type === 'crypto' ? 'crypto' : 'transfer'

      // debit the source account
      accounts.value = accounts.value.map((a) =>
        a.id === d.fromAccountId ? { ...a, balance: a.balance - d.amount } : a
      )

      const transaction = addTransaction({
        description: d.description || `${d.type.toUpperCase()} para ${counterparty}`,
        category,
        amount: -d.amount,
        currency: acc.currency,
        date: new Date().toISOString(),
        status: 'completed',
        method: METHOD_BY_TYPE[d.type],
        accountId: d.fromAccountId,
        counterparty,
      })

      lastReceiptId.value = transaction.id
      return transaction
    }

    function reset() {
      accounts.value = [...ACCOUNTS]
      cards.value = [...CARDS]
      transactions.value = [...TRANSACTIONS]
      beneficiaries.value = [...BENEFICIARIES]
      draft.value = emptyDraft('acc-checking')
      lastReceiptId.value = null
    }

    return {
      accounts,
      cards,
      transactions,
      beneficiaries,
      draft,
      lastReceiptId,
      deposit,
      withdraw,
      toggleCardLock,
      createVirtualCard,
      addBeneficiary,
      addTransaction,
      setDraft,
      resetDraft,
      confirmTransfer,
      reset,
    }
  },
  {
    persist: {
      key: 'fin-bank',
      pick: ['accounts', 'cards', 'transactions', 'beneficiaries', 'draft', 'lastReceiptId'],
    },
  }
)
