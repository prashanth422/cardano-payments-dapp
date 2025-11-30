import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: { address: string } }) {
  try {
    const { address } = params;
    const url = new URL(request.url);
    const limit = url.searchParams.get('limit') || '20';
    if (!address) return NextResponse.json({ error: 'address required' }, { status: 400 });
    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
    const res = await fetch(`${BACKEND_URL}/api/blockfrost/address/${encodeURIComponent(address)}/txs?limit=${encodeURIComponent(limit)}`);
    const data = await res.text();
    return new NextResponse(data, { status: res.status, headers: { 'content-type': res.headers.get('content-type') || 'application/json' } });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
