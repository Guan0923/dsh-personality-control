/**
 * Personality settings section: a textarea bound to the store draft and an
 * explicit save button routing the draft through the injected settings write.
 * Editing and saving disable while a save is in flight, while the namespace is
 * not exposed, or while the host document rejects writes. A settled save
 * announces a transient success toast; a failed save keeps the inline failure
 * notice.
 */
import { useRef, useState } from 'react'
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots'
import { Toast } from '@deepseek-ai/dsh-client-ui-primitives'
import type { createPersonalityStore } from './settings-store.ts'
import css from './PersonalitySection.module.css'

/** Injected business face: the settings write (copy rides the standard locale seat). */
export interface PersonalitySectionInjected {
  /** Persist the edited personality text through the settings scope. Resolves true when the write settled. */
  save: (text: string) => Promise<boolean>
}

/** Full component props: runtime share + store share + locale seat + injected face. */
export type PersonalitySectionComponentProps =
  PropsRuntime<'settings.section'> & PropsStore<ReturnType<typeof createPersonalityStore>>
  & PropsLocale<'settings.personality'> & PersonalitySectionInjected

/**
 * Render the personality settings section.
 * @param props - composed slot props.
 * @returns the section element tree.
 */
export function PersonalitySection({ t, save, useStore, actions }: PersonalitySectionComponentProps) {
  const state = useStore(snapshot => snapshot)
  const editable = state.status === 'ready' && state.writable && !state.saving
  // The seq keys the Toast so a repeated save restarts the toast cycle; the
  // store's `saving` flag disables the button while a save is in flight.
  const toastSeq = useRef(0)
  const [toast, setToast] = useState<{ seq: number; text: string } | null>(null)
  return (
    <div className={css.section}>
      <h2 className={css.title}>{t('section.title')}</h2>
      <p className={css.description}>{t('section.description')}</p>
      <textarea
        className={css.textarea}
        value={state.value}
        disabled={!editable}
        aria-label={t('section.title')}
        rows={8}
        onChange={(event) => { actions.draft(event.target.value) }}
      />
      {state.status === 'unavailable'
        ? <p className={css.notice}>{t('section.unavailable')}</p>
        : null}
      {state.error !== null
        ? <p className={css.error} role="alert">{t(state.error)}</p>
        : null}
      <div className={css.actions}>
        <button
          type="button"
          className={css.save}
          disabled={!editable}
          onClick={() => {
            void save(state.value).then((settled) => {
              if (!settled) return
              toastSeq.current += 1
              setToast({ seq: toastSeq.current, text: t('section.save.succeeded') })
            })
          }}
        >
          {state.saving ? t('section.saving') : t('section.save')}
        </button>
      </div>
      {toast !== null
        ? <Toast key={toast.seq} text={toast.text} onDone={() => { setToast(null) }} />
        : null}
    </div>
  )
}
