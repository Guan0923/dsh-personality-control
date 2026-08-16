/**
 * Package-owned invariant companion for `dsh-personality-control`.
 * @module dsh-personality-control/invariant
 */
const PACKAGE_NAME = 'dsh-personality-control';
/** Cordis companion plugin name. */
export const name = 'client-ui-personality-invariant';
/** Service required before the companion can reserve package ownership. */
export const inject = ['invariants'];
/**
 * No runtime invariant: the persona section is settings/config-derived static
 * prompt text; its model-visible rendering is durably recorded in the loop's
 * `request/header` event, which the agent-loop reconstruction invariant
 * already reconciles against every live request.
 */
const install = () => { };
/**
 * Register this package's invariant companion.
 * @param ctx - Cordis context carrying the invariant service.
 * @returns the installed registration's disposer after setup succeeds.
 */
export const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
/* jscpd:ignore-end */
//# sourceMappingURL=invariant.js.map