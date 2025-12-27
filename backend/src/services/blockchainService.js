const { privateKeyToAccount } = require('viem/accounts');
const { createSmartAccountClient } = require('permissionless');
const { signerToSimpleSmartAccount } = require('permissionless/accounts');
const { encodeFunctionData, http } = require('viem');
const { publicClient, paymasterClient, polygonAmoy } = require('../config/blockchain');
require('dotenv').config({ path: '../.env' });

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const PIMLICO_API_KEY  = process.env.PIMLICO_API_KEY;
const BUNDLER_URL      = `https://api.pimlico.io/v1/80002/rpc?apikey=${PIMLICO_API_KEY}`;
const FACTORY          = '0x9406Cc6185a346906296840746125a0E44976454'; // SimpleAccount factory
const ENTRYPOINT       = '0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789'; // v0.6

const ABI = [
  {
    name: 'storeEvidence', type: 'function', stateMutability: 'nonpayable',
    inputs: [
      { name: '_cid', type: 'string' }, { name: '_timestamp', type: 'uint256' },
      { name: '_locationHash', type: 'bytes32' }, { name: '_type', type: 'uint8' },
    ],
    outputs: [],
  },
  {
    name: 'evidence', type: 'function', stateMutability: 'view',
    inputs: [{ name: '', type: 'uint256' }],
    outputs: [
      { name: 'ipfsCID', type: 'string' }, { name: 'timestamp', type: 'uint256' },
      { name: 'locationHash', type: 'bytes32' }, { name: 'userWallet', type: 'address' },
      { name: 'evidenceType', type: 'uint8' },
    ],
  },
  {
    name: 'evidenceCount', type: 'function', stateMutability: 'view',
    inputs: [], outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'getUserEvidenceIds', type: 'function', stateMutability: 'view',
    inputs: [{ name: '_user', type: 'address' }],
    outputs: [{ name: '', type: 'uint256[]' }],
  },
];

async function buildSmartAccountClient(privateKey) {
  const signer = privateKeyToAccount(`0x${privateKey.replace(/^0x/, '')}`);
  const simpleAccount = await signerToSimpleSmartAccount(publicClient, {
    signer,
    factoryAddress: FACTORY,
    entryPoint: ENTRYPOINT,
  });
  return createSmartAccountClient({
    account: simpleAccount,
    chain: polygonAmoy,
    bundlerTransport: http(BUNDLER_URL),
    middleware: { sponsorUserOperation: paymasterClient.sponsorUserOperation },
  });
}

/**
 * Upload CID to blockchain via ERC-4337 gasless UserOperation.
 */
async function hashEvidenceOnChain(privateKey, cid, timestamp, locationHash, evidenceType = 1) {
  if (!CONTRACT_ADDRESS) throw new Error('CONTRACT_ADDRESS not set');
  const client = await buildSmartAccountClient(privateKey);
  const callData = encodeFunctionData({
    abi: ABI,
    functionName: 'storeEvidence',
    args: [cid, BigInt(timestamp), locationHash, evidenceType],
  });
  return client.sendTransaction({ to: CONTRACT_ADDRESS, data: callData, value: 0n });
}

async function getEvidenceById(id) {
  const data = await publicClient.readContract({
    address: CONTRACT_ADDRESS, abi: ABI, functionName: 'evidence', args: [BigInt(id)],
  });
  return { ipfsCID: data[0], timestamp: Number(data[1]), locationHash: data[2], userWallet: data[3], evidenceType: data[4] };
}

async function getEvidenceCount() {
  const n = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: ABI, functionName: 'evidenceCount' });
  return Number(n);
}

module.exports = { hashEvidenceOnChain, getEvidenceById, getEvidenceCount };
