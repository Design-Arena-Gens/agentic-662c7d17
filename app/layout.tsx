import React from 'react';

export const metadata = {
  title: 'Insta Video Automator',
  description: 'Generate or upload videos and publish to Instagram',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'Inter, system-ui, Arial, sans-serif', background: '#0b0f14', color: '#e5e7eb' }}>
        <div style={{ maxWidth: 880, margin: '0 auto', padding: '24px' }}>{children}</div>
      </body>
    </html>
  );
}
