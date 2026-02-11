// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ConfessionNFT - Base Sepolia Testnet
 * @dev NFT certificates for crush confessions. One mint per confessionId.
 */
contract ConfessionNFT is ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    mapping(string => bool) public confessionMinted;
    mapping(uint256 => uint256) public mintTimestamp;

    event CertificateMinted(
        uint256 indexed tokenId,
        address indexed recipient,
        string confessionId,
        string rarity,
        uint256 timestamp
    );

    constructor() ERC721("Confession Certificate TESTNET", "CRUSH-TEST") Ownable(msg.sender) {}

    /**
     * @dev Mint NFT certificate. Callable by anyone (testnet); one per confessionId.
     */
    function mintCertificate(
        address recipient,
        string memory tokenURI,
        string memory confessionId,
        string memory rarity
    ) public returns (uint256) {
        require(!confessionMinted[confessionId], "Already minted");
        require(recipient != address(0), "Invalid recipient");

        _tokenIdCounter++;
        uint256 newTokenId = _tokenIdCounter;

        _safeMint(recipient, newTokenId);
        _setTokenURI(newTokenId, tokenURI);

        confessionMinted[confessionId] = true;
        mintTimestamp[newTokenId] = block.timestamp;

        emit CertificateMinted(newTokenId, recipient, confessionId, rarity, block.timestamp);

        return newTokenId;
    }

    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter;
    }

    function isMinted(string memory confessionId) public view returns (bool) {
        return confessionMinted[confessionId];
    }
}
