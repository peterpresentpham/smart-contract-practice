import '@nomicfoundation/hardhat-toolbox';
import { HardhatUserConfig } from 'hardhat/config';
import { BSC_RPC_URL, BSC_TESTNET_RPC_URL, DEPLOY_ACCOUNT, SEPOLIA_RPC_URL } from './constants';

const accounts = DEPLOY_ACCOUNT ? [DEPLOY_ACCOUNT] : [];

const config: HardhatUserConfig = {
  solidity: {
    version: '0.8.28',
    settings: { evmVersion: 'shanghai' },
  },
  typechain: {
    outDir: 'typechain',
    target: 'ethers-v6',
  },
  gasReporter: {
    enabled: false,
  },
  defaultNetwork: 'hardhat',
  networks: {
    bscTestnet: { url: BSC_TESTNET_RPC_URL, chainId: 97, accounts },
    sepolia: { url: SEPOLIA_RPC_URL, chainId: 11155111, accounts },
    hardhat: {
      accounts: { count: 9 },
      hardfork: 'shanghai',
      // Only fork BSC when an RPC endpoint is configured, so tests run offline by default.
      ...(BSC_RPC_URL ? { forking: { url: BSC_RPC_URL } } : {}),
      chains: {
        56: { hardforkHistory: { shanghai: 0 } },
      },
    },
  },
};

export default config;
