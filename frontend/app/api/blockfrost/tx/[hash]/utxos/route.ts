import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: { hash: string } }) {
  try {
    const { hash } = params;
    if (!hash) return NextResponse.json({ error: 'hash required' }, { status: 400 });
    const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
    const res = await fetch(`${BACKEND_URL}/api/blockfrost/tx/${encodeURIComponent(hash)}/utxos`);
    const data = await res.text();
    return new NextResponse(data, { status: res.status, headers: { 'content-type': res.headers.get('content-type') || 'application/json' } });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
