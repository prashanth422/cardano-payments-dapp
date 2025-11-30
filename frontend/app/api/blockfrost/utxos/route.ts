import { NextResponse } from 'next/server';

/**
 * GET /api/blockfrost/utxos?address=...
 * Proxy request to backend Blockfrost proxy service.
 * Note: This route runs server-side and does not expose Blockfrost key to browser.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const address = url.searchParams.get('address');
    if (!address) return NextResponse.json({ error: 'address required' }, { status: 400 });

    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
    // Proxy to backend endpoint (server-side) which keeps BLOCKFROST_KEY secret
    const res = await fetch(`${BACKEND_URL}/api/blockfrost/address/${encodeURIComponent(address)}/utxos`);
    const data = await res.text();
    return new NextResponse(data, { status: res.status, headers: { 'content-type': res.headers.get('content-type') || 'application/json' } });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
