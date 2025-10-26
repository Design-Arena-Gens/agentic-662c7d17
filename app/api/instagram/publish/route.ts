import { NextRequest } from 'next/server';
import { publishMedia } from '../../../../lib/instagram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const creationId = body?.creation_id as string;
    if (!creationId) return new Response('Missing creation_id', { status: 400 });
    const data = await publishMedia(creationId);
    return Response.json(data);
  } catch (err: any) {
    return new Response(err?.message || 'Publish error', { status: 500 });
  }
}
