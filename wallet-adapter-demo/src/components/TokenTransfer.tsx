"use client";

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Transaction, PublicKey } from '@solana/web3.js';
import {
    getAssociatedTokenAddress,
    createAssociatedTokenAccountInstruction,
    createTransferInstruction,
    getAccount
} from '@solana/spl-token';
import { useState, useCallback } from 'react';
import { notify } from '../utils/notify';

export const TokenTransfer = () => {
    const { connection } = useConnection();
    const { publicKey, sendTransaction } = useWallet();

    const [mintAddress, setMintAddress] = useState('');
    const [recipientAddress, setRecipientAddress] = useState('');
    const [amount, setAmount] = useState(10);
    const [loading, setLoading] = useState(false);

    const transferToken = useCallback(async () => {
        if (!publicKey) return;
        setLoading(true);
        const toastId = notify.loading("正在处理转账...");

        try {
            const mintPubkey = new PublicKey(mintAddress);
            const recipientPubkey = new PublicKey(recipientAddress);

            // 1. 获取发送者(自己)的 ATA
            const fromAta = await getAssociatedTokenAddress(
                mintPubkey,
                publicKey
            );

            // 检查发送者是否有余额 (可选，增强体验)
            try {
                await getAccount(connection, fromAta);
            } catch (e) {
                notify.dismiss(toastId);
                notify.error("你似乎没有该代币的账户 (ATA)");
                setLoading(false);
                return;
            }

            // 2. 获取接收者的 ATA
            const toAta = await getAssociatedTokenAddress(
                mintPubkey,
                recipientPubkey
            );

            const transaction = new Transaction();

            // 3. 检查接收者 ATA 是否存在，不存在则创建
            const toAccountInfo = await connection.getAccountInfo(toAta);
            if (!toAccountInfo) {
                console.log("接收者 ATA 不存在，正在创建...");
                transaction.add(
                    createAssociatedTokenAccountInstruction(
                        publicKey,      // Payer (支付租金)
                        toAta,          // ATA Address
                        recipientPubkey,// Owner
                        mintPubkey      // Mint
                    )
                );
            }

            // 4. 构建转账指令
            const amountToTransfer = amount * Math.pow(10, 9); // 假设 9 位精度
            transaction.add(
                createTransferInstruction(
                    fromAta,
                    toAta,
                    publicKey,
                    amountToTransfer
                )
            );

            // 5. 发送交易
            const signature = await sendTransaction(transaction, connection);

            console.log("转账中，签名:", signature);
            await connection.confirmTransaction(signature, 'confirmed');

            notify.dismiss(toastId);
            notify.success(`成功发送 ${amount} 个 Token！`, signature);

            // 清空部分表单
            setRecipientAddress('');

        } catch (error: any) {
            notify.dismiss(toastId);
            if (error.message?.includes("User rejected")) {
                notify.error("用户取消签名");
            } else {
                notify.error("转账失败", error);
            }
        } finally {
            setLoading(false);
        }
    }, [publicKey, connection, sendTransaction, mintAddress, recipientAddress, amount]);

    if (!publicKey) return null;

    return (
        <div className="glass-card" style={{ marginTop: '20px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '15px' }}>Token 转账 (Transfer)</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: '#aaa' }}>Token Mint 地址</label>
                    <input
                        type="text"
                        placeholder="输入 Token Mint 地址"
                        value={mintAddress}
                        onChange={(e) => setMintAddress(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #444',
                            background: 'rgba(0,0,0,0.2)',
                            color: 'white'
                        }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: '#aaa' }}>接收方地址</label>
                    <input
                        type="text"
                        placeholder="输入接收方钱包地址"
                        value={recipientAddress}
                        onChange={(e) => setRecipientAddress(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #444',
                            background: 'rgba(0,0,0,0.2)',
                            color: 'white'
                        }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem', color: '#aaa' }}>金额</label>
                    <input
                        type="number"
                        placeholder="金额"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #444',
                            background: 'rgba(0,0,0,0.2)',
                            color: 'white'
                        }}
                    />
                </div>

                <div style={{ textAlign: 'center', marginTop: '10px' }}>
                    <button
                        className="btn-primary"
                        onClick={transferToken}
                        disabled={loading}
                    >
                        {loading ? '转账中...' : '发送 Token'}
                    </button>
                </div>
            </div>
        </div>
    );
};
