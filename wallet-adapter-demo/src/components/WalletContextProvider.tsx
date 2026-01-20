"use client";

import { FC, ReactNode, useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import {
    WalletModalProvider,
} from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';

// 默认样式，可以被你的应用程序覆盖
import '@solana/wallet-adapter-react-ui/styles.css';

export const WalletContextProvider: FC<{ children: ReactNode }> = ({ children }) => {
    // 网络可以设置为 'devnet', 'testnet', 或 'mainnet-beta'
    const network = WalletAdapterNetwork.Devnet;

    // 你也可以提供一个自定义的 RPC 端点
    const endpoint = useMemo(() => clusterApiUrl(network), [network]);

    const wallets = useMemo(
        () => [
            /**
             * 支持标准钱包标准的钱包将自动可用。
             *
             * 你的应用程序可以连接到嵌入式钱包、扩展钱包等。
             * 为了支持特定钱包，在此处添加它们可以创造更好的用户体验。
             *
             * 由于我们使用的是标准钱包，通常不需要在此处手动列出很多
             * 除非我们使用特定的适配器库。
             * 标准钱包适配器通常会自动识别已安装的扩展，如 Phantom。
             */
            // new UnsafeBurnerWalletAdapter(), // 如果找不到钱包，用于测试
        ],
        [network]
    );

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    {children}
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
};
