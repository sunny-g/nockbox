import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

interface TransactionInput {
  firstName: string;
  lastName: string;
  amount: bigint;
}

interface TransactionInputFormProps {
  onInputsChange: (inputs: TransactionInput[]) => void;
}

export function TransactionInputForm({
  onInputsChange,
}: TransactionInputFormProps) {
  const [inputs, setInputs] = useState<TransactionInput[]>([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [amount, setAmount] = useState("");

  const handleAddInput = () => {
    const newInputs = [
      ...inputs,
      { firstName, lastName, amount: BigInt(amount) },
    ];
    setInputs(newInputs);
    onInputsChange(newInputs);
    setFirstName("");
    setLastName("");
    setAmount("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inputs</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {inputs.map((input, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="flex-1">
                <Input value={input.firstName} readOnly />
              </div>
              <div className="flex-1">
                <Input value={input.lastName} readOnly />
              </div>
              <div className="w-48">
                <Input value={input.amount.toString()} readOnly />
              </div>
            </div>
          ))}
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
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
        <Button className="mt-4" onClick={handleAddInput}>
          Add Input
        </Button>
      </CardContent>
    </Card>
  );
}
