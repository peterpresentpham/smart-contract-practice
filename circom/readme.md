## Circom usage

I use Docker to configure and run circom. If the setup fails with a segmentation fault, try another Node.js version; v21.7.3 works for me.

- Start docker

```shell
docker compose up -d
```

- Open a shell in the container

```shell
docker exec -it ubuntu-circom /bin/bash
```

- Setup

```shell
cd workspaces/circom
chmod +x ./shells/setup.sh
source ./shells/setup.sh
```

- Try to compile and generate proof, follow the commands in the `Makefile`.

#### Step 1: compile circom

```shell
make compile name=circom-file-name
```

#### Step 2: compute witness

```shell
make witness name=circom-file-name
```

#### Step 3: provide power

```shell
make power power=power name=circom-file-name
```

To choose a large enough power, see this [link](https://github.com/iden3/snarkjs)

#### Step 4: generate proof

```shell
make proof name=circom-file-name
```

#### Step 5: try to verify your proof

```shell
make verify
```

### Use your own key with the `Guardian` contract

The tests read `sha_js/sha.wasm`, `sha1.zkey` and `verification_key.json`, so build the circuit with `name=sha` (`power=10` is enough). A proof only verifies against the contract exported from the same key, so you also have to replace `contracts/guardian/Verifier.sol`:

```shell
make solidity name=sha
```

Copy the generated `verifier.sol` over `contracts/guardian/Verifier.sol`, then make these changes:

- Rename the contract from `Groth16Verifier` to `Verifier`.
- Name the return value of `verifyProof`: `returns (bool isValid)`.
- At the end of `verifyProof`, replace `let isValid := checkPairing(...)` with `isValid := checkPairing(...)` and delete the `mstore(0, isValid)` and `return(0, 0x20)` lines. Otherwise the assembly `return` ends the whole call before `Guardian` checks the result.
