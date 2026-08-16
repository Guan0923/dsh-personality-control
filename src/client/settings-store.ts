/**
 * Personality editor slot store: the settings-scope mirror plus a local draft
 * and save lifecycle. The plugin's apply world is the only sync writer;
 * the component reads via props.useStore and drafts through actions.
 */
import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client'

/** Copy key naming the save-failure notice, or null when the save settled. */
export type PersonalitySaveError = 'section.save.failed' | null

/** Editor state mirrored from the settings scope snapshot. */
export interface PersonalitySectionState {
  /** Scope status: `loading` before the first accepted view, `unavailable` when the namespace is not exposed. */
  status: 'loading' | 'ready' | 'unavailable'
  /** Current editor text: server truth after sync, local draft while editing. */
  value: string
  /** Namespace revision the server truth was accepted at; -1 before the first view. */
  revision: number
  /** Whether the host document accepts writes from this client. */
  writable: boolean
  /** Whether a save is in flight. */
  saving: boolean
  /** Save-failure copy key, or null. */
  error: PersonalitySaveError
}

/** Declared action shape giving the exported factory a stable return type. */
type PersonalityActions = {
  sync: (draft: PersonalitySectionState, view: {
    value: string
    revision: number
    status: PersonalitySectionState['status']
    writable: boolean
  }) => void
  draft: (draft: PersonalitySectionState, text: string) => void
  savePending: (draft: PersonalitySectionState) => void
  saveDone: (draft: PersonalitySectionState, error: PersonalitySaveError) => void
}

/**
 * Declares the personality editor state and write surface.
 * @returns the store handle.
 */
export function createPersonalityStore(): EngineStoreHandle<PersonalitySectionState, PersonalityActions> {
  return defineStore({
    init: (): PersonalitySectionState => ({
      status: 'loading',
      value: '',
      revision: -1,
      writable: false,
      saving: false,
      error: null,
    }),
    actions: {
      sync: (d, view) => {
        // Server truth applies when the namespace revision moved or the status
        // changed. A status change without a revision (namespace became
        // unavailable, or recovered to a first accepted view) must land; a
        // local draft holds the same revision and status, so a duplicate
        // publication of the view it was drafted against is skipped.
        if (view.revision === d.revision && view.status === d.status) return
        d.status = view.status
        d.value = view.value
        d.revision = view.revision
        d.writable = view.writable
      },
      draft: (d, text) => {
        d.value = text
        d.error = null
      },
      savePending: (d) => {
        d.saving = true
        d.error = null
      },
      saveDone: (d, error) => {
        d.saving = false
        d.error = error
      },
    },
  })
}
