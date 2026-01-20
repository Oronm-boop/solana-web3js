"use client";

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { useEffect, useState } from 'react';

export const BalanceDisplay = () => {
    const { connection } = useConnection();
    const { publicKey } = useWallet();
    const [balance, setBalance] = useState<number>(0);

    useEffect(() => {
        if (!connection || !publicKey) {
            return;
        }

        // 获取余额逻辑
        const fetchBalance = async () => {
            try {
                const bal = await connection.getBalance(publicKey);
                setBalance(bal / LAMPORTS_PER_SOL);
            } catch (e) {
                console.error("Failed to fetch balance", e);
            }
        };

        fetchBalance();

        // 可选：订阅账户变更以实时更新余额
        const id = connection.onAccountChange(publicKey, (accountInfo) => {
            setBalance(accountInfo.lamports / LAMPORTS_PER_SOL);
        });

        return () => {
            connection.removeAccountChangeListener(id);
        }

    }, [connection, publicKey]);

    if (!publicKey) {
        return null; // 未连接时不显示，保持界面清洁
    }

    return (
        <div className="glass-card">
            <h2 style={{ fontSize: '1.2rem', color: '#aaa', marginBottom: '10px' }}>钱包余额</h2>
            <div style={{ wordBreak: 'break-all', marginBottom: '15px' }}>
                <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '5px' }}>当前地址</div>
                <div style={{ fontFamily: 'monospace', color: 'var(--secondary)' }}>
                    {publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}
                </div>
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>
                {balance.toFixed(4)} <span style={{ fontSize: '1rem', color: '#9945FF' }}>SOL</span>
            </div>
        </div>
    );
};
