"use client";

import React, { useCallback, useMemo, useRef, useState } from 'react';

type Step =
  | { key: 'idle' }
  | { key: 'uploading' }
  | { key: 'uploaded'; url: string }
  | { key: 'creating'; creationId?: string }
  | { key: 'processing'; creationId: string; status: string }
  | { key: 'publishing'; creationId: string }
  | { key: 'done'; permalink?: string };

export default function InstagramForm() {
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [step, setStep] = useState<Step>({ key: 'idle' });
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isVideo = useMemo(() => (file ? file.type.startsWith('video/') : false), [file]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
  }, []);

  const reset = useCallback(() => {
    setFile(null);
    setCaption('');
    setStep({ key: 'idle' });
    setError(null);
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  async function handleUpload(): Promise<string> {
    if (!file) throw new Error('Please choose a file');
    setError(null);
    setStep({ key: 'uploading' });

    const form = new FormData();
    form.append('file', file);

    const res = await fetch('/api/upload', { method: 'POST', body: form });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Upload failed');
    }
    const data = await res.json();
    if (!data.url) throw new Error('No URL returned from upload');
    setStep({ key: 'uploaded', url: data.url });
    return data.url as string;
  }

  async function handleCreateMedia(url: string): Promise<string> {
    setError(null);
    setStep({ key: 'creating' });

    const res = await fetch('/api/instagram/create', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url, caption, kind: isVideo ? 'video' : 'image' }),
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    if (!data.id) throw new Error('No creation id');
    return data.id as string;
  }

  async function pollStatus(creationId: string): Promise<'SUCCESS'> {
    setStep({ key: 'processing', creationId, status: 'IN_PROGRESS' });
    const maxAttempts = 60; // ~5 minutes total
    const delayMs = 5000;

    for (let i = 0; i < maxAttempts; i++) {
      const res = await fetch(`/api/instagram/status?creation_id=${encodeURIComponent(creationId)}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const status = data.status as string;
      setStep({ key: 'processing', creationId, status });
      if (status === 'FINISHED' || status === 'SUCCESS') return 'SUCCESS';
      if (status === 'ERROR') throw new Error('Instagram processing failed');
      await new Promise((r) => setTimeout(r, delayMs));
    }
    throw new Error('Timed out waiting for Instagram processing');
  }

  async function publish(creationId: string): Promise<string | undefined> {
    setStep({ key: 'publishing', creationId });
    const res = await fetch('/api/instagram/publish', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ creation_id: creationId }),
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    setStep({ key: 'done', permalink: data?.permalink });
    return data?.permalink as string | undefined;
  }

  const onSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = await handleUpload();
      const creationId = await handleCreateMedia(url);
      await pollStatus(creationId);
      await publish(creationId);
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong');
    }
  }, [file, caption, isVideo]);

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <label htmlFor="file">Video file</label>
        <input id="file" type="file" accept="video/*,image/*" onChange={onFileChange} />
        <div style={{ fontSize: 12, opacity: 0.7 }}>
          Accepted: MP4/MOV for video. Images are also supported.
        </div>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <label htmlFor="caption">Caption</label>
        <textarea
          id="caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={4}
          placeholder="Write your caption..."
          style={{ padding: 8, borderRadius: 8, border: '1px solid #2b323b', background: '#0f141a', color: '#e5e7eb' }}
        />
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button
          type="submit"
          disabled={!file || step.key === 'uploading' || step.key === 'creating' || step.key === 'publishing'}
          style={{
            background: '#22c55e',
            color: '#00120a',
            padding: '10px 16px',
            borderRadius: 10,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          {step.key === 'idle' && 'Publish to Instagram'}
          {step.key === 'uploading' && 'Uploading...'}
          {step.key === 'creating' && 'Creating...'}
          {step.key === 'processing' && `Processing (${step.status})...`}
          {step.key === 'publishing' && 'Publishing...'}
          {step.key === 'done' && 'Done'}
        </button>
        <button type="button" onClick={reset} style={{ background: 'transparent', color: '#93a5b1', border: '1px solid #33404d', padding: '10px 16px', borderRadius: 10 }}>
          Reset
        </button>
      </div>

      {step.key === 'uploaded' && (
        <div style={{ fontSize: 12, opacity: 0.8 }}>Uploaded to: <a href={step.url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>{step.url}</a></div>
      )}

      {error && (
        <div style={{ background: '#29191c', color: '#fecaca', border: '1px solid #7f1d1d', padding: 12, borderRadius: 10 }}>
          {error}
        </div>
      )}

      {step.key === 'done' && (
        <div style={{ background: '#0c1e13', color: '#bbf7d0', border: '1px solid #14532d', padding: 12, borderRadius: 10 }}>
          Successfully published! {step.permalink && (
            <>
              View on Instagram: <a href={step.permalink} target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>{step.permalink}</a>
            </>
          )}
        </div>
      )}
    </form>
  );
}
