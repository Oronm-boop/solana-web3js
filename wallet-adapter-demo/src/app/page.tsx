"use client";

import dynamic from 'next/dynamic';
import { BalanceDisplay } from '@/components/BalanceDisplay';
import { CounterProgram } from '@/components/CounterProgram';
import { TokenProgram } from '@/components/TokenProgram';
import { TokenTransfer } from '@/components/TokenTransfer';
import { WalletContextProvider } from '@/components/WalletContextProvider';

// Dynamically import WalletMultiButton to avoid hydration errors (it uses window)
const WalletMultiButton = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

export default function Home() {
  return (
    <WalletContextProvider>
      <main style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '4rem 2rem',
        minHeight: '100vh',
        gap: '30px',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h1 style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>Solana DApp</h1>
          <p style={{ color: '#aaa', fontSize: '1.1rem' }}>前端交互演示 (Wallet & Anchor)</p>
        </div>

        <div className="glass-card" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <span style={{ fontWeight: 600 }}>连接你的钱包:</span>
          <WalletMultiButton />
        </div>

        <div style={{ width: '100%', display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <BalanceDisplay />
          <CounterProgram />
          <TokenProgram />
          <TokenTransfer />
        </div>
      </main>
    </WalletContextProvider>
  );
}
