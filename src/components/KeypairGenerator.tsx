import React, { useState } from "react";
import { generateRandomKeypair } from "../services/nockchain";
import { toHex } from "../lib/utils";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Copy, RefreshCw, Key } from "lucide-react";
import { toast } from "sonner";

interface Keypair {
  publicKey: string;
  privateKey: string;
}

export const KeypairGenerator: React.FC = () => {
  const [count, setCount] = useState<number>(1);
  const [keypairs, setKeypairs] = useState<Keypair[]>([]);

  const handleGenerate = () => {
    const newKeypairs: Keypair[] = [];
    for (let i = 0; i < count; i++) {
      const kp = generateRandomKeypair();
      newKeypairs.push({
        publicKey: toHex(kp.publicKey),
        privateKey: kp.privateKey ? toHex(kp.privateKey) : "N/A",
      });
    }
    setKeypairs(newKeypairs);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          Keypair Generator
        </CardTitle>
        <CardDescription>
          Generate random key pairs for Nockchain transactions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-end gap-4">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="count">Number of keypairs</Label>
            <Input
              type="number"
              id="count"
              min={1}
              max={10}
              value={count}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCount(parseInt(e.target.value) || 1)}
            />
          </div>
          <Button onClick={handleGenerate} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Generate
          </Button>
        </div>

        {keypairs.length > 0 && (
          <div className="space-y-4 mt-6">
            {keypairs.map((kp, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-3 bg-muted/30">
                <div className="font-medium text-sm">Keypair #{index + 1}</div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Public Key</Label>
                  <div className="flex gap-2">
                    <Input readOnly value={kp.publicKey} className="font-mono text-xs" />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(kp.publicKey, "Public key")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Private Key</Label>
                  <div className="flex gap-2">
                    <Input
                      type="password"
                      readOnly
                      value={kp.privateKey}
                      className="font-mono text-xs"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(kp.privateKey, "Private key")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
