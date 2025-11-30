declare module 'lucid-cardano' {
  export type Network = 'Mainnet' | 'Preprod' | 'Preview';
  export class Lucid {
    static new(provider: any, network: string): Promise<Lucid>;
    submitTx(tx: string): Promise<string>;
  }
  export class Blockfrost {
    constructor(_: { projectId: string; baseUrl: string });
  }
}
