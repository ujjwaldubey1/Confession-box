import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { NFT_CONTRACT_ADDRESS, NFT_ABI } from '../web3Config';
import { generateFreeNFT, calculateRarity } from '../services/freeArtGeneration';
import { uploadToIPFS, uploadJSONToIPFS, getIPFSUrl } from '../services/ipfsUpload';
import './MintNFTButton.css';

export default function MintNFTButton({ confessionData, variant = 'default' }) {
  const { address, isConnected } = useAccount();
  const [status, setStatus] = useState('idle');
  const [nftData, setNftData] = useState(null);
  const [txHash, setTxHash] = useState(null);

  const { writeContractAsync } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (isSuccess && status === 'minting') setStatus('success');
  }, [isSuccess, status]);

  if (!NFT_CONTRACT_ADDRESS) {
    return (
      <div className="mint-nft-placeholder">
        <p>NFT minting not configured. Set VITE_NFT_CONTRACT_ADDRESS and deploy the contract.</p>
      </div>
    );
  }

  const handleMint = async () => {
    if (!isConnected || !address) {
      alert('Connect your wallet first (MetaMask on Base Sepolia).');
      return;
    }
    if (!confessionData?.id || !confessionData?.response?.answer) {
      alert('Invalid confession data.');
      return;
    }

    try {
      setStatus('preparing');

      const artBlob = await generateFreeNFT(confessionData);
      const rarity = calculateRarity(confessionData.createdAt);
      const artFile = new File([artBlob], `confession-${confessionData.id}.png`);
      const imageHash = await uploadToIPFS(artFile, `confession-${confessionData.id}.png`);

      const metadata = {
        name: `Confession Certificate #${confessionData.id}`,
        description: `A crush confession preserved on Base Sepolia. ${rarity.description}.`,
        image: `ipfs://${imageHash}`,
        external_url: window.location.origin,
        attributes: [
          { trait_type: 'Rarity', value: rarity.tier },
          { trait_type: 'Date', value: new Date(confessionData.createdAt).toLocaleDateString() },
          { trait_type: 'Question', value: confessionData.question },
          { trait_type: 'Answer', value: confessionData.response.answer },
          { trait_type: 'Network', value: 'Base Sepolia Testnet' },
          { trait_type: 'Edition', value: rarity.description },
        ],
      };

      const metadataHash = await uploadJSONToIPFS(metadata, `metadata-${confessionData.id}.json`);
      const tokenURI = `ipfs://${metadataHash}`;
      setNftData({ imageHash, metadataHash, rarity, metadata });

      setStatus('minting');
      const hash = await writeContractAsync({
        address: NFT_CONTRACT_ADDRESS,
        abi: NFT_ABI,
        functionName: 'mintCertificate',
        args: [address, tokenURI, confessionData.id, rarity.tier],
      });
      setTxHash(hash);
    } catch (err) {
      console.error(err);
      setStatus('idle');
      alert(err?.shortMessage || err?.message || 'Minting failed.');
    }
  };

  return (
    <div className={`mint-container mint-variant-${variant}`}>
      {status === 'idle' && (
        <button type="button" onClick={handleMint} className="mint-btn">
          🆓 Mint FREE NFT certificate (Base Sepolia)
        </button>
      )}
      {status === 'preparing' && (
        <div className="mint-status-box">
          <div className="mint-spinner">🎨</div>
          <p>Generating artwork & uploading to IPFS…</p>
          <p className="mint-small">Free — about 30–60 seconds</p>
        </div>
      )}
      {status === 'minting' && (
        <div className="mint-status-box">
          <div className="mint-spinner">⛏️</div>
          <p>Minting on Base Sepolia…</p>
          {isConfirming && <p className="mint-small">Confirm in your wallet</p>}
        </div>
      )}
      {status === 'success' && nftData && (
        <div className="mint-success-box">
          <h3>🎉 NFT minted!</h3>
          <div className="mint-rarity-badge" style={{ background: nftData.rarity.colors[0] }}>
            {nftData.rarity.tier}
          </div>
          <img src={getIPFSUrl(nftData.imageHash)} alt="Certificate" className="mint-nft-preview" />
          <div className="mint-links">
            <a href={`https://sepolia.basescan.org/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="mint-link-btn">
              BaseScan ↗
            </a>
            <a
              href={`https://testnets.opensea.io/assets/base-sepolia/${NFT_CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mint-link-btn mint-link-opensea"
            >
              OpenSea Testnet 🌊
            </a>
          </div>
          <p className="mint-testnet-note">Testnet — $0.00</p>
        </div>
      )}
    </div>
  );
}
