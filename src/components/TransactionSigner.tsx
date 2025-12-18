import React, { useState } from "react";
import type { Transaction } from "../types/nockchain";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";

interface TransactionSignerProps {
  transaction: Transaction;
  onSign: (privateKey: string) => void;
  onTransmit: (tx: Transaction) => void;
}

export function TransactionSigner({
  transaction,
  onSign,
  onTransmit,
}: TransactionSignerProps) {
  const [privateKey, setPrivateKey] = useState("");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign Transaction</CardTitle>
      </CardHeader>
      <CardContent>
        <pre className="bg-gray-100 p-4 rounded">
          {JSON.stringify(transaction, null, 2)}
        </pre>
        <div className="mt-4">
          <Label htmlFor="private_key">Private Key</Label>
          <Textarea
            id="private_key"
            placeholder="Enter your private key"
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
          />
        </div>
        <Button className="mt-4" onClick={() => onSign(privateKey)}>
          Sign and Approve
        </Button>
        <Button className="mt-4 ml-4" onClick={() => onTransmit(transaction)}>
          Transmit Transaction
        </Button>
      </CardContent>
    </Card>
  );
}
