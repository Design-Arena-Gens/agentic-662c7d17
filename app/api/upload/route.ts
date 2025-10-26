import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

function toDirectTmpfilesUrl(viewUrl: string): string | null {
  try {
    const u = new URL(viewUrl);
    if (u.hostname === 'tmpfiles.org' && u.pathname.startsWith('/f/')) {
      return `https://tmpfiles.org/dl/${u.pathname.split('/').pop()}`;
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return new Response('Missing file', { status: 400 });
    }

    // Attempt 1: tmpfiles.org
    try {
      const upstream = new FormData();
      upstream.append('file', file, (file as File).name || 'upload');
      const up = await fetch('https://tmpfiles.org/api/v1/upload', { method: 'POST', body: upstream });
      const data = await up.json().catch(() => ({} as any));
      const viewUrl = data?.data?.url as string | undefined;
      const direct = viewUrl ? toDirectTmpfilesUrl(viewUrl) : null;
      if (direct) {
        return Response.json({ url: direct });
      }
    } catch {}

    // Fallback: transfer.sh via PUT
    try {
      const name = (file as File).name || 'upload.bin';
      const put = await fetch(`https://transfer.sh/${encodeURIComponent(name)}`, {
        method: 'PUT',
        body: file as any,
      });
      if (put.ok) {
        const text = await put.text();
        const url = text.trim();
        if (url.startsWith('https://')) {
          return Response.json({ url });
        }
      }
    } catch {}

    return new Response('All upload providers failed', { status: 502 });
  } catch (err: any) {
    return new Response(err?.message || 'Upload error', { status: 500 });
  }
}
