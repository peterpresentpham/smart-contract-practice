import { ethers } from 'hardhat';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Coin__factory } from '../typechain';

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying contracts with the account: ', deployer.address);
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log('Account balance: ', balance.toString());
  const token = await new Coin__factory(deployer).deploy();
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log('token address: ', tokenAddress);
  const fileName = `ignore_${Date.now()}_coin_addresses`;
  writeFileSync(resolve(`./scripts/${fileName}`), JSON.stringify({ lock: tokenAddress }), 'utf-8');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
