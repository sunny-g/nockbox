import React, { useState } from "react";
import { TransactionInputForm } from "../components/TransactionInputForm";
import { TransactionOutputForm } from "../components/TransactionOutputForm";
import { MultisigLockForm } from "../components/MultisigLockForm";
import { TransactionSigner } from "../components/TransactionSigner";
import { KeypairGenerator } from "../components/KeypairGenerator";
import { Button } from "../components/ui/button";
import type { Transaction } from "../types/nockchain";
import {
  createTransaction,
  signTransaction,
  transmitTransaction,
  serializeTransaction,
} from "../services/nockchain";
import { SpendCondition } from "pkg/nockbox.js";

interface TransactionInput {
  firstName: string;
  lastName: string;
  amount: bigint;
}

interface TransactionOutput {
  recipient: string;
  amount: bigint;
}

interface MultisigLock {
  mOfN: string;
  publicKeys: string[];
}

export function HomePage() {
  const [inputs, setInputs] = useState<TransactionInput[]>([]);
  const [outputs, setOutputs] = useState<TransactionOutput[]>([]);
  const [lock, setLock] = useState<MultisigLock | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [spendConditions, setSpendConditions] = useState<SpendCondition[]>([]);
  const [serializedTx, setSerializedTx] = useState<Uint8Array | null>(null);
  const [signatures, setSignatures] = useState<string[]>([]);

  const handleCreateTransaction = () => {
    const fee = 10n;
    const result = createTransaction(inputs, outputs, fee, lock);
    if (result) {
      setTransaction(result.tx);
      setSpendConditions(result.spendConditions);
    }
  };

  const handleSignTransaction = (privateKey: string) => {
    if (transaction) {
      const signedTx = signTransaction(transaction, spendConditions, privateKey);
      setTransaction(signedTx);
      // This is not a real signature.
      setSignatures([...signatures, "0x0000000000000000000000000000000000000000000000000000000000000000"]);
    }
  };

  const handleTransmitTransaction = (tx: Transaction) => {
    if (tx) {
      transmitTransaction(tx);
      setSerializedTx(serializeTransaction(tx));
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold mb-4">Create a Multisig Transaction</h2>
      <div className="space-y-8">
        <KeypairGenerator />
        <MultisigLockForm onLockChange={setLock} />
        <TransactionInputForm onInputsChange={setInputs} />
        <TransactionOutputForm onOutputsChange={setOutputs} />
        <Button onClick={handleCreateTransaction}>Create Transaction</Button>
        {transaction && (
          <TransactionSigner
            transaction={transaction}
            onSign={handleSignTransaction}
            onTransmit={handleTransmitTransaction}
          />
        )}
        {serializedTx && (
          <div>
            <h3 className="text-2xl font-bold mt-4">Serialized Transaction</h3>
            <pre className="bg-gray-100 p-4 rounded">
              {JSON.stringify(serializedTx, null, 2)}
            </pre>
          </div>
        )}
        {signatures.length > 0 && (
          <div>
            <h3 className="text-2xl font-bold mt-4">Collected Signatures</h3>
            <pre className="bg-gray-100 p-4 rounded">
              {JSON.stringify(signatures, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
