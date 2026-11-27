<template>
  <div class="surface-card overflow-hidden rounded-2xl border">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead>
          <tr v-for="hg in table.getHeaderGroups()" :key="hg.id" class="border-b border-themed">
            <th v-for="header in hg.headers" :key="header.id" class="px-5 py-3 font-medium text-muted">
              <button
                type="button"
                class="flex items-center gap-1 select-none"
                @click="header.column.getToggleSortingHandler()?.($event)"
              >
                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                <IconBase v-if="header.column.getIsSorted() === 'asc'" name="arrow-up" :size="14" />
                <IconBase v-else-if="header.column.getIsSorted() === 'desc'" name="arrow-down" :size="14" />
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="table.getRowModel().rows.length === 0">
            <td :colspan="columns.length" class="px-5 py-10 text-center text-muted">
              {{ t('common.noResults') }}
            </td>
          </tr>
          <tr
            v-for="row in table.getRowModel().rows"
            :key="row.id"
            class="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
            @click="emit('rowClick', row.original)"
          >
            <td v-for="cell in row.getVisibleCells()" :key="cell.id" class="px-5 py-3 text-body">
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, computed } from 'vue'
import {
  FlexRender,
  getCoreRowModel,
  getSortedRowModel,
  useVueTable,
  type ColumnDef,
} from '@tanstack/vue-table'
import { useI18n } from 'vue-i18n'
import { formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'
import CategoryIcon from './CategoryIcon.vue'
import AmountText from './AmountText.vue'
import StatusPill from './StatusPill.vue'
import type { Transaction } from '@/data/types'

const props = defineProps<{
  data: Transaction[]
}>()

const emit = defineEmits<{ rowClick: [tx: Transaction] }>()

const { t, locale } = useI18n()

const columns = computed<ColumnDef<Transaction, any>[]>(() => [
  {
    accessorKey: 'description',
    header: t('tx.columns.description'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(CategoryIcon, { category: row.original.category, size: 16 }),
        h('div', [
          h('p', { class: 'font-medium text-heading' }, row.original.description),
          h('p', { class: 'text-xs text-muted' }, row.original.counterparty),
        ]),
      ]),
  },
  {
    accessorKey: 'category',
    header: t('tx.columns.category'),
    cell: ({ getValue }) => h('span', { class: 'text-muted' }, t(`tx.categories.${getValue() as string}`)),
  },
  {
    accessorKey: 'method',
    header: t('tx.columns.method'),
    cell: ({ getValue }) =>
      h(
        'span',
        {
          class:
            'rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium uppercase text-gray-600 dark:bg-gray-800 dark:text-gray-300',
        },
        t(`tx.methods.${getValue() as string}`)
      ),
  },
  {
    accessorKey: 'date',
    header: t('tx.columns.date'),
    cell: ({ getValue }) => h('span', { class: 'text-muted' }, formatDate(getValue() as string, locale.value)),
  },
  {
    accessorKey: 'status',
    header: t('tx.columns.status'),
    cell: ({ getValue }) => h(StatusPill, { status: getValue() as Transaction['status'] }),
  },
  {
    accessorKey: 'amount',
    header: t('tx.columns.amount'),
    cell: ({ row }) => h(AmountText, { value: row.original.amount, currency: row.original.currency }),
  },
])

const table = useVueTable({
  get data() {
    return props.data
  },
  get columns() {
    return columns.value
  },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
})
</script>
