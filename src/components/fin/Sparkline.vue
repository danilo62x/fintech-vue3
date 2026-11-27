<template>
  <VueApexCharts type="area" :series="series" :options="options" :width="width" :height="height" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import type { ApexOptions } from 'apexcharts'

const props = withDefaults(
  defineProps<{
    data: number[]
    change: number
    width?: number
    height?: number
  }>(),
  { width: 96, height: 36 }
)

const color = computed(() => (props.change >= 0 ? '#12b76a' : '#f04438'))

const series = computed(() => [{ data: props.data }])

const options = computed<ApexOptions>(() => ({
  chart: {
    type: 'area',
    sparkline: { enabled: true },
    animations: { enabled: false },
  },
  stroke: { curve: 'smooth', width: 2 },
  fill: {
    type: 'gradient',
    gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0, stops: [0, 100] },
  },
  colors: [color.value],
  tooltip: { enabled: false },
}))
</script>
