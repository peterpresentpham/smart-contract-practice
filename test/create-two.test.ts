import { loadFixture } from '@nomicfoundation/hardhat-network-helpers';
import { expect } from 'chai';
import { ethers } from 'hardhat';
import {
  Coin__factory,
  CreateTwo,
  CreateTwo__factory,
  SimpleContract__factory,
} from '../typechain';
import type { SimpleContractInterface } from '../typechain/contracts/SimpleContract';

const salt = '0x'.padEnd(66, '0');

describe('Create two', function () {
  async function deployCreateTwo() {
    const [owner] = await ethers.getSigners();
    const createTwo = await new CreateTwo__factory(owner).deploy();
    return { createTwo, owner };
  }

  describe('Deployment', function () {
    it('Should deploy a coin', async function () {
      const { createTwo, owner } = await loadFixture(deployCreateTwo);
      const predictedAddress = await createTwo.computeAddress(Coin__factory.bytecode, salt);
      let isDeploy = await createTwo.isDeploy(Coin__factory.bytecode, salt);
      expect(isDeploy).to.equal(false);
      await expect(createTwo.deploy(Coin__factory.bytecode, salt))
        .to.emit(createTwo, 'Deployed')
        .withArgs(predictedAddress, salt);
      isDeploy = await createTwo.isDeploy(Coin__factory.bytecode, salt);
      expect(isDeploy).to.equal(true);
      const predictedAddress1 = await createTwo.computeAddress(Coin__factory.bytecode, salt);
      expect(predictedAddress).to.equal(predictedAddress1);
      const coin = Coin__factory.connect(predictedAddress, owner);
      const minter = await coin.minter();
      expect(minter).to.equal(await createTwo.getAddress());
    });
    it('Should deploy a coin use delegate', async function () {
      const { createTwo, owner } = await loadFixture(deployCreateTwo);
      const predictedAddress = await createTwo.computeAddress(Coin__factory.bytecode, salt);
      let isDeploy = await createTwo.isDeploy(Coin__factory.bytecode, salt);
      expect(isDeploy).to.equal(false);
      const createTwoInter = CreateTwo__factory.createInterface();
      const callData = createTwoInter.encodeFunctionData('deploy', [Coin__factory.bytecode, salt]);
      const tx = await createTwo.delegateExecute(await createTwo.getAddress(), callData);
      await tx.wait();
      isDeploy = await createTwo.isDeploy(Coin__factory.bytecode, salt);
      expect(isDeploy).to.equal(true);
      const coin = Coin__factory.connect(predictedAddress, owner);
      const minter = await coin.minter();
      expect(minter).to.equal(await createTwo.getAddress());
    });
    it('Should deploy many coin', async function () {
      const { createTwo, owner } = await loadFixture(deployCreateTwo);
      const salt1 = '0x'.padEnd(66, '0');
      const salt2 = '0x'.padEnd(66, '1');
      const predictedAddress1 = await createTwo.computeAddress(Coin__factory.bytecode, salt1);
      const predictedAddress2 = await createTwo.computeAddress(Coin__factory.bytecode, salt2);
      let isDeploy1 = await createTwo.isDeploy(Coin__factory.bytecode, salt1);
      let isDeploy2 = await createTwo.isDeploy(Coin__factory.bytecode, salt2);
      expect(isDeploy1 && isDeploy2).to.equal(false);

      let tx = await createTwo.deploy(Coin__factory.bytecode, salt1);
      await tx.wait();

      const createTwoInter = CreateTwo__factory.createInterface();
      const callData = createTwoInter.encodeFunctionData('deploy', [Coin__factory.bytecode, salt2]);
      tx = await createTwo.delegateExecute(await createTwo.getAddress(), callData);
      await tx.wait();

      isDeploy1 = await createTwo.isDeploy(Coin__factory.bytecode, salt1);
      isDeploy2 = await createTwo.isDeploy(Coin__factory.bytecode, salt2);
      expect(isDeploy1 && isDeploy2).to.equal(true);

      const coin1 = Coin__factory.connect(predictedAddress1, owner);
      const coin2 = Coin__factory.connect(predictedAddress2, owner);
      const minter1 = await coin1.minter();
      const minter2 = await coin2.minter();
      expect(minter1).to.equal(await createTwo.getAddress());
      expect(minter2).to.equal(await createTwo.getAddress());
    });
  });

  describe('Execute', function () {
    it('Call a view function', async function () {
      const { createTwo, owner } = await loadFixture(deployCreateTwo);
      const coin = await new Coin__factory(owner).deploy();
      const coinInter = Coin__factory.createInterface();
      const callData = coinInter.encodeFunctionData('totalSupply');
      let result = await createTwo.staticExecute(await coin.getAddress(), callData);
      let decodedResult = coinInter.decodeFunctionResult('totalSupply', result);
      expect(decodedResult[0]).to.equal(0);

      const tx = await coin.mint(owner.address, 1000);
      await tx.wait();

      result = await createTwo.staticExecute(await coin.getAddress(), callData);
      decodedResult = coinInter.decodeFunctionResult('totalSupply', result);
      expect(decodedResult[0]).to.equal(1000);
    });
    it('Call a view function having parameters', async function () {
      const { createTwo, owner } = await loadFixture(deployCreateTwo);
      const coin = await new Coin__factory(owner).deploy();
      const coinInter = Coin__factory.createInterface();
      const callData = coinInter.encodeFunctionData('balanceOf', [owner.address]);
      let result = await createTwo.staticExecute(await coin.getAddress(), callData);
      let decodedResult = coinInter.decodeFunctionResult('balanceOf', result);
      expect(decodedResult[0]).to.equal(0);

      const tx = await coin.mint(owner.address, 1000);
      await tx.wait();

      result = await createTwo.staticExecute(await coin.getAddress(), callData);
      decodedResult = coinInter.decodeFunctionResult('balanceOf', result);
      expect(decodedResult[0]).to.equal(1000);
    });
  });

  describe('Initializable', function () {
    let simpleAddress = '';
    let simpleInter: SimpleContractInterface;
    let symbolCallData: string;
    let ownerCallData: string;
    let createTwo: CreateTwo;

    before(async function () {
      createTwo = (await loadFixture(deployCreateTwo)).createTwo;
      simpleAddress = await createTwo.computeAddress(SimpleContract__factory.bytecode, salt);
      const createTwoInter = CreateTwo__factory.createInterface();
      const callData = createTwoInter.encodeFunctionData('deploy', [
        SimpleContract__factory.bytecode,
        salt,
      ]);
      const tx = await createTwo.delegateExecute(await createTwo.getAddress(), callData);
      await tx.wait();
      simpleInter = SimpleContract__factory.createInterface();
      symbolCallData = simpleInter.encodeFunctionData('symbol');
      ownerCallData = simpleInter.encodeFunctionData('owner');
    });
    it('should empty symbol', async function () {
      const result = await createTwo.staticExecute(simpleAddress, symbolCallData);
      const decodedResult = simpleInter.decodeFunctionResult('symbol', result);
      expect(decodedResult[0]).to.equal('');
    });
    it('Initialization correctly', async function () {
      let callData = simpleInter.encodeFunctionData('initialize', ['PHP']);
      let tx = await createTwo.execute(simpleAddress, 0, callData);
      await tx.wait();

      let result = await createTwo.staticExecute(simpleAddress, symbolCallData);
      let decodedResult = simpleInter.decodeFunctionResult('symbol', result);
      expect(decodedResult[0]).to.equal('PHP');

      result = await createTwo.staticExecute(simpleAddress, ownerCallData);
      decodedResult = simpleInter.decodeFunctionResult('owner', result);
      expect(decodedResult[0]).to.eq(await createTwo.getAddress());

      callData = simpleInter.encodeFunctionData('setSymbol', ['PHP1']);
      tx = await createTwo.execute(simpleAddress, 0, callData);
      await tx.wait();

      result = await createTwo.staticExecute(simpleAddress, symbolCallData);
      decodedResult = simpleInter.decodeFunctionResult('symbol', result);
      expect(decodedResult[0]).to.equal('PHP1');
    });
  });
});
