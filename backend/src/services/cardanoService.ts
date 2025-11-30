import * as bf from './blockfrostService';

export async function health(): Promise<boolean> {
  try {
    const res = await bf.getHealth();
    return !!res && typeof res === 'object';
  } catch (err) {
    console.error('Blockfrost health error', err);
    return false;
  }
}

export async function getAccountInfo(address: string) {
  try {
    // blockfrost service uses fetch* naming - call fetchAddressInfo
    return await bf.fetchAddressInfo(address);
  } catch (err: any) {
    console.error('Blockfrost account lookup error', err?.message ?? err);
    throw err;
  }
}

export async function submitSignedTx(signedHex: string): Promise<string> {
  try {
    return await bf.submitTxRaw(signedHex);
  } catch (err: any) {
    console.error('Blockfrost tx submit error', err?.message ?? err);
    throw err;
  }
}
