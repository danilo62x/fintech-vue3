<template>
  <div>
    <PageHeader
      :title="t('transfer.title')"
      :subtitle="t('transfer.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('transfer.title') }]"
    />
    <TransferWizard />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import TransferWizard from '@/components/fin/TransferWizard.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('transfer.title')))
</script>
