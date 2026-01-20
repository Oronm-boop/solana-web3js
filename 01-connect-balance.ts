
import { Connection, PublicKey, clusterApiUrl, LAMPORTS_PER_SOL } from "@solana/web3.js";

async function main() {
    // 1. 建立与 Solana Devnet 的连接
    // clusterApiUrl('devnet') 返回一个公开的 RPC 节点地址
    console.log("Connecting to devnet...");
    const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');

    // 2. 定义要查询余额的公钥 (地址)
    // 你可以使用任意有效的地址。这里使用一个示例地址或者你可以换成自己的。
    // 尝试找一个有余额的地址或者是随机生成一个新的。
    const address = new PublicKey('ykLHN2JeHCanSKN7Rfzzj9tAW7R1APoeq9rN5DZaLjZ'); // 示例地址 (Solana Foundation)

    console.log(`Checking balance for: ${address.toString()}`);

    // 3. 获取余额 (单位是 lamports)
    const balance = await connection.getBalance(address);

    console.log(`Balance: ${balance} LAMPORTS`);
    console.log(`Balance: ${balance / LAMPORTS_PER_SOL} SOL`);
}

main().catch(err => {
    console.error(err);
});
