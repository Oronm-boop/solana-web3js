"use client";

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Keypair, SystemProgram, Transaction, PublicKey } from '@solana/web3.js';
import {
    TOKEN_PROGRAM_ID,
    createInitializeMintInstruction,
    getMinimumBalanceForRentExemptMint,
    MINT_SIZE,
    getAssociatedTokenAddress,
    createAssociatedTokenAccountInstruction,
    createMintToInstruction
} from '@solana/spl-token';
import { useState, useCallback } from 'react';
import { notify } from '../utils/notify';

export const TokenProgram = () => {
    const { connection } = useConnection();
    const { publicKey, sendTransaction } = useWallet();
    const [mintAddress, setMintAddress] = useState<string | null>(null);
    const [amountToMint, setAmountToMint] = useState<number>(100);
    const [loading, setLoading] = useState(false);

    const createMint = useCallback(async () => {
        if (!publicKey) return;
        setLoading(true);
        const toastId = notify.loading("正在创建 Token...");

        try {
            // 1. 创建一个新的 Keypair 作为 Mint 的地址
            const mintKeypair = Keypair.generate();

            // 2. 获取创建 Mint 账户所需的最小租金
            const lamports = await getMinimumBalanceForRentExemptMint(connection);

            // 3. 构建交易指令
            const transaction = new Transaction().add(
                // 3.1 创建账户指令 (SystemProgram)
                SystemProgram.createAccount({
                    fromPubkey: publicKey,
                    newAccountPubkey: mintKeypair.publicKey,
                    space: MINT_SIZE,
                    lamports,
                    programId: TOKEN_PROGRAM_ID,
                }),
                // 3.2 初始化 Mint 指令 (SPL Token Program)
                createInitializeMintInstruction(
                    mintKeypair.publicKey, // Mint 地址
                    9,                      // Decimals (精度，通常用 9)
                    publicKey,              // Mint Authority (增发权限)
                    publicKey               // Freeze Authority (冻结权限)
                )
            );

            // 4. 发送并确认交易
            const signature = await sendTransaction(transaction, connection, {
                signers: [mintKeypair], // 需要 Mint 的私钥签名（证明拥有该地址）
            });

            console.log("Token 创建成功，签名:", signature);
            await connection.confirmTransaction(signature, 'confirmed');

            setMintAddress(mintKeypair.publicKey.toString());
            notify.dismiss(toastId);
            notify.success("Token 创建成功！", signature);

        } catch (error) {
            notify.dismiss(toastId);
            notify.error("创建 Token 失败", error);
        } finally {
            setLoading(false);
        }
    }, [publicKey, connection, sendTransaction]);

    const mintToMe = useCallback(async () => {
        if (!publicKey || !mintAddress) return;
        setLoading(true);
        const toastId = notify.loading("正在铸造 Token...");

        try {
            const mintPubkey = new PublicKey(mintAddress);

            // 1. 获取用户的关联代币账户 (ATA) 地址
            // ATA 是根据 (Wallet Address + Mint Address) 派生出来的唯一地址
            const ata = await getAssociatedTokenAddress(
                mintPubkey,
                publicKey
            );

            const transaction = new Transaction();

            // 2. 检查 ATA 是否存在，如果不存在则添加创建 ATA 的指令
            // 注意: 这是一个客户端检查，更严谨的做法是在链上模拟或直接发送创建指令(如果已存在会失败，但有幂等性处理库)
            // 这里我们先简单检查该账号是否有 info
            const accountInfo = await connection.getAccountInfo(ata);
            if (!accountInfo) {
                console.log("ATA 不存在，正在创建...");
                transaction.add(
                    createAssociatedTokenAccountInstruction(
                        publicKey, // Payer (支付租金)
                        ata,       // ATA Address (要创建的账户)
                        publicKey, // Owner (账户所有者)
                        mintPubkey // Mint (代币类型)
                    )
                );
            }

            // 3. 添加铸造 (Mint To) 指令
            const amount = amountToMint * Math.pow(10, 9); // 考虑精度 9
            transaction.add(
                createMintToInstruction(
                    mintPubkey, // Mint Address
                    ata,        // Destination (ATA)
                    publicKey,  // Mint Authority (也就是当前钱包，因为是我们刚刚创建的 Token)
                    amount      // Amount
                )
            );

            // 4. 发送交易
            const signature = await sendTransaction(transaction, connection);

            console.log("铸造成功，签名:", signature);
            await connection.confirmTransaction(signature, 'confirmed');

            notify.dismiss(toastId);
            notify.success(`成功铸造 ${amountToMint} 个 Token！`, signature);

        } catch (error) {
            notify.dismiss(toastId);
            notify.error("铸造失败", error);
        } finally {
            setLoading(false);
        }
    }, [publicKey, connection, sendTransaction, mintAddress, amountToMint]);

    if (!publicKey) return null;

    return (
        <div className="glass-card" style={{ marginTop: '20px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '15px' }}>SPL Token 面板 (Faucet)</h2>

            {/* 创建 Token */}
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <button
                    className="btn-primary"
                    onClick={createMint}
                    disabled={loading}
                >
                    {loading ? '处理中...' : '创建新 Token (Mint)'}
                </button>
            </div>

            {/* 显示 Mint 地址 */}
            {mintAddress && (
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    padding: '10px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    wordBreak: 'break-all'
                }}>
                    <p style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '5px' }}>当前 Token Mint 地址:</p>
                    <p style={{ fontFamily: 'monospace', color: '#14F195', userSelect: 'all' }}>{mintAddress}</p>
                </div>
            )}

            {/* 铸造给用户 (Faucet) */}
            {mintAddress && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '10px' }}>领取 Token (Faucet)</h3>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center' }}>
                        <input
                            type="number"
                            value={amountToMint}
                            onChange={(e) => setAmountToMint(Number(e.target.value))}
                            style={{
                                padding: '8px',
                                borderRadius: '4px',
                                border: '1px solid #444',
                                background: 'rgba(0,0,0,0.2)',
                                color: 'white',
                                width: '100px'
                            }}
                        />
                        <button
                            className="btn-primary"
                            onClick={mintToMe}
                            disabled={loading}
                            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                        >
                            铸造给我
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
