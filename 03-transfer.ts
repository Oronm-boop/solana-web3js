
import {
    Connection,
    Keypair,
    SystemProgram,
    Transaction,
    clusterApiUrl,
    sendAndConfirmTransaction,
    LAMPORTS_PER_SOL
} from "@solana/web3.js";

async function main() {
    const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');

    // 1. 创建发送方 ("From" 账户) 并空投一些 SOL
    const fromWallet = Keypair.generate();
    console.log(`From Wallet: ${fromWallet.publicKey.toString()}`);

    console.log("Airdropping 1 SOL to sender...");

    // 简单的重试逻辑
    let airdropSuccess = false;
    let attempts = 0;
    while (!airdropSuccess && attempts < 3) {
        try {
            console.log(`Attempt ${attempts + 1} to airdrop...`);
            const airdropSignature = await connection.requestAirdrop(
                fromWallet.publicKey,
                1 * LAMPORTS_PER_SOL
            );

            // 确认空投交易
            const latestBlockHash = await connection.getLatestBlockhash();
            await connection.confirmTransaction({
                blockhash: latestBlockHash.blockhash,
                lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
                signature: airdropSignature,
            });
            airdropSuccess = true;
            console.log("Airdrop complete.");
        } catch (error: any) {
            console.error(`Airdrop attempt ${attempts + 1} failed:`, error.message);
            attempts++;
            if (attempts < 3) {
                console.log("Retrying in 2 seconds...");
                await new Promise(resolve => setTimeout(resolve, 2000)); // 等待2秒
            }
        }
    }

    if (!airdropSuccess) {
        console.error("Failed to airdrop SOL after 3 attempts. Please try again later or use a different RPC.");
        console.error("3次尝试空投均失败。请稍后再试，或者更换 RPC 节点。");
        return; // 退出程序
    }

    // 2. 创建接收方 ("To" 账户)
    const toWallet = Keypair.generate();
    console.log(`To Wallet: ${toWallet.publicKey.toString()}`);

    // 3. 构建交易 (Transaction)
    const transaction = new Transaction().add(
        SystemProgram.transfer({
            fromPubkey: fromWallet.publicKey,
            toPubkey: toWallet.publicKey,
            lamports: 0.1 * LAMPORTS_PER_SOL, // 转账 0.1 SOL
        })
    );

    // 4. 签名并发送
    console.log("Sending transaction...");
    const signature = await sendAndConfirmTransaction(
        connection,
        transaction,
        [fromWallet] // 签名者 (发送方私钥)
    );

    console.log(`Transaction Signature: ${signature}`);
    console.log(`View on Explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);
}

main().catch(err => {
    console.error(err);
});
