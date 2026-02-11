import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { baseSepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Crush Confession',
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || '00000000000000000000000000000000',
  chains: [baseSepolia],
  ssr: false,
});

export const NFT_CONTRACT_ADDRESS = (import.meta.env.VITE_NFT_CONTRACT_ADDRESS || '').trim();

export const NFT_ABI = [
  {
    inputs: [
      { name: 'recipient', type: 'address' },
      { name: 'tokenURI', type: 'string' },
      { name: 'confessionId', type: 'string' },
      { name: 'rarity', type: 'string' },
    ],
    name: 'mintCertificate',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: 'confessionId', type: 'string' }],
    name: 'isMinted',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
];
