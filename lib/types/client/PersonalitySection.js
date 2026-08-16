import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Personality settings section: a textarea bound to the store draft and an
 * explicit save button routing the draft through the injected settings write.
 * Editing and saving disable while a save is in flight, while the namespace is
 * not exposed, or while the host document rejects writes. A settled save
 * announces a transient success toast; a failed save keeps the inline failure
 * notice.
 */
import { useRef, useState } from 'react';
import { Toast } from '@deepseek-ai/dsh-client-ui-primitives';
import css from './PersonalitySection.module.css';
/**
 * Render the personality settings section.
 * @param props - composed slot props.
 * @returns the section element tree.
 */
export function PersonalitySection({ t, save, useStore, actions }) {
    const state = useStore(snapshot => snapshot);
    const editable = state.status === 'ready' && state.writable && !state.saving;
    // The seq keys the Toast so a repeated save restarts the toast cycle; the
    // store's `saving` flag disables the button while a save is in flight.
    const toastSeq = useRef(0);
    const [toast, setToast] = useState(null);
    return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.title, children: t('section.title') }), _jsx("p", { className: css.description, children: t('section.description') }), _jsx("textarea", { className: css.textarea, value: state.value, disabled: !editable, "aria-label": t('section.title'), rows: 8, onChange: (event) => { actions.draft(event.target.value); } }), state.status === 'unavailable'
                ? _jsx("p", { className: css.notice, children: t('section.unavailable') })
                : null, state.error !== null
                ? _jsx("p", { className: css.error, role: "alert", children: t(state.error) })
                : null, _jsx("div", { className: css.actions, children: _jsx("button", { type: "button", className: css.save, disabled: !editable, onClick: () => {
                        void save(state.value).then((settled) => {
                            if (!settled)
                                return;
                            toastSeq.current += 1;
                            setToast({ seq: toastSeq.current, text: t('section.save.succeeded') });
                        });
                    }, children: state.saving ? t('section.saving') : t('section.save') }) }), toast !== null
                ? _jsx(Toast, { text: toast.text, onDone: () => { setToast(null); } }, toast.seq)
                : null] }));
}
//# sourceMappingURL=PersonalitySection.js.map