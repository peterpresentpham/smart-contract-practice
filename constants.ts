import 'dotenv/config';

export const DEPLOY_ACCOUNT = process.env.DEPLOY_ACCOUNT;
export const BSC_RPC_URL = process.env.BSC_RPC_URL;
export const BSC_TESTNET_RPC_URL =
  process.env.BSC_TESTNET_RPC_URL || 'https://data-seed-prebsc-2-s2.binance.org:8545/';
export const SEPOLIA_RPC_URL =
  process.env.SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com';
