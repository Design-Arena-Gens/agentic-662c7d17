import { NextRequest } from 'next/server';
import { createMedia } from '../../../../lib/instagram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const url = body?.url as string;
    const caption = body?.caption as string | undefined;
    const kind = (body?.kind as 'video' | 'image') || 'video';
    if (!url) return new Response('Missing url', { status: 400 });
    const data = await createMedia({ url, caption, kind });
    return Response.json(data);
  } catch (err: any) {
    return new Response(err?.message || 'Create error', { status: 500 });
  }
}
