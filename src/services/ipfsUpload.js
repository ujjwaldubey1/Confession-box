import axios from 'axios';

const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;
const PINATA_GATEWAY = (import.meta.env.VITE_PINATA_GATEWAY || 'gateway.pinata.cloud').replace(/^https?:\/\//, '');

export async function uploadToIPFS(file, filename) {
  if (!PINATA_JWT) throw new Error('VITE_PINATA_JWT is not set');
  const formData = new FormData();
  formData.append('file', file, filename);
  formData.append('pinataMetadata', JSON.stringify({ name: filename }));

  const { data } = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${PINATA_JWT}`,
    },
  });
  return data.IpfsHash;
}

export async function uploadJSONToIPFS(jsonData, filename) {
  const blob = new Blob([JSON.stringify(jsonData)], { type: 'application/json' });
  const file = new File([blob], filename);
  return await uploadToIPFS(file, filename);
}

export function getIPFSUrl(hash) {
  return `https://${PINATA_GATEWAY}/ipfs/${hash}`;
}
