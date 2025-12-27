const pinataSDK = require('@pinata/sdk');
require('dotenv').config({ path: '../.env' });

const pinata = new pinataSDK({ pinataJWTKey: process.env.PINATA_JWT });
const GATEWAY = process.env.PINATA_GATEWAY;

async function uploadBuffer(buffer, filename, mimeType) {
  const { Readable } = require('stream');
  const stream = Readable.from(buffer);
  stream.path = filename;
  const result = await pinata.pinFileToIPFS(stream, {
    pinataMetadata: { name: filename },
    pinataOptions: { cidVersion: 1 },
  });
  return result.IpfsHash; // CID
}

async function uploadJSON(obj, name) {
  const result = await pinata.pinJSONToIPFS(obj, {
    pinataMetadata: { name },
    pinataOptions: { cidVersion: 1 },
  });
  return result.IpfsHash;
}

function getGatewayUrl(cid) {
  return `https://${GATEWAY}/ipfs/${cid}`;
}

module.exports = { uploadBuffer, uploadJSON, getGatewayUrl, pinata, GATEWAY };
