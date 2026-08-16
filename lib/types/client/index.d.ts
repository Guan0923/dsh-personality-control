import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
import { type PersonalityKey } from './locales.ts';
export type { PersonalitySectionComponentProps, PersonalitySectionInjected } from './PersonalitySection.tsx';
export type { PersonalitySaveError, PersonalitySectionState } from './settings-store.ts';
export type { PersonalityKey } from './locales.ts';
/** Namespace owning this feature's settings-section copy. */
export declare const SETTINGS_NS = "settings.personality";
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** The personality settings section's copy. */
        'settings.personality': PersonalityKey;
    }
}
/**
 * Required services (cordis fiber inject). The target slot is declared by
 * ui-settings' apply, whose activation order relative to this one is NOT
 * constrained; registration depends on the slot through `slots.inject()`.
 */
export declare const inject: string[];
/**
 * Register the `settings.personality` dictionaries and the personality
 * settings section once the `settings.section` declaration is on the ledger,
 * binding the editor store to the settings scope.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
//# sourceMappingURL=index.d.ts.map