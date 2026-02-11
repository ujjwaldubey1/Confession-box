const hre = require("hardhat");

async function main() {
  console.log("Deploying ConfessionNFT to Base Sepolia...\n");

  const ConfessionNFT = await hre.ethers.getContractFactory("ConfessionNFT");
  const nft = await ConfessionNFT.deploy();
  await nft.waitForDeployment();
  const address = await nft.getAddress();

  console.log("Contract deployed to:", address);
  console.log("BaseScan:", `https://sepolia.basescan.org/address/${address}`);
  console.log("\nAdd to .env:");
  console.log(`VITE_NFT_CONTRACT_ADDRESS=${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
