/* walletEvents.ts
 * Optional helper to listen for CIP-30 provider events (if supported) and propagate callbacks.
 *
 * Not all providers expose account change or network change events. For compatibility, this module
 * checks for the typical event handler names and attaches listeners when available.
 *
 * Usage: walletEvents.listen(provider, { onAccountChange: (addresses) => {} })
 */

export type WalletEventHandlers = {
  onAccountChange?: (addresses: string[]) => void;
  onNetworkChange?: (networkId: number) => void;
};

export function listen(provider: any, handlers: WalletEventHandlers) {
  if (!provider) return () => {};

  const cleanupFns: Array<() => void> = [];

  if (handlers.onAccountChange && typeof provider.onAccountChange === 'function') {
    provider.onAccountChange((addresses: string[]) => {
      handlers.onAccountChange?.(addresses);
    });
    cleanupFns.push(() => {
      try { provider.onAccountChange(() => {}); } catch (e) {}
    });
  }

  if (handlers.onNetworkChange && typeof provider.onNetworkChange === 'function') {
    provider.onNetworkChange((net: number) => {
      handlers.onNetworkChange?.(net);
    });
    cleanupFns.push(() => {
      try { provider.onNetworkChange(() => {}); } catch (e) {}
    });
  }

  // return unsubscribe helper
  return () => cleanupFns.forEach((fn) => fn());
}
