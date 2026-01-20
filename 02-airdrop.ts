
import { Connection, Keypair, LAMPORTS_PER_SOL, clusterApiUrl } from "@solana/web3.js";

async function main() {
    // 1. 连接到 Devnet
    const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');

    // 2. 生成一个新的随机密钥对 (Keypair)
    const myKeypair = Keypair.generate();

    console.log("Generated Keypair:");
    console.log("Public Key:", myKeypair.publicKey.toString());
    console.log("Secret Key:", myKeypair.secretKey);

    // 3. 请求空投 (Airdrop)
    console.log("Requesting 1 SOL airdrop...");
    try {
        const signature = await connection.requestAirdrop(
            myKeypair.publicKey,
            1 * LAMPORTS_PER_SOL
        );
        console.log(`Airdrop tx: ${signature}`);

        // 4. 确认交易上链
        const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
        await connection.confirmTransaction({
            blockhash,
            lastValidBlockHeight,
            signature
        });

        console.log("Airdrop confirmed!");

        // 5. 检查新余额
        const balance = await connection.getBalance(myKeypair.publicKey);
        console.log(`New Balance: ${balance / LAMPORTS_PER_SOL} SOL`);
    } catch (e) {
        console.error("Airdrop failed:", e);
    }
}

main().catch(err => {
    console.error(err);
});
