# NFT Certificate Setup (Base Sepolia — FREE)

When the crush answers **"Yes"** (first option), the creator or the crush can mint a **FREE NFT certificate** on Base Sepolia testnet.

## 1. MetaMask & Base Sepolia

- Install [MetaMask](https://metamask.io).
- Add network: **Base Sepolia**
  - RPC: `https://sepolia.base.org`
  - Chain ID: `84532`
  - Symbol: ETH
  - Explorer: `https://sepolia.basescan.org`
- Get free test ETH from a [Base Sepolia faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet) (or Alchemy/LearnWeb3).

## 2. Pinata (IPFS)

- Sign up at [pinata.cloud](https://www.pinata.cloud) (free tier).
- Create an API key (JWT) and note your gateway (e.g. `gateway.pinata.cloud`).

## 3. WalletConnect

- Go to [cloud.walletconnect.com](https://cloud.walletconnect.com), create a project, copy the **Project ID**.

## 4. Environment

Copy `.env.example` to `.env` (or `.env.local`) and set:

```env
# For deploying the contract (optional; you can use a pre-deployed address)
PRIVATE_KEY=your_metamask_private_key

# Frontend (Vite)
VITE_NFT_CONTRACT_ADDRESS=   # From step 5
VITE_PINATA_JWT=your_pinata_jwt
VITE_PINATA_GATEWAY=gateway.pinata.cloud
VITE_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
```

## 5. Deploy the NFT contract (one-time)

```bash
npm run compile
npm run deploy:testnet
```

Copy the printed contract address into `.env` as `VITE_NFT_CONTRACT_ADDRESS`.

## 6. Run the app

```bash
npm run dev
```

- Create a confession, share the link, have the crush answer **"Yes"** (first option).
- On the **Track** page (creator) or after answering (crush): connect wallet (Base Sepolia) and click **Mint FREE NFT**.
- View NFTs on [OpenSea Testnet](https://testnets.opensea.io) (Base Sepolia) or [BaseScan](https://sepolia.basescan.org).

**Cost: $0** (testnet only).
