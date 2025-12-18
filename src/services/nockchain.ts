import init, {
  initSync,
  ExtendedKey,
  NockchainTx,
  Note,
  SpendCondition,
  Version,
  Name,
  NoteData,
  TxBuilder,
  Pkh,
  Digest,
  GrpcClient,
  deriveMasterKey,
  hashPublicKey,
  signMessage,
  verifySignature,
} from "pkg/nockbox.js";

await init({ module_or_path: "nockbox_bg.wasm" });

export function generateRandomKeypair(): ExtendedKey {
  const seed = crypto.getRandomValues(new Uint8Array(32));
  return deriveMasterKey(seed);
}

export function initTxBuilder(fee_per_word: bigint): TxBuilder {
  return new TxBuilder(fee_per_word);
}

export function createTransaction(
  inputs: { firstName: string; lastName: string; amount: bigint }[],
  outputs: { recipient: string; amount: bigint }[],
  fee: bigint,
  lock: { mOfN: string; publicKeys: string[] } | null,
): {
  tx: NockchainTx;
  builder: TxBuilder;
  spendConditions: SpendCondition[];
} | null {
  try {
    if (outputs.length === 0) {
      throw new Error("Transaction must have at least one output.");
    }

    const txBuilder = new TxBuilder(fee);
    // ... (rest of the code)
    txBuilder.validate();

    return { tx: txBuilder.build(), builder: txBuilder, spendConditions };
  } catch (e) {
    console.error(e);
    return null;
  }
}

export function signTransaction(
  builder: TxBuilder,
  spendConditions: SpendCondition[],
  privateKey: string,
): NockchainTx {
  const privateKeyBytes = new TextEncoder().encode(privateKey);
  builder.sign(privateKeyBytes);
  return builder.build();
}

export async function transmitTransaction(tx: NockchainTx) {
  try {
    const client = new GrpcClient("http://localhost:8080");
    const rawTx = tx.toRawTx();
    const response = await client.sendTransaction(rawTx.toProtobuf());
    console.log("Transaction sent:", response);
  } catch (e) {
    console.error(e);
  }
}

export function serializeTransaction(tx: NockchainTx): Uint8Array {
  return tx.toJam();
}
