"use client";

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Program, AnchorProvider, Idl, BN } from '@coral-xyz/anchor';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { useState, useEffect, useMemo, useCallback } from 'react';
import idl from '../idl/idl.json';

// 获取程序 ID (从 IDL 中读取)
const programId = new PublicKey(idl.address);

export const CounterProgram = () => {
    const { connection } = useConnection();
    const { publicKey, signTransaction, signAllTransactions } = useWallet();

    // 状态: 计数器值
    const [count, setCount] = useState<number | null>(null);
    // 状态: 计数器账户地址
    const [counterPubkey, setCounterPubkey] = useState<PublicKey | null>(null);
    // 状态: 加载中
    const [loading, setLoading] = useState(false);

    const isAlreadyProcessedError = (err: unknown) => {
        const message = String(err);
        return message.includes("already been processed");
    };

    const confirmTransaction = async (signature: string) => {
        const latestBlockhash = await connection.getLatestBlockhash();
        await connection.confirmTransaction(
            { signature, ...latestBlockhash },
            "confirmed"
        );
    };

    // 构建 Anchor Provider
    const provider = useMemo(
        () =>
            new AnchorProvider(
                connection,
                // @ts-expect-error 钱包适配器类型与 AnchorProvider 不兼容
                { publicKey, signTransaction, signAllTransactions },
                AnchorProvider.defaultOptions()
            ),
        [connection, publicKey, signTransaction, signAllTransactions]
    );

    // 初始化 Program 对象
    const program = useMemo(() => new Program(idl as Idl, provider), [provider]);

    // 获取 PDA 地址
    const getCounterAddress = useCallback((user: PublicKey) => {
        const [pda] = PublicKey.findProgramAddressSync(
            [Buffer.from("counter"), user.toBuffer()],
            programId
        );
        return pda;
    }, []);

    // 4. 读取计数 (Fetch)
    const fetchCount = useCallback(async (address: PublicKey) => {
        try {
            // @ts-expect-error IDL 未生成账户类型，避免类型报错
            const accountData = await program.account.counter.fetch(address);
            const countVal = accountData.count as BN;
            setCount(countVal.toNumber());
        } catch (err) {
            console.log("读取账户失败(可能是账户未初始化):", err);
            setCount(null); // 确保读不到时重置为 null，让 UI 显示初始化按钮
        }
    }, [program]);

    useEffect(() => {
        if (publicKey) {
            const pda = getCounterAddress(publicKey);
            setCounterPubkey(pda);
            fetchCount(pda);
        } else {
            setCounterPubkey(null);
            setCount(null);
        }
    }, [publicKey, getCounterAddress, fetchCount]);

    // 1. 初始化计数器 (Initialize)
    const initializeCounter = async () => {
        if (!publicKey || !counterPubkey) return;
        setLoading(true);

        try {
            console.log("正在初始化计数器 PDA...", counterPubkey.toString());

            const tx = await program.methods
                .initialize()
                .accounts({
                    counter: counterPubkey,
                    user: publicKey,
                    systemProgram: SystemProgram.programId,
                })
                .rpc();

            console.log("初始化成功，交易哈希:", tx);
            await confirmTransaction(tx);
            await fetchCount(counterPubkey);

        } catch (err: unknown) {
            console.error("初始化失败:", err);
            const error = err as Error & { logs?: string[] };
            // 检查是否是因为账户已存在 (0x0 错误通常是已处理，Anchor 错误码需要对照 IDL，但这里通用捕获)
            if (error.toString().includes("already processed") || error.toString().includes("0x0")) {
                console.log("账户可能已存在，尝试直接刷新数据...");
                await fetchCount(counterPubkey);
            } else {
                // 如果是其他错误，尝试获取 logs (虽然这里简单处理，主要是为了防重复初始化的报错)
                // 用户要求: Catch the SendTransactionError and call getLogs() on it
                if (error.logs) {
                    console.log("Error Logs:", error.logs);
                }
                await fetchCount(counterPubkey); // 即使报错也尝试刷一下，万一是状态误判
            }
        } finally {
            setLoading(false);
        }
    };

    // 2. 增加计数 (+1)
    const incrementCounter = async () => {
        if (!publicKey || !counterPubkey) return;
        if (count === null) {
            console.warn("计数器未初始化，无法增加");
            return;
        }
        setLoading(true);

        try {
            const tx = await program.methods
                .increment()
                .accounts({
                    counter: counterPubkey,
                    user: publicKey,
                })
                .rpc();

            console.log("增加成功:", tx);
            await confirmTransaction(tx);
            await fetchCount(counterPubkey);
        } catch (err: unknown) {
            if (isAlreadyProcessedError(err)) {
                console.warn("交易可能已被处理，尝试刷新计数");
                await fetchCount(counterPubkey);
            } else {
                console.error("增加失败:", err);
            }
        } finally {
            setLoading(false);
        }
    };

    // 3. 减少计数 (-1)
    const decrementCounter = async () => {
        if (!publicKey || !counterPubkey) return;
        if (count === null) {
            console.warn("计数器未初始化，无法减少");
            return;
        }
        setLoading(true);

        try {
            const tx = await program.methods
                .decrement()
                .accounts({
                    counter: counterPubkey,
                    user: publicKey,
                })
                .rpc();

            console.log("减少成功:", tx);
            await confirmTransaction(tx);
            await fetchCount(counterPubkey);
        } catch (err: unknown) {
            if (isAlreadyProcessedError(err)) {
                console.warn("交易可能已被处理，尝试刷新计数");
                await fetchCount(counterPubkey);
            } else {
                console.error("减少失败:", err);
            }
        } finally {
            setLoading(false);
        }
    };

    if (!publicKey) return null;

    return (
        <div className="glass-card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '15px' }}>Anchor 计数器</h2>

            {count === null ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <p style={{ marginBottom: '15px', color: '#aaa' }}>还没有创建计数器账户</p>
                    <button
                        className="btn-primary"
                        onClick={initializeCounter}
                        disabled={loading}
                    >
                        {loading ? '处理中...' : '初始化新计数器'}
                    </button>
                </div>
            ) : (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <span style={{ color: '#aaa', fontSize: '0.9rem' }}>当前计数</span>
                        <span style={{
                            fontSize: '0.8rem',
                            background: 'rgba(255,255,255,0.1)',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontFamily: 'monospace'
                        }}>
                            {counterPubkey ? `${counterPubkey.toString().slice(0, 4)}...` : '-'}
                        </span>
                    </div>

                    <div style={{
                        fontSize: '4rem',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        margin: '20px 0',
                        textShadow: '0 0 20px rgba(20, 241, 149, 0.5)',
                        color: '#fff'
                    }}>
                        {count !== null ? count : '-'}
                    </div>

                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                        <button
                            className="btn-secondary"
                            style={{ flex: 1 }}
                            onClick={decrementCounter}
                            disabled={loading || count === null}
                        >
                            {loading ? '...' : '减 1 (-)'}
                        </button>
                        <button
                            className="btn-primary"
                            style={{ flex: 1 }}
                            onClick={incrementCounter}
                            disabled={loading || count === null}
                        >
                            {loading ? '...' : '加 1 (+)'}
                        </button>
                    </div>

                    <button
                        onClick={() => counterPubkey && fetchCount(counterPubkey)}
                        disabled={loading}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#666',
                            fontSize: '0.8rem',
                            marginTop: '15px',
                            width: '100%',
                            textAlign: 'center'
                        }}
                    >
                        刷新数据
                    </button>
                </div>
            )}
        </div>
    );
};
