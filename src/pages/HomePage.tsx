import React, { useState, useEffect } from "react";
import {
  Loader2,
  Plus,
  Trash2,
  Send,
  Key,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  Name,
  Note,
  Pkh,
  Digest,
  deriveMasterKeyFromMnemonic,
  RawTx,
} from "pkg/nockbox.js";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Checkbox } from "../components/ui/checkbox";
import { Textarea } from "../components/ui/textarea";
import { buildTransaction, CLIENT } from "../services/nockchain";

import { toHex } from "../lib/utils";

interface FirstNameResponse {
  notes: { note: { note_version: { V1: object } } }[];
}

export function HomePage() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteHashes, setSelectedNoteHashes] = useState<Set<string>>(
    new Set(),
  );
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  // Multisig Config
  const [m, setM] = useState("1");
  const [pkhs, setPkhs] = useState<string[]>([""]);

  // Amount & Recipient
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");

  // Signing
  const [mnemonic, setMnemonic] = useState("");
  const [builtTx, setBuiltTx] = useState<RawTx | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchBalance = async () => {
    if (!address) return;
    setLoading(true);
    try {
      const response: FirstNameResponse =
        await CLIENT.getBalanceByFirstName(address);
      console.log("Balance response:", response);
      if (response && response.notes) {
        setNotes(response.notes.map((n) => n.note).map(Note.fromProtobuf));
      } else {
        setNotes([]);
        toast.info("No notes found for this address");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to fetch balance");
    } finally {
      setLoading(false);
    }
  };

  const toggleNote = (hash: string) => {
    const newSelected = new Set(selectedNoteHashes);
    if (newSelected.has(hash)) {
      newSelected.delete(hash);
    } else {
      newSelected.add(hash);
    }
    console.log(hash, selectedNoteHashes);
    setSelectedNoteHashes(newSelected);
  };

  const toggleExpand = (hash: string) => {
    const newExpanded = new Set(expandedNotes);
    if (newExpanded.has(hash)) {
      newExpanded.delete(hash);
    } else {
      newExpanded.add(hash);
    }
    setExpandedNotes(newExpanded);
  };

  const addPkh = () => setPkhs([...pkhs, ""]);
  const removePkh = (index: number) => {
    const newPkhs = [...pkhs];
    newPkhs.splice(index, 1);
    setPkhs(newPkhs);
  };
  const updatePkh = (index: number, value: string) => {
    const newPkhs = [...pkhs];
    newPkhs[index] = value;
    setPkhs(newPkhs);
  };

  const buildAndSign = () => {
    if (!address || !recipient || !amount || selectedNoteHashes.size === 0) {
      toast.error("Please complete all previous steps first");
      return;
    }

    if (!mnemonic) {
      toast.error("Please provide your private key");
      return;
    }

    try {
      const selectedNotes = notes.filter((n) =>
        selectedNoteHashes.has(n.name.last),
      );

      if (selectedNotes.length === 0) {
        toast.error("No notes selected");
        return;
      }

      const multisigPkh = new Pkh(
        BigInt(m),
        pkhs.filter((p) => !!p),
      );

      console.log("starting transaction");
      const builder = buildTransaction(
        new Digest(address),
        new Digest(recipient),
        selectedNotes,
        multisigPkh,
        BigInt(amount),
      );
      console.log("setup transaction");

      // builder.recalcAndSetFee(true);
      const keypair = deriveMasterKeyFromMnemonic(mnemonic);
      builder.sign(keypair.privateKey!);
      console.log("signed transaction");
      builder.validate();
      console.log("validated transaction");

      const tx = builder.build();
      console.log("built signed and validated transaction");

      const rawTx = tx.toRawTx();
      setBuiltTx(rawTx);
      const pb = rawTx.toProtobuf();
      toast.success("Transaction built and ready for signing");
    } catch (e: any) {
      console.error("Build error:", e);
      toast.error(`Failed to build transaction: ${e.message || e}`);
      setBuiltTx(null);
    }
  };

  const submitTransaction = async () => {
    if (!builtTx) {
      toast.error("Please build the transaction first");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await CLIENT.sendTransaction(builtTx.toProtobuf());

      toast.success("Transaction submitted successfully!");
      console.log("Submission response:", response);
    } catch (e: any) {
      console.error(e);
      toast.error(`Transaction failed: ${e.message || e}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Nockchain Multisig</h2>
        <p className="text-muted-foreground">
          Create, sign, and transmit multisig transactions
        </p>
      </div>

      <Card id="fetch-notes">
        <CardHeader>
          <CardTitle>Step 1: Fetch (FirstName) Balance</CardTitle>
          <CardDescription>
            Enter a Nockchain first name to see its notes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Nockchain Address (base58)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Button onClick={fetchBalance} disabled={loading || !address}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Fetch"
              )}
            </Button>
          </div>

          {notes.length > 0 && (
            <div className="border rounded-md overflow-hidden max-h-72 overflow-y-auto relative">
              <table className="w-full text-sm">
                <thead className="bg-muted sticky top-0 z-10">
                  <tr>
                    <th className="p-2 text-left w-10"></th>
                    <th className="p-2 text-left w-10"></th>
                    <th className="p-2 text-left">Note Hash</th>
                    <th className="p-2 text-right">Assets (Nicks)</th>
                  </tr>
                </thead>
                <tbody>
                  {notes.map((n) => (
                    <React.Fragment key={n.name.last}>
                      <tr className="border-t">
                        <td className="p-2">
                          <Checkbox
                            checked={selectedNoteHashes.has(n.name.last)}
                            onCheckedChange={() => toggleNote(n.name.last)}
                          />
                        </td>
                        <td className="p-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => toggleExpand(n.name.last)}
                          >
                            {expandedNotes.has(n.name.last) ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                        </td>
                        <td className="p-2 font-mono text-xs truncate max-w-[200px]">
                          {n.name.last}
                        </td>
                        <td className="p-2 text-right">{n.assets.valueOf()}</td>
                      </tr>
                      {expandedNotes.has(n.name.last) && (
                        <tr className="bg-muted/30">
                          <td colSpan={4} className="p-4">
                            <div className="space-y-4">
                              <div>
                                <h4 className="font-semibold text-xs uppercase text-muted-foreground mb-2">
                                  Note Data
                                </h4>
                                {n.noteData?.entries?.length > 0 ? (
                                  <div className="grid grid-cols-1 gap-2">
                                    {n.noteData.entries.map((entry, idx) => (
                                      <div
                                        key={idx}
                                        className="flex flex-col border rounded p-2 bg-background"
                                      >
                                        <div className="flex justify-between items-center mb-1">
                                          <span className="font-mono text-xs font-bold">
                                            {entry.key}
                                          </span>
                                        </div>
                                        <div className="font-mono text-[10px] break-all text-muted-foreground">
                                          {toHex(entry.blob)}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-xs italic text-muted-foreground">
                                    No note data entries
                                  </p>
                                )}
                              </div>
                              <div>
                                <h4 className="font-semibold text-xs uppercase text-muted-foreground mb-2">
                                  Lock Details
                                </h4>
                                <pre className="text-[10px] font-mono bg-background p-2 rounded border overflow-auto max-h-40">
                                  {JSON.stringify(n.toProtobuf(), null, 2)}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card id="multisig-config">
        <CardHeader>
          <CardTitle>Step 2: Multisig Configuration (Output)</CardTitle>
          <CardDescription>
            Define the multisig lock for the new output note
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-4 gap-4 items-center">
            <Label htmlFor="threshold" className="text-right">
              Threshold (m)
            </Label>
            <Input
              id="threshold"
              type="number"
              min="1"
              max={pkhs.length}
              value={m}
              onChange={(e) => setM(e.target.value)}
              className="col-span-1"
            />
            <span className="col-span-2 text-sm text-muted-foreground">
              of {pkhs.length} signatures required
            </span>
          </div>

          <div className="space-y-2">
            <Label>Public Key Hashes (PKHs)</Label>
            {pkhs.map((pkh, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder={`PKH ${index + 1}`}
                  value={pkh}
                  onChange={(e) => updatePkh(index, e.target.value)}
                />
                {pkhs.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removePkh(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={addPkh}
              className="w-full"
            >
              <Plus className="mr-2 h-4 w-4" /> Add PKH
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card id="tx-outputs">
        <CardHeader>
          <CardTitle>Step 3: Transaction Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipient">Recipient Address</Label>
            <Input
              id="recipient"
              placeholder="Recipient Address (base58)"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount to Send (Nicks)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card id="sign-transmit">
        <CardHeader>
          <CardTitle>Step 4: Sign & Transmit</CardTitle>
          <CardDescription>
            Provide your private key (mnemonic) to sign the transaction
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="privateKey">Private Key (Hex)</Label>
            <div className="relative">
              <Input
                id="privateKey"
                type="password"
                placeholder="0x..."
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                className="pr-10"
              />
              <Key className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          {builtTx && (
            <div className="space-y-2">
              <Label>Transaction Preview (Protobuf)</Label>
              <Textarea
                readOnly
                value={JSON.stringify(builtTx.toProtobuf(), null, 2)}
                className="font-mono text-[10px] h-64 bg-muted/50"
              />
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button
            className="w-full"
            variant="outline"
            onClick={buildAndSign}
            disabled={selectedNoteHashes.size === 0 || !amount || !recipient}
          >
            Sign, Build & Preview Transaction
          </Button>
          <Button
            className="w-full"
            size="lg"
            onClick={submitTransaction}
            disabled={isSubmitting || !builtTx || !mnemonic}
          >
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Transmit Transaction
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
