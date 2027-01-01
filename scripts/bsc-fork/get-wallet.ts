import { ethers, network } from 'hardhat';

async function main() {
  const signers = await ethers.getSigners();

  // Only the in-process Hardhat network exposes its (public, well-known) test mnemonic.
  const accounts = network.config.accounts;
  const hdAccounts = typeof accounts === 'object' && 'mnemonic' in accounts ? accounts : undefined;

  console.log(`Found ${signers.length} default accounts:\n`);

  for (let i = 0; i < signers.length; i++) {
    const address = await signers[i].getAddress();
    const balance = await ethers.provider.getBalance(address);

    const pk = hdAccounts
      ? ethers.HDNodeWallet.fromPhrase(
          hdAccounts.mnemonic,
          hdAccounts.passphrase,
          `${hdAccounts.path}/${hdAccounts.initialIndex + i}`,
        ).privateKey
      : '(not available)';

    console.log(`Account #${i}`);
    console.log(`  Address     : ${address}`);
    console.log(`  Private Key : ${pk}`);
    console.log(`  Balance     : ${ethers.formatEther(balance)} BNB`);
    console.log('--------------------------------------------------');
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
