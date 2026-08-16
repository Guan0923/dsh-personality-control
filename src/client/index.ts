/**
 * Personality constraint plugin, browser half: registers the settings
 * section page (a textarea bound to the `personality` namespace) into the
 * settings shell and mirrors the scope snapshot into the editor store.
 * The host half owns the namespace and the prompt section it drives.
 * Export discipline: packages/client/AGENTS.md.
 */
import type { BoundActions } from '@deepseek-ai/dsh-client-ui-slots'
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
// Type-only: the ctx.settingsScope Context merge. Cross-plugin collaboration
// goes through the service, never a value import (client bundle purity gate).
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: pulls ctx.locale into this program.
import type {} from '@deepseek-ai/dsh-client-locale/client'
import { PersonalitySection, type PersonalitySectionInjected } from './PersonalitySection.tsx'
import { createPersonalityStore } from './settings-store.ts'
import { en, zh, type PersonalityKey } from './locales.ts'
import {
  PERSONALITY_SETTINGS_NAMESPACE, type PersonalitySettings,
} from '../personality-settings.ts'

export type { PersonalitySectionComponentProps, PersonalitySectionInjected } from './PersonalitySection.tsx'
export type { PersonalitySaveError, PersonalitySectionState } from './settings-store.ts'
export type { PersonalityKey } from './locales.ts'

/** Namespace owning this feature's settings-section copy. */
export const SETTINGS_NS = 'settings.personality'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The personality settings section's copy. */
    'settings.personality': PersonalityKey
  }
}

/**
 * Required services (cordis fiber inject). The target slot is declared by
 * ui-settings' apply, whose activation order relative to this one is NOT
 * constrained; registration depends on the slot through `slots.inject()`.
 */
export const inject = ['slots', 'locale', 'connection', 'remote', 'settingsScope']

/**
 * Register the `settings.personality` dictionaries and the personality
 * settings section once the `settings.section` declaration is on the ledger,
 * binding the editor store to the settings scope.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(SETTINGS_NS, { zh, en }), 'ui-personality: copy dictionaries')

  const scope = ctx.settingsScope.bind<PersonalitySettings>({ namespace: PERSONALITY_SETTINGS_NAMESPACE })
  const store = createPersonalityStore()
  let bound: BoundActions<typeof store> | undefined
  const sync = (): void => {
    const snapshot = scope.getSnapshot()
    bound?.sync({
      value: snapshot.value?.text ?? '',
      revision: snapshot.revision ?? -1,
      status: snapshot.status,
      writable: snapshot.writable,
    })
  }
  ctx.effect(() => scope.subscribe(sync), 'ui-personality: scope subscription')
  sync()
  const t = ctx.locale.bind(SETTINGS_NS)
  const injected = (actions: BoundActions<typeof store>): PersonalitySectionInjected => {
    bound = actions
    // Re-sync from the getter so no snapshot is lost between registration and
    // first render (the store's revision guard drops stale duplicates).
    sync()
    return {
      save: async (text): Promise<boolean> => {
        bound?.savePending()
        await scope.set('text', text)
        // The scope write settles only after its recovery read, so the
        // snapshot value is the durable outcome of the write attempt.
        const persisted = scope.getSnapshot().value?.text
        const settled = persisted === text
        bound?.saveDone(settled ? null : 'section.save.failed')
        return settled
      },
    }
  }
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'personality',
    order: 20,
    label: () => t('section.nav'),
    locale: SETTINGS_NS,
    store,
    inject: injected,
  }, PersonalitySection))
}
