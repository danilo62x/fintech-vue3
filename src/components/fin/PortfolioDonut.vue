<template>
  <ApexChart type="donut" :height="height" :series="series" :options="options" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ApexChart from '@/components/ui/ApexChart.vue'
import { formatCurrency } from '@/lib/format'
import type { AllocationSlice } from '@/data/query'

const props = withDefaults(
  defineProps<{
    allocation: AllocationSlice[]
    total: number
    height?: number
  }>(),
  { height: 280 }
)

const { t, locale } = useI18n()

const PALETTE = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff', '#6ce9a6', '#fdb022']

const series = computed(() => props.allocation.map((a) => a.value))

const options = computed(() => ({
  labels: props.allocation.map((a) => a.label),
  colors: PALETTE,
  legend: { position: 'bottom' as const },
  stroke: { width: 0 },
  dataLabels: { enabled: false },
  plotOptions: {
    pie: {
      donut: {
        size: '70%',
        labels: {
          show: true,
          total: {
            show: true,
            label: t('invest.portfolio.total'),
            formatter: () => formatCurrency(props.total, locale.value, 'BRL'),
          },
        },
      },
    },
  },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, locale.value, 'BRL') } },
}))
</script>
