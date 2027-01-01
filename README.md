<div align="center">
  <h1>Smart contract practice</h1>
  <p>A playground for learning smart contracts: Solidity, zero-knowledge proofs with Circom, and Move on Aptos.</p>
</div>

---

## About

This repository collects small, self-contained experiments. The main part is a Hardhat project written in Solidity and TypeScript; the other folders are independent and only needed if you want to try that topic.

> This is learning material. The contracts are not audited, and some are deliberately unrestricted (for example, anyone can call `Caller.execute`). Do not use them with real funds.

### Contracts

| Contract                                                  | What it demonstrates                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [`Coin`](contracts/Coin.sol)                              | An ERC-20 style token written by hand                                           |
| [`Bep20Token`](contracts/Bep20Token.sol)                  | A token built on OpenZeppelin `ERC20`                                           |
| [`CreateTwo`](contracts/CreateTwo.sol)                    | Deploying with `CREATE2` and predicting the address                             |
| [`Caller`](contracts/Caller.sol)                          | `call`, `delegatecall` and `staticcall`                                         |
| [`MultiSignWallet`](contracts/MultiSignWallet.sol)        | A wallet that needs several owners to confirm a transaction                     |
| [`VerifySig`](contracts/VerifySig.sol)                    | Verifying a signed message on-chain                                             |
| [`SimpleContract`](contracts/SimpleContract.sol)          | The `Initializable` pattern                                                     |
| [`Multicall3`](contracts/Multicall3.sol)                  | Batching calls (copy of the well-known Multicall3)                              |
| [`Guardian`](contracts/guardian/guardian.sol), `Verifier` | Proving you are a guardian with a Groth16 proof, without revealing your address |

### Project layout

| Path                                                        | Content                                               |
| ----------------------------------------------------------- | ----------------------------------------------------- |
| `contracts/`, `test/`, `scripts/`                           | Hardhat project: contracts, tests and example scripts |
| [`circom/`](circom/readme.md)                               | Circuits used by `Guardian`, and how to build them    |
| [`foundry-container/fork-bsc/`](foundry-container/fork-bsc) | Foundry project for working on a local BSC fork       |
| `aptos-move/`                                               | A message board and todo list module for Aptos        |

## Run locally

### Requirements

- Node.js 22 or later. Hardhat prints a warning on versions it does not officially support.
- Yarn 1.x

### Install, compile and test

```shell
git clone https://github.com/peterpresentpham/smart-contract-practice.git
cd smart-contract-practice
yarn install
yarn compile
yarn test
```

No `.env` file or network access to a blockchain is needed for this. One test, `Guardian › Should execute`, is skipped until you build the circuit as described in [circom/readme.md](circom/readme.md).

### Deploy to a local node

Start a node in one terminal:

```shell
yarn localNode
```

Then run a script against it from another terminal:

```shell
yarn localDeploy scripts/coin-deploy.ts
```

To run a script on a temporary in-memory network instead, with no node running:

```shell
yarn scripts scripts/deploy-test/create-two.ts
```

### Environment variables

Only needed for testnets and for forking BSC:

```shell
cp .env_example .env
```

| Variable              | Used for                                                           |
| --------------------- | ------------------------------------------------------------------ |
| `DEPLOY_ACCOUNT`      | Private key that deploys to a testnet. Use a throwaway account.    |
| `BSC_RPC_URL`         | Makes the Hardhat network fork BSC mainnet. Leave empty for tests. |
| `BSC_TESTNET_RPC_URL` | Overrides the default BSC testnet endpoint                         |
| `SEPOLIA_RPC_URL`     | Overrides the default Sepolia endpoint                             |

Deploy to a testnet (`bscTestnet` or `sepolia`):

```shell
yarn deploy bscTestnet scripts/coin-deploy.ts
```

Read a token from a BSC fork (requires `BSC_RPC_URL`):

```shell
yarn scripts scripts/bsc-fork/estimate-cost.ts
```

### Commands

| Command                            | Description                                         |
| ---------------------------------- | --------------------------------------------------- |
| `yarn compile`                     | Compile the contracts and generate TypeScript types |
| `yarn rmCompile`                   | Remove the build output and compile again           |
| `yarn test`                        | Run the tests                                       |
| `yarn typecheck`                   | Check TypeScript types (run `yarn compile` first)   |
| `yarn lint`, `yarn lint:fix`       | Check or fix lint errors                            |
| `yarn format`, `yarn format:check` | Format the code, or check formatting                |

## Other modules

### Foundry

Requires [Foundry](https://book.getfoundry.sh/getting-started/installation).

```shell
git submodule update --init
cd foundry-container/fork-bsc
forge test
make fork BSC_RPC_URL=<your-bsc-rpc-url>
```

### Aptos Move

Requires a recent [Aptos CLI](https://aptos.dev/build/cli): the module depends on the `mainnet` framework, which old CLI versions can not parse.

```shell
cd aptos-move
aptos move test --named-addresses hello_blockchain=0x42
```

## Reference

- https://solidity-by-example.org/data-locations/
- https://docs.soliditylang.org/en
- https://solidity-by-example.org/app/multi-sig-wallet/
- https://medium.com/@AyoAlfonso/implement-account-abstraction-aa-to-rotate-private-keys-while-maintaining-the-same-pubkey-address-b5c01f4d3cbb
- https://vivianblog.hashnode.dev/how-to-create-a-zero-knowledge-dapp-from-zero-to-production#heading-6-test-circuits
- https://medium.com/@cresowallet/social-recovery-fa64ef484396
- https://github.com/thomas-waite/zkSocialRecovery
- https://move-language.github.io/move/functions.html
