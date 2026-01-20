# Solana 前端开发学习大纲

这份大纲旨在帮助你从零开始掌握 Solana 前端开发。Solana 前端的核心在于与区块链交互（RPC）以及与用户的钱包交互（Wallet Adapter）。

## 第一阶段：基础核心 (Core Concepts & Web3.js)
在接触框架之前，先理解底层库 @solana/web3.js 是如何工作的。

### 1. 核心概念
- **Connection (连接)**: 如何连接到 Solana 网络 (Mainnet, Devnet, Localhost)。
- **PublicKey (公钥)**: 也就是地址，如何在前端通过代码生成和验证。
- **LAMPORTS_PER_SOL**: 单位换算，Solana 的最小单位。
- **SystemProgram**: 系统的转账程序，理解什么是 Native SOL 转账。

### 2. 实战练习
- 创建一个脚本，查询任意账户的余额。
- 创建一个脚本，向 Devnet 空投 (Airdrop) SOL。
- 不连接钱包，手动构建一笔转账 Transaction 并签名发送（了解原理）。

## 第二阶段：钱包集成 (Wallet Adapter)
这是所有 Solana dApp 的标准配置。不要自己去处理 window.solana，始终使用官方的一套适配器。

### 1. 核心库
- `@solana/wallet-adapter-base`
- `@solana/wallet-adapter-react`
- `@solana/wallet-adapter-react-ui`: 提供现成的 UI 组件（Connect Button）。
- `@solana/wallet-adapter-wallets`: 支持多种钱包 (Phantom, Solflare, Backpack 等)。

### 2. 关键 Hook
- `useWallet()`: 获取 publicKey, signTransaction, signMessage, connected 状态。
- `useConnection()`: 获取共享的 Connection 对象，避免重复建立连接。

### 3. 实战练习
- 搭建一个 React/Next.js 脚手架。
- 配置 WalletProvider 和 ConnectionProvider。
- 实现一个"Connect Wallet"按钮。
- **任务**: 制作一个简单的界面，连接钱包后显示用户的余额。

## 第三阶段：与 Anchor 程序交互 (Anchor Client)
既然你在学 Anchor 后端，前端肯定首选 @coral-xyz/anchor。

### 1. 核心对象
- **IDL (Interface Description Language)**: 前端的"说明书"，通过它前端才知道程序有哪些方法。
- **Provider**: 结合了 Connection 和 Wallet 的对象。
- **Program**: `new Program(idl, provider)`，这是你交互的主要入口。

### 2. 方法调用构建器 (Methods Builder)
- 写法：`await program.methods.myInstruction(args).accounts({...}).rpc()`
- 理解 `.view()` (只读) 和 `.rpc()` (发交易) 的区别。
- 理解 `.transaction()` (只构建交易不发送) 和 `.instruction()` (只构建指令) 的用法。

### 3. 账户数据获取 (Fetching Accounts)
- `program.account.myAccountStruct.fetch(pda)`: 读取单个账户。
- `program.account.myAccountStruct.all()`: 读取该类型的所有账户（慎用，数据量大时会慢）。
- **PDA 推导**: 在前端使用 `PublicKey.findProgramAddressSync` 计算 PDA 地址。

### 4. 实战练习
- 将你之前写的 Anchor 计数器或 Escrow 合约部署到 Devnet。
- 在前端引入 IDL。
- 制作两个按钮："Increment" 和 "Decrement"，点击后调用合约并更新页面上的计数显示。

## 第四阶段：Token 交互 (SPL Token)
几乎 90% 的 dApp 都会涉及 Token 操作。

### 1. 核心库
- `@solana/spl-token`

### 2. 关键操作
- **ATA (Associated Token Account)**: 必须理解为什么给别人转账是转给他的 ATA，而不是他的主地址。
- **Minting**: 前端铸造代币。
- **Transfer**: 构建 SPL 转账指令。
- **Metadata**: 理解 Metaplex 的 Metadata 标准 (Name, Symbol, Image)。

### 3. 实战练习
- 制作一个"Token Faucet"页面，用户点击可以领取你发行的 Devnet Token。
- 制作一个转账页面，输入对方地址和金额，发送 SPL Token。

## 第五阶段：用户体验与进阶 (UX & Advanced)

### 1. 交易反馈
- **Toast Notifications**: loading -> success/error。
- **Explorer Links**: 交易发送后，给用户一个 Solscan 的链接。

### 2. 错误处理
- 解析 Anchor Error Logs：当交易失败时，如何告诉用户具体的错误原因（是"余额不足"还是"权限不够"？）。

### 3. 交易模拟 (Simulation)
- 在用户签名之前，先模拟交易执行，预判是否会失败，节省用户的 Gas 费和时间。

### 4. 高级概念
- **Versioned Transactions (v0)**: 使用 Lookup Tables (LUTs) 减小交易体积。
- **Priority Fees**: 如何在网络拥堵时给交易加速。

## 推荐学习资源路径
1. **官方文档**: Solana Cookbook (Frontend Section).
2. **Solana Course**: solana.com/developers/courses (非常详尽的课程).
3. **脚手架**: `npx create-solana-dapp` (一个极佳的参考代码库).
