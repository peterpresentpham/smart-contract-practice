import { generateCalldata, generateProof, verifyProof } from '../test/guardian/utils';

async function main() {
  const account = '0x871DBcE2b9923A35716e7E83ee402B535298538E';
  const { proof, publicSignals } = await generateProof(account);
  const res = await verifyProof(proof, publicSignals);
  if (res) {
    console.log('Verification OK');
    const _call = await generateCalldata(proof, publicSignals);
    console.log('Calldata:', _call);
  } else {
    console.log('Invalid proof');
  }
}

main()
  .then(() => process.exit(0)) // snarkjs keeps worker threads alive
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
