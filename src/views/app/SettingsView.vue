<template>
  <div>
    <PageHeader
      :title="t('settings.title')"
      :subtitle="t('settings.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('settings.title') }]"
    />
    <div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <Tabs v-model="tab" :tabs="tabItems">
        <!-- Profile -->
        <template #tab-0>
          <form class="max-w-lg space-y-4" @submit.prevent="saveProfile">
            <div class="flex items-center gap-4">
              <span class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-xl font-bold text-white">
                {{ initials }}
              </span>
              <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm text-body">{{ t('settings.profile.changePhoto') }}</button>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
              <input v-model="name" :class="inputClass" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
              <input v-model="email" type="email" :class="inputClass" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.document') }}</label>
              <input :value="auth.user?.document || ''" disabled :class="`${inputClass} opacity-60`" />
            </div>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">{{ t('settings.profile.save') }}</button>
          </form>
        </template>

        <!-- Security -->
        <template #tab-1>
          <div class="max-w-lg space-y-6">
            <div class="surface-card flex items-center justify-between rounded-xl border p-4">
              <div class="flex items-center gap-3">
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15"><IconBase name="shield-check" :size="20" /></span>
                <div>
                  <p class="text-sm font-medium text-heading">{{ t('settings.security.twoFA') }}</p>
                  <p class="text-xs text-muted">{{ t('settings.security.twoFADesc') }}</p>
                </div>
              </div>
              <SwitchToggle v-model="twoFA" @update:model-value="ui.notifySuccess(t('settings.saved'))" />
            </div>
            <form class="space-y-4" @submit.prevent="ui.notifySuccess(t('settings.security.passwordUpdated'))">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.security.current') }}</label>
                <input type="password" :class="inputClass" />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.security.new') }}</label>
                <input type="password" :class="inputClass" />
              </div>
              <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">{{ t('settings.security.update') }}</button>
            </form>
          </div>
        </template>

        <!-- Notifications -->
        <template #tab-2>
          <div class="max-w-lg space-y-3">
            <div v-for="k in NOTIF_KEYS" :key="k" class="surface-card flex items-center justify-between rounded-xl border p-4">
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${k}`) }}</p>
                <p class="text-xs text-muted">{{ t(`settings.notifications.${k}Desc`) }}</p>
              </div>
              <SwitchToggle v-model="notif[k]" @update:model-value="ui.notifySuccess(t('settings.saved'))" />
            </div>
          </div>
        </template>

        <!-- Limits -->
        <template #tab-3>
          <div class="max-w-lg space-y-5">
            <div v-for="k in LIMIT_KEYS" :key="k">
              <div class="mb-1.5 flex items-center justify-between">
                <label class="text-sm font-medium text-heading">{{ t(`settings.limits.${k}`) }}</label>
                <span class="text-sm font-semibold tabular-nums text-brand-600">R$ {{ limits[k].toLocaleString('pt-BR') }}</span>
              </div>
              <input v-model.number="limits[k]" type="range" :min="0" :max="10000" :step="500" class="w-full" />
            </div>
            <button type="button" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600" @click="ui.notifySuccess(t('settings.saved'))">{{ t('common.save') }}</button>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'

const inputClass = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body'

const NOTIF_KEYS = ['email', 'push', 'transactions', 'marketing'] as const
const LIMIT_KEYS = ['pixDay', 'cardDay', 'withdrawDay'] as const

const { t } = useI18n()
usePageTitle(computed(() => t('settings.title')))

const auth = useAuthStore()
const ui = useUiStore()

const tab = ref(0)
const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const twoFA = ref(true)
const notif = ref<Record<(typeof NOTIF_KEYS)[number], boolean>>({ email: true, push: true, transactions: true, marketing: false })
const limits = ref<Record<(typeof LIMIT_KEYS)[number], number>>({ pixDay: 5000, cardDay: 3000, withdrawDay: 2000 })

const tabItems = computed(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.security'), icon: 'shield' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
  { label: t('settings.tabs.limits'), icon: 'sliders' },
])

const initials = computed(() =>
  name.value
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
)

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value })
  ui.notifySuccess(t('settings.profile.saved'))
}
</script>
