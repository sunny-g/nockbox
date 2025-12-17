# Background

In Nockchain, UTXOs are called Notes, and each Note's spendability is governed by its Lock. A
Note is identified by a name that is a pair of `[first_name last_name]`. The first_name is
produced by hashing the Lock governing the note, and the last_name is derived from the
source of the note. A Lock is a list of Spend Conditions. For this exercise, assume a Lock
contains one Spend Condition. A Spend Condition consists of a number of Lock Primitives. A
Lock Primitive is one of:

- `%pkh`
- `%hax`
- `%tim`
- `%brn`

The %pkh lock primitive is particularly relevant for this assignment, as it governs the number of, and
which, signatures are needed to spend a Note.

The process of building a Transaction involves constructing a list of Spends, containing a Seeds
object per Spend, and then combining them into one Transaction. The Seeds object is the one
that needs to provide the necessary unlock conditions.

# The Task

Build a website that enables users to create, sign, and transmit multisig transactions on
Nockchain.
We're looking for intuitiveness and correctness. Different candidates may choose to emphasize
different aspects of multisig transaction building, whether that's transaction correctness,
usability, signing flow, or something else entirely. Show us what you think matters most.
You may optionally use the Iris Wallet's Iris Connect feature to interact with the Nockchain
network.

# Evaluation Criteria

- Correctness of transaction construction
- Usability and intuitiveness of the interface
- Code quality and architecture decisions
