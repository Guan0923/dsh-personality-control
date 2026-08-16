import { PersonalitySection } from "./PersonalitySection.js";
import { createPersonalityStore } from "./settings-store.js";
import { en, zh } from "./locales.js";
import { PERSONALITY_SETTINGS_NAMESPACE, } from "../personality-settings.js";
/** Namespace owning this feature's settings-section copy. */
export const SETTINGS_NS = 'settings.personality';
/**
 * Required services (cordis fiber inject). The target slot is declared by
 * ui-settings' apply, whose activation order relative to this one is NOT
 * constrained; registration depends on the slot through `slots.inject()`.
 */
export const inject = ['slots', 'locale', 'connection', 'remote', 'settingsScope'];
/**
 * Register the `settings.personality` dictionaries and the personality
 * settings section once the `settings.section` declaration is on the ledger,
 * binding the editor store to the settings scope.
 * @param ctx - client root context.
 */
export function apply(ctx) {
    ctx.effect(() => ctx.locale.register(SETTINGS_NS, { zh, en }), 'ui-personality: copy dictionaries');
    const scope = ctx.settingsScope.bind({ namespace: PERSONALITY_SETTINGS_NAMESPACE });
    const store = createPersonalityStore();
    let bound;
    const sync = () => {
        const snapshot = scope.getSnapshot();
        bound?.sync({
            value: snapshot.value?.text ?? '',
            revision: snapshot.revision ?? -1,
            status: snapshot.status,
            writable: snapshot.writable,
        });
    };
    ctx.effect(() => scope.subscribe(sync), 'ui-personality: scope subscription');
    sync();
    const t = ctx.locale.bind(SETTINGS_NS);
    const injected = (actions) => {
        bound = actions;
        // Re-sync from the getter so no snapshot is lost between registration and
        // first render (the store's revision guard drops stale duplicates).
        sync();
        return {
            save: async (text) => {
                bound?.savePending();
                await scope.set('text', text);
                // The scope write settles only after its recovery read, so the
                // snapshot value is the durable outcome of the write attempt.
                const persisted = scope.getSnapshot().value?.text;
                const settled = persisted === text;
                bound?.saveDone(settled ? null : 'section.save.failed');
                return settled;
            },
        };
    };
    ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'personality',
        order: 20,
        label: () => t('section.nav'),
        locale: SETTINGS_NS,
        store,
        inject: injected,
    }, PersonalitySection));
}
//# sourceMappingURL=index.js.map