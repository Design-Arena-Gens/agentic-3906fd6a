import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Marketplace Agent',
  description: 'AI agent for Facebook Marketplace listings',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div style={{ maxWidth: 980, margin: '0 auto', padding: 16 }}>
          <header style={{ padding: '16px 0', borderBottom: '1px solid #eee', marginBottom: 16 }}>
            <h1 style={{ margin: 0 }}>Marketplace Agent</h1>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
