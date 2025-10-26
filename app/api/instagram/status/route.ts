import { NextRequest } from 'next/server';
import { getStatus } from '../../../../lib/instagram';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const creationId = searchParams.get('creation_id');
    if (!creationId) return new Response('Missing creation_id', { status: 400 });
    const data = await getStatus(creationId);
    return Response.json({ status: data?.status_code || 'UNKNOWN' });
  } catch (err: any) {
    return new Response(err?.message || 'Status error', { status: 500 });
  }
}
