import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots';
import type { createPersonalityStore } from './settings-store.ts';
/** Injected business face: the settings write (copy rides the standard locale seat). */
export interface PersonalitySectionInjected {
    /** Persist the edited personality text through the settings scope. Resolves true when the write settled. */
    save: (text: string) => Promise<boolean>;
}
/** Full component props: runtime share + store share + locale seat + injected face. */
export type PersonalitySectionComponentProps = PropsRuntime<'settings.section'> & PropsStore<ReturnType<typeof createPersonalityStore>> & PropsLocale<'settings.personality'> & PersonalitySectionInjected;
/**
 * Render the personality settings section.
 * @param props - composed slot props.
 * @returns the section element tree.
 */
export declare function PersonalitySection({ t, save, useStore, actions }: PersonalitySectionComponentProps): import("react").JSX.Element;
//# sourceMappingURL=PersonalitySection.d.ts.map