import { Keypair, Connection, Commitment } from "@solana/web3.js";
import { getOrCreateAssociatedTokenAccount, mintTo, createMint } from '@solana/spl-token';
import wallet from "./turbin3-wallet.json"
import {
    createV1,
    TokenStandard,
} from '@metaplex-foundation/mpl-token-metadata'
import { keypairIdentity, percentAmount, publicKey } from "@metaplex-foundation/umi";
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults'
import { mplTokenMetadata } from '@metaplex-foundation/mpl-token-metadata'


// Import our keypair from the wallet file
const secretKey = Uint8Array.from(Buffer.from(wallet.privateKey, 'base64'));
const fromSecretKey = Keypair.fromSecretKey(secretKey);

//Create a Solana devnet connection
const commitment: Commitment = "confirmed";
const connection = new Connection("https://api.devnet.solana.com", commitment);


const token_decimals = 1_000_000n;
// Mint address
const umi = createUmi("https://api.devnet.solana.com").use(mplTokenMetadata());
const keypair = umi.eddsa.createKeypairFromSecretKey(new Uint8Array(secretKey));
umi.use(keypairIdentity(keypair));

(async () => {
    try {
        const mint = await createMint(connection, fromSecretKey, fromSecretKey.publicKey, null, 6);
        console.log(`Mint Address: ${mint.toBase58()}`);
        // Create an ATA
        const ata = await getOrCreateAssociatedTokenAccount(connection, fromSecretKey, mint, fromSecretKey.publicKey);
        console.log(`Your ata is: ${ata.address.toBase58()}`);

        // Mint to ATA
        const mintTx = await mintTo(connection, fromSecretKey, mint, mint, fromSecretKey.publicKey, token_decimals * 10000n);
        console.log(`Your mint txid: ${mintTx}`);

        await createV1(umi, {
            mint: publicKey(mint),
            authority: umi.identity,
            name: 'YasDev',
            uri: '',
            sellerFeeBasisPoints: percentAmount(5.5),
            tokenStandard: TokenStandard.Fungible,
        }).sendAndConfirm(umi);

    } catch (error) {
        console.log(`Oops, something went wrong: ${error}`)
    }
})()
