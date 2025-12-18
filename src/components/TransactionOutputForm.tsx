import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

interface TransactionOutput {
  recipient: string;
  amount: bigint;
}

interface TransactionOutputFormProps {
  onOutputsChange: (outputs: TransactionOutput[]) => void;
}

export function TransactionOutputForm({
  onOutputsChange,
}: TransactionOutputFormProps) {
  const [outputs, setOutputs] = useState<TransactionOutput[]>([]);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

  const handleAddOutput = () => {
    const newOutputs = [...outputs, { recipient, amount: BigInt(amount) }];
    setOutputs(newOutputs);
    onOutputsChange(newOutputs);
    setRecipient("");
    setAmount("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Outputs</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {outputs.map((output, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="flex-1">
                <Input value={output.recipient} readOnly />
              </div>
              <div className="w-48">
                <Input value={output.amount.toString()} readOnly />
              </div>
            </div>
          ))}
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Label htmlFor="address">Recipient Address</Label>
              <Input
                id="address"
                placeholder="Recipient Address"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              />
            </div>
            <div className="w-48">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>
        </div>
        <Button className="mt-4" onClick={handleAddOutput}>
          Add Output
        </Button>
      </CardContent>
    </Card>
  );
}
