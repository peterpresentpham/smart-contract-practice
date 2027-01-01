import { ethers } from 'hardhat';
import { Coin__factory, CreateTwo__factory } from '../../typechain';

const salt = ethers.ZeroHash;

async function setup() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying contracts with the account: ', deployer.address);
  const createTwo = await new CreateTwo__factory(deployer).deploy();
  await createTwo.waitForDeployment();
  const createTwoAddress = await createTwo.getAddress();
  console.log('Create two address: ', createTwoAddress);
  const predictedAddress = await createTwo.computeAddress(Coin__factory.bytecode, salt);
  console.log('Predicted address: ', predictedAddress);
  return { deployer, createTwo, createTwoAddress, predictedAddress };
}

async function deployCreate2() {
  const { deployer, createTwo, predictedAddress } = await setup();
  const tx = await createTwo.deploy(Coin__factory.bytecode, salt);
  await tx.wait();
  console.log('minter: ', await Coin__factory.connect(predictedAddress, deployer).minter());
}

async function deployByExecute() {
  const { deployer, createTwo, createTwoAddress, predictedAddress } = await setup();
  const callData = createTwo.interface.encodeFunctionData('deploy', [Coin__factory.bytecode, salt]);
  const tx = await createTwo.delegateExecute(createTwoAddress, callData);
  await tx.wait();
  console.log('minter: ', await Coin__factory.connect(predictedAddress, deployer).minter());
}

// Expected to revert: delegatecall runs Coin's code against the storage of CreateTwo, so it can not
// see the balances held by the Coin contract.
async function callDelegate() {
  const { deployer, createTwo } = await setup();
  const [, addr1] = await ethers.getSigners();
  const coin = await new Coin__factory(deployer).deploy();
  await (await coin.mint(deployer.address, 1000)).wait();
  const callData = coin.interface.encodeFunctionData('transfer', [addr1.address, 50]);
  try {
    await (await createTwo.delegateExecute(await coin.getAddress(), callData)).wait();
    console.log('Unexpected: delegatecall succeeded');
  } catch (error) {
    console.log('Reverted as expected: ', error instanceof Error ? error.message : error);
  }
}

async function main() {
  console.log('--- CREATE2');
  await deployCreate2();
  console.log('--- CREATE2 through delegatecall');
  await deployByExecute();
  console.log('--- Coin transfer through delegatecall');
  await callDelegate();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
