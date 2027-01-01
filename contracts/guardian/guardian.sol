// SPDX-License-Identifier: GPL-3.0
pragma solidity ^0.8.28;

import {Verifier} from './Verifier.sol';

contract Guardian is Verifier {
  uint256[] private guardians;
  uint256 public counter;
  uint256 public threshold;

  constructor() {
    counter = 0;
    threshold = 2;
  }

  function getGuardian(uint256 index) public view returns (uint256) {
    return guardians[index];
  }

  function addGuardian(uint256 _guardian) external {
    guardians.push(_guardian);
  }

  function verifyGuardian(
    uint256[2] calldata _pA,
    uint256[2][2] calldata _pB,
    uint256[2] calldata _pC,
    uint256[2] calldata _pubSignals
  ) external payable {
    bool isValid = verifyProof(_pA, _pB, _pC, _pubSignals);
    require(isValid, 'Proof is invalid');
    uint256 _len = guardians.length;
    bool isGuardian = false;
    for (uint256 i = 0; i < _len; i++) {
      if (_pubSignals[1] == guardians[i]) {
        isGuardian = true;
        break;
      }
    }
    require(isGuardian, "Verifier isn't a guardian");
    counter += 1;
  }
}
