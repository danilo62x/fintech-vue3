<template>
  <Badge :color="cfg.color" :icon="cfg.icon">
    {{ t(`tx.statuses.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { TxStatus } from '@/data/types'

const props = defineProps<{ status: TxStatus }>()

const { t } = useI18n()

const MAP: Record<TxStatus, { color: 'success' | 'warning' | 'error'; icon: string }> = {
  completed: { color: 'success', icon: 'check' },
  pending: { color: 'warning', icon: 'clock' },
  failed: { color: 'error', icon: 'x' },
}

const cfg = computed(() => MAP[props.status])
</script>
