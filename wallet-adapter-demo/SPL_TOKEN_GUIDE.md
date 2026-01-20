# Token 交互功能验证指南

本指南将帮助你验证新开发的 Token Faucet 和 Token Transfer 功能。

## 准备工作
1.  确保你的钱包插件 (Phantom/Solflare) 连接到 **Devnet**。
2.  确保你的钱包中有少量的 Devnet SOL (作为 Gas 费)。
3.  启动前端项目：
    ```bash
    npm run dev
    ```

## 验证步骤 - Token Faucet (发币 & 领币)

1.  **连接钱包**:
    - 在页面顶部点击 "Select Wallet" 连接你的钱包。

2.  **创建新 Token (Create Mint)**:
    - 找到 "SPL Token 面板 (Faucet)" 卡片。
    - 点击 **"创建新 Token (Mint)"** 按钮。
    - 批准钱包交易签名。
    - 等待几秒钟，页面应该会弹窗 "Token 创建成功！"，并在下方显示 "当前 Token Mint 地址"。
    - **复制** 这个 Mint 地址，后续会用到。

3.  **领取 Token (Mint To)**:
    - 在同一个卡片下方，找到 "领取 Token (Faucet)" 区域。
    - 输入想要领取的数量 (例如 1000)。
    - 点击 **"铸造给我"** 按钮。
    - 批准交易。
    - 成功后，弹窗提示 "成功铸造 1000 个 Token..."。
    - *检查*: 打开你的 Phantom 钱包，查看 Token 列表，应该能看到一个 "Unknown Token" 余额增加了。

## 验证步骤 - Token Transfer (转账)

1.  **准备转账**:
    - 找到 "Token 转账 (Transfer)" 卡片。

2.  **填写信息**:
    - **Token Mint 地址**: 粘贴刚才创建的 Token Mint 地址。
    - **接收方地址**: 输入另一个测试钱包地址 (或者如果你有第二个账号)。
    - **金额**: 输入要转账的数量 (例如 50)。

3.  **发送 Token**:
    - 点击 **"发送 Token"** 按钮。
    - 批准交易。
    - *注意*: 如果接收方是第一次接收该 Token，交易会自动包含一条 "Create Associated Token Account" 指令来帮对方开户 (这会花费你少量的 SOL 租金)。

4.  **确认结果**:
    - 成功后，页面弹窗提示 "成功发送 50 个 Token！"。
    - *检查*: 查看发送方钱包余额减少，接收方钱包余额增加。

## 常见问题
- **交易失败**: 请确保你有足够的 SOL 支付 Gas 费。
- **ATA 错误**: 确保 Mint 地址输入正确，且是一个有效的 SPL Token Mint Account。
