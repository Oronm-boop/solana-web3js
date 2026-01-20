# Solana 全栈开发学习项目

本项目是一个用于学习 Solana 开发的全栈示例，包含 Anchor 智能合约后端和 Next.js 前端。

## 📁 项目结构

- **`anchor-counter/`**: Anchor 智能合约项目
  - 包含 Rust 编写的 Solana Program
- **`wallet-adapter-demo/`**: 前端 DApp 项目
  - 基于 Next.js + React
  - 使用 Wallet Adapter 连接钱包
  - 通过 `@coral-xyz/anchor` 与链上程序交互
- **根目录脚本**: 包含一些基础的 `web3.js` 脚本 (如 `01-connect-balance.ts` 等)

## 🛠️ 常用命令汇总

### 1. 后端 (Anchor Program)

进入后端目录:
```bash
cd anchor-counter
```

- **编译程序**:
  ```bash
  anchor build
  ```

- **运行测试**:
  ```bash
  anchor test
  ```

- **部署到 Devnet**:
  1. 确保已配置 Devnet: `solana config set --url devnet`
  2. 确保有 SOL 余额: `solana balance` (如不足可使用 `solana airdrop 2` 领取)
  3. 执行部署:
     ```bash
     anchor deploy
     ```

- **同步 IDL 到前端**:
  将 build 好的 idl 文件拷贝到前端的 idl 文件夹下面。

### 2. 前端 (Frontend DApp)

进入前端目录:
```bash
cd wallet-adapter-demo
```

- **安装依赖**:
  ```bash
  npm install
  ```

- **配置环境变量**:
  确保 `.env.local` (如果存在) 中配置了正确的 Program ID 或 RPC URL。

- **启动开发服务器**:
  ```bash
  npm run dev
  ```
  访问: [http://localhost:3000](http://localhost:3000)

## 🚀 部署流程概览

1.  **后端部署**:
    - 确保 `Anchor.toml` 中的 `[programs.devnet]` ID 与 `lib.rs` 中的 `declare_id!` 一致。
    - 如果是第一次部署，执行 `anchor deploy` 后会得到一个新的 Program ID，需要去更新 `Anchor.toml` 和 `lib.rs`，然后重新 `anchor build` 和 `anchor deploy`。

2.  **前端配置**:
    - 拿到部署好的 Program ID。
    - 更新前端代码中的 IDL 文件和 Program ID 常量。

3.  **前端部署 (可选)**:
    - 可使用 Vercel 或 Netlify 部署 Next.js 应用。

## 📝 学习笔记
- 永远检查 `solana config get` 确认当前连接的网络 (Localhost vs Devnet)。
- 交易失败常见原因：SOL 余额不足 (特别是租金)、签名错误、程序 ID 不匹配。
