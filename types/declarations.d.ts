// Ambient module declarations to make the editor/TypeScript checker happy

declare module 'lucid-cardano' {
  // Provide a minimal type surface to avoid build-time errors in this scaffold.
  export type Network = 'Mainnet' | 'Preprod' | 'Preview';
  export class Lucid {
    static new(_: any, __: any): Promise<Lucid>;
    submitTx(_: string): Promise<string>;
  }
  export class Blockfrost {
    constructor(_: { projectId: string; baseUrl: string });
  }
  export {};
}

declare module '@blockfrost/blockfrost-js' {
  /* Minimal types used by the scaffold */
  export default class BlockfrostClient {
    constructor(opts: { projectId?: string; baseUrl?: string });
    health: {
      z(): Promise<any>;
    };
    accounts: {
      addresses: (address: string) => { summary: () => Promise<any> };
    };
  }
}

// Provide a tiny JSX runtime shim so files compile while `@types/react` isn't installed
declare module 'react/jsx-runtime' {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

// Allow importing 'react' as a module (editor type checks) without pulling in @types/react
declare module 'react' {
  export const useState: any;
  export const useEffect: any;
  export type ReactNode = any;
  export default any;
}

// Bech32 exists in the runtime — just ensure TypeScript doesn't complain
declare module 'bech32' {
  export function decode(address: string): any;
}
