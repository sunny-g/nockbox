import init, {
  ExtendedKey,
  Pkh,
  SpendCondition,
  LockPrimitive,
  LockTim,
  NockchainTx,
  GrpcClient,
  deriveMasterKeyFromMnemonic,
  deriveMasterKey,
  hashPublicKey,
  signMessage,
  verifySignature,
  TxBuilder,
  Note,
  Digest,
} from "pkg/nockbox.js";
import * as nockbox from "pkg/nockbox.js";

export {
  GrpcClient,
  Name,
  Note,
  SpendCondition,
  TxBuilder,
  Pkh,
  Digest,
  SpendBuilder,
  Seed,
  LockRoot,
  NoteData,
  Version,
} from "pkg/nockbox.js";

await init({ module_or_path: "nockbox_bg.wasm" });
(window as any).deriveMasterKeyFromMnemonic = deriveMasterKeyFromMnemonic;
(window as any).deriveMasterKey = deriveMasterKey;
(window as any).hashPublicKey = hashPublicKey;
(window as any).signMessage = signMessage;
(window as any).verifySignature = verifySignature;
(window as any).nockbox = nockbox;

export const CLIENT = new GrpcClient(
  process.env.ENVOY_URL || "http://localhost:3001",
);
(window as any).CLIENT = CLIENT;

export function generateRandomKeypair(): ExtendedKey {
  const seed = crypto.getRandomValues(new Uint8Array(32));
  return deriveMasterKey(seed);
}

export function buildTransaction(
  sender: Digest,
  recipient: Digest,
  notes: Note[],
  multisigPkh: Pkh,
  amount: BigInt,
): TxBuilder {
  const builder = new TxBuilder(BigInt(1 << 15).valueOf());
  builder.simpleSpend(
    notes,
    [
      new SpendCondition([
        LockPrimitive.newPkh(multisigPkh),
        LockPrimitive.newTim(LockTim.coinbase()),
      ]),
    ],
    recipient,
    amount.valueOf(),
    null, // no fee override
    sender, // refund to sender
    true, // include lock data
  );
  return builder;
}

export async function transmitTransaction(tx: NockchainTx) {
  try {
    const rawTx = tx.toRawTx();
    const response = await CLIENT.sendTransaction(rawTx.toProtobuf());
    console.log("Transaction sent:", response);
  } catch (e) {
    console.error(e);
  }
}
