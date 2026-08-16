/**
 * Shared settings contract between the host and browser halves of
 * ui-personality: the `personality` settings namespace and the global
 * `user:persona` prompt section it drives.
 * @module @deepseek-ai/dsh-client-ui-personality/settings
 */

import z from '@deepseek-ai/schemastery'

/** Settings namespace owning the personality text. */
export const PERSONALITY_SETTINGS_NAMESPACE = 'personality'

/** The user-personality prompt section name, distinct from the registry-owned `deployment:persona`. */
export const USER_PERSONA_SECTION = 'user:persona'

/** Prompt order right after the deployment persona (0) and before tool guidance (100–199). */
export const USER_PERSONA_ORDER = 1

/** The namespace section: the personality constraint prose. */
export interface PersonalitySettings {
  /** Personality text injected verbatim into every request's system prompt. */
  text: string
}

/** Runtime schema for the personality settings section. */
export const PersonalitySettingsSchema = z.object({
  text: z.string().default(''),
})

