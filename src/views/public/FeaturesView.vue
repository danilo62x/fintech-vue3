<template>
  <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-title-md font-bold text-heading">{{ t('features.title') }}</h1>
      <p class="mt-4 text-muted">{{ t('features.subtitle') }}</p>
    </div>

    <div class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="f in FEATURES" :key="f.key" class="surface-card rounded-2xl border p-6 shadow-theme-sm transition hover:shadow-theme-md">
        <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="f.icon" :size="24" />
        </span>
        <h3 class="mt-5 text-lg font-semibold text-heading">{{ t(`landing.features.items.${f.key}.title`) }}</h3>
        <p class="mt-2 text-sm text-muted">{{ t(`landing.features.items.${f.key}.desc`) }}</p>
      </div>
    </div>

    <div class="mt-14 flex justify-center">
      <RouterLink to="/registro" class="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-7 text-sm font-semibold text-white transition hover:bg-brand-600">
        <IconBase name="wallet" :size="18" /> {{ t('landing.hero.ctaPrimary') }}
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const FEATURES = [
  { icon: 'bank', key: 'account' },
  { icon: 'credit-card', key: 'card' },
  { icon: 'pix', key: 'pix' },
  { icon: 'bitcoin', key: 'crypto' },
  { icon: 'trending-up', key: 'invest' },
  { icon: 'shield-check', key: 'security' },
  { icon: 'smartphone', key: 'mobile' },
  { icon: 'globe', key: 'global' },
  { icon: 'qr', key: 'pay' },
]

const { t } = useI18n()
usePageTitle(computed(() => t('nav.features')))
</script>
