import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: { txHash: string } }) {
  try {
    const { txHash } = params;
    if (!txHash) return NextResponse.json({ error: 'txHash required' }, { status: 400 });
    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
    const res = await fetch(`${BACKEND_URL}/api/blockfrost/metadata/${encodeURIComponent(txHash)}`);
    const data = await res.text();
    return new NextResponse(data, { status: res.status, headers: { 'content-type': res.headers.get('content-type') || 'application/json' } });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
