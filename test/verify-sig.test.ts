import { loadFixture } from '@nomicfoundation/hardhat-network-helpers';
import { expect } from 'chai';
import { ethers } from 'hardhat';
import { VerifySig__factory } from '../typechain';

describe('VerifySig', function () {
  async function deploy() {
    const [signer, other] = await ethers.getSigners();
    const verifySig = await new VerifySig__factory(signer).deploy();
    const message = 'hello';
    const messageHash = ethers.solidityPackedKeccak256(['string'], [message]);
    const signature = await signer.signMessage(ethers.getBytes(messageHash));
    return { signer, other, verifySig, message, signature };
  }

  it('Should accept a signature from the signer', async function () {
    const { signer, verifySig, message, signature } = await loadFixture(deploy);
    expect(await verifySig.verify(signer.address, message, signature)).to.equal(true);
  });

  it('Should reject another signer or another message', async function () {
    const { signer, other, verifySig, message, signature } = await loadFixture(deploy);
    expect(await verifySig.verify(other.address, message, signature)).to.equal(false);
    expect(await verifySig.verify(signer.address, 'other', signature)).to.equal(false);
  });
});
