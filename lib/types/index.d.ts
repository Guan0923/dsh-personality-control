/**
 * Personality constraint plugin, host half: owns the `personality` settings
 * namespace and registers the global `user:persona` prompt section (order 1,
 * after the deployment persona) so the user-configured personality constrains
 * every request in every agent scope. Without a settings provider the
 * composition entry config alone drives the section; with one, the user
 * document overrides the entry and live changes re-register the section.
 *
 * The section name is deliberately NOT `deployment:persona`: the prompt
 * registry registers that section unconditionally from its own config, so a
 * global registration under that name would collide. `user:persona` composes
 * with the deployment persona (rendered after it) and with per-agent preset
 * personas (which shadow only `deployment:persona`), so this row's constraint
 * applies globally, including to preset and subagent scopes.
 * @module @deepseek-ai/dsh-client-ui-personality
 */
import type { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
export { PERSONALITY_SETTINGS_NAMESPACE, USER_PERSONA_ORDER, USER_PERSONA_SECTION, type PersonalitySettings, } from './personality-settings.ts';
/** Cordis plugin name used by loader diagnostics. */
export declare const name = "ui-personality";
/** The prompt registry this row contributes to. */
export declare const inject: string[];
/** Plugin config: the composition entry base of the personality settings namespace. */
export interface Config {
    /**
     * Personality prose injected into every request's system prompt as the
     * `user:persona` section. Composition base below the user settings layer;
     * blank text registers no section. A template: complete `{{…}}` groups
     * interpolate strictly against registered prompt variables at render.
     */
    text?: string;
}
/** Runtime schema for the ui-personality row. */
export declare const Config: z<Config>;
/**
 * Register the `personality` settings namespace and mirror its resolved text
 * into the global `user:persona` prompt section for the lifetime of `ctx`.
 * @param ctx - plugin context; registrations are disposed with it.
 * @param config - composition entry base of the personality text.
 */
export declare function apply(ctx: Context, config?: Config): void;
//# sourceMappingURL=index.d.ts.map