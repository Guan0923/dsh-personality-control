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
import z from '@deepseek-ai/schemastery';
import { installSettingsSection, settingsNamespace, } from '@deepseek-ai/dsh-settings';
import { PERSONALITY_SETTINGS_NAMESPACE, PersonalitySettingsSchema, USER_PERSONA_ORDER, USER_PERSONA_SECTION, } from "./personality-settings.js";
export { PERSONALITY_SETTINGS_NAMESPACE, USER_PERSONA_ORDER, USER_PERSONA_SECTION, } from "./personality-settings.js";
/** Cordis plugin name used by loader diagnostics. */
export const name = 'ui-personality';
/** The prompt registry this row contributes to. */
export const inject = ['systemPrompt'];
/** Runtime schema for the ui-personality row. */
export const Config = z.object({
    text: z.string().default(''),
});
/**
 * Register the `personality` settings namespace and mirror its resolved text
 * into the global `user:persona` prompt section for the lifetime of `ctx`.
 * @param ctx - plugin context; registrations are disposed with it.
 * @param config - composition entry base of the personality text.
 */
export function apply(ctx, config = {}) {
    let currentText = () => ({ text: config.text ?? '' });
    let disposeSection;
    const updateSection = (text) => {
        void disposeSection?.();
        disposeSection = undefined;
        if (text.trim().length === 0)
            return;
        disposeSection = ctx.effect(() => ctx.systemPrompt.section({
            name: USER_PERSONA_SECTION,
            order: USER_PERSONA_ORDER,
            text,
        }), 'ui-personality: persona section');
    };
    // Entry-config baseline: works without a settings provider and is the
    // fallback when the settings service detaches.
    updateSection(config.text ?? '');
    installSettingsSection(ctx, settingsNamespace(PERSONALITY_SETTINGS_NAMESPACE), PersonalitySettingsSchema, { text: config.text ?? '' }, {
        setSource: (current) => {
            currentText = current;
        },
        onChange: () => {
            updateSection(currentText().text);
        },
    });
}
//# sourceMappingURL=index.js.map