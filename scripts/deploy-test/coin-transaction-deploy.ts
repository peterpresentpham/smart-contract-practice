import { ethers } from 'hardhat';
import { Coin__factory } from '../../typechain';

async function deployByTransaction() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying contracts with the account: ', deployer.address);
  const { data } = await new Coin__factory(deployer).getDeployTransaction();
  const tx = await deployer.sendTransaction({ data });
  const receipt = await tx.wait();
  console.log('Real address: ', receipt?.contractAddress);
  const predictedAddress = ethers.getCreateAddress({ from: deployer.address, nonce: tx.nonce });
  console.log('Predicted address: ', predictedAddress);
  const coin = Coin__factory.connect(predictedAddress, deployer);
  console.log('minter: ', await coin.minter());
}

async function deployByFactory() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying contracts with the account: ', deployer.address);
  const nonce = await deployer.getNonce();
  const token = await new Coin__factory(deployer).deploy();
  await token.waitForDeployment();
  console.log('Real address: ', await token.getAddress());
  const predictedAddress = ethers.getCreateAddress({ from: deployer.address, nonce });
  console.log('Predicted address: ', predictedAddress);
  console.log('minter: ', await token.minter());
}

async function main() {
  console.log('--- Deploy by factory');
  await deployByFactory();
  console.log('--- Deploy by raw transaction');
  await deployByTransaction();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
