import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface MultisigLock {
  mOfN: string;
  publicKeys: string[];
}

interface MultisigLockFormProps {
  onLockChange: (lock: MultisigLock) => void;
}

export function MultisigLockForm({ onLockChange }: MultisigLockFormProps) {
  const [mOfN, setMOfN] = useState("");
  const [publicKeys, setPublicKeys] = useState<string[]>(["", ""]);

  const handlePublicKeyChange = (index: number, value: string) => {
    const newPublicKeys = [...publicKeys];
    newPublicKeys[index] = value;
    setPublicKeys(newPublicKeys);
    onLockChange({ mOfN, publicKeys: newPublicKeys });
  };

  const handleAddSigner = () => {
    setPublicKeys([...publicKeys, ""]);
  };

  const handleMOfNChange = (value: string) => {
    setMOfN(value);
    onLockChange({ mOfN: value, publicKeys });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Multisig Lock</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="w-48">
              <Label htmlFor="m_of_n">M of N</Label>
              <Select onValueChange={handleMOfNChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select M of N" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1_of_2">1 of 2</SelectItem>
                  <SelectItem value="2_of_3">2 of 3</SelectItem>
                  <SelectItem value="3_of_5">3 of 5</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Signer Public Keys</Label>
            <div className="space-y-2">
              {publicKeys.map((pk, index) => (
                <Input
                  key={index}
                  placeholder={`Public Key ${index + 1}`}
                  value={pk}
                  onChange={(e) => handlePublicKeyChange(index, e.target.value)}
                />
              ))}
            </div>
            <Button className="mt-2" onClick={handleAddSigner}>
              Add Signer
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
