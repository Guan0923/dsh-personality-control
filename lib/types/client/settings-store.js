/**
 * Personality editor slot store: the settings-scope mirror plus a local draft
 * and save lifecycle. The plugin's apply world is the only sync writer;
 * the component reads via props.useStore and drafts through actions.
 */
import { defineStore } from '@deepseek-ai/dsh-client-runtime/client';
/**
 * Declares the personality editor state and write surface.
 * @returns the store handle.
 */
export function createPersonalityStore() {
    return defineStore({
        init: () => ({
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
                if (view.revision === d.revision && view.status === d.status)
                    return;
                d.status = view.status;
                d.value = view.value;
                d.revision = view.revision;
                d.writable = view.writable;
            },
            draft: (d, text) => {
                d.value = text;
                d.error = null;
            },
            savePending: (d) => {
                d.saving = true;
                d.error = null;
            },
            saveDone: (d, error) => {
                d.saving = false;
                d.error = error;
            },
        },
    });
}
//# sourceMappingURL=settings-store.js.map