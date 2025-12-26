# Pinata IPFS + ERC-4337 Blockchain Integration Guide

This document gives a complete, copy-paste-ready implementation for adding
**gasless on-chain evidence anchoring** (ERC-4337 via Pimlico) + **IPFS file storage**
(Pinata) to any Node.js/Express backend. The smart contract is already deployed —
no Solidity work needed.

---

## Deployed Contract

- **Network:** Polygon Amoy (testnet, chainId 80002)
- **Contract:** `EvidenceRegistry` at `0xFF5B23846Bc3189945c4a81C17f36E1D0C228A0c`
- **Explorer:** https://amoy.polygonscan.com/address/0xFF5B23846Bc3189945c4a81C17f36E1D0C228A0c

### Contract ABI (only what you need)

```json
[
  {
    "name": "storeEvidence",
    "type": "function",
    "stateMutability": "nonpayable",
    "inputs": [
      { "name": "_cid",          "type": "string"  },
      { "name": "_timestamp",    "type": "uint256" },
      { "name": "_locationHash", "type": "bytes32" },
      { "name": "_type",         "type": "uint8"   }
    ],
    "outputs": []
  },
  {
    "name": "evidence",
    "type": "function",
    "stateMutability": "view",
    "inputs":  [{ "name": "", "type": "uint256" }],
    "outputs": [
      { "name": "ipfsCID",      "type": "string"  },
      { "name": "timestamp",    "type": "uint256" },
      { "name": "locationHash", "type": "bytes32" },
      { "name": "userWallet",   "type": "address" },
      { "name": "evidenceType", "type": "uint8"   }
    ]
  },
  {
    "name": "evidenceCount",
    "type": "function",
    "stateMutability": "view",
    "inputs":  [],
    "outputs": [{ "name": "", "type": "uint256" }]
  },
  {
    "name": "getUserEvidenceIds",
    "type": "function",
    "stateMutability": "view",
    "inputs":  [{ "name": "_user", "type": "address" }],
    "outputs": [{ "name": "", "type": "uint256[]" }]
  }
]
```

---

## How It Works

```
User uploads photo
      │
      ▼
[1] Upload to Pinata IPFS
      │  returns: cid, gatewayUrl
      ▼
[2] keccak256(lat,lng) → locationHash (bytes32)
      │
      ▼
[3] Build ERC-4337 UserOperation via Pimlico
      │  server private key → SimpleAccount (ERC-4337 smart wallet)
      │  Pimlico paymaster sponsors gas (FREE for testnet)
      ▼
[4] storeEvidence(cid, timestamp, locationHash, type) on-chain
      │  returns: txHash
      ▼
[5] Return { cid, gatewayUrl, txHash } to client
```

**Key point:** The server holds one private key. Pimlico wraps it in an ERC-4337
SimpleAccount and pays the gas via their paymaster. The client never touches crypto.

---

## Required npm packages

```bash
npm install viem permissionless @pinata/sdk multer dotenv
```

---

## Required .env variables

```env
# Blockchain
PRIVATE_KEY=your_private_key_without_0x_prefix
CONTRACT_ADDRESS=0xFF5B23846Bc3189945c4a81C17f36E1D0C228A0c
ALCHEMY_RPC_URL=https://polygon-amoy.g.alchemy.com/v2/YOUR_KEY
PIMLICO_API_KEY=pim_YOUR_KEY

# Pinata
PINATA_JWT=eyJhbGci...your_pinata_jwt
PINATA_GATEWAY=your-gateway.mypinata.cloud
```

---

## File 1 — `src/config/blockchain.js`

```js
const { createPublicClient, http } = require('viem');
const { polygonAmoy } = require('viem/chains');
const { createPimlicoBundlerClient, createPimlicoPaymasterClient } = require('permissionless/clients/pimlico');
require('dotenv').config();

const publicClient = createPublicClient({
  chain: polygonAmoy,
  transport: http(process.env.ALCHEMY_RPC_URL),
});

const PIMLICO_API_KEY = process.env.PIMLICO_API_KEY;
const ENTRYPOINT = '0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789'; // v0.6

const paymasterClient = createPimlicoPaymasterClient({
  transport: http(`https://api.pimlico.io/v2/80002/rpc?apikey=${PIMLICO_API_KEY}`),
  entryPoint: ENTRYPOINT,
});

const bundlerClient = createPimlicoBundlerClient({
  transport: http(`https://api.pimlico.io/v1/80002/rpc?apikey=${PIMLICO_API_KEY}`),
  entryPoint: ENTRYPOINT,
});

module.exports = { publicClient, paymasterClient, bundlerClient, polygonAmoy };
```

---

## File 2 — `src/config/pinata.js`

```js
const { PinataSDK } = require('@pinata/sdk');
require('dotenv').config();

const pinata = new PinataSDK({ pinataJWTKey: process.env.PINATA_JWT });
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

module.exports = { uploadBuffer, uploadJSON, getGatewayUrl };
```

---

## File 3 — `src/services/blockchainService.js`

```js
const { privateKeyToAccount } = require('viem/accounts');
const { createSmartAccountClient } = require('permissionless');
const { signerToSimpleSmartAccount } = require('permissionless/accounts');
const { encodeFunctionData, http } = require('viem');
const { publicClient, paymasterClient, polygonAmoy } = require('../config/blockchain');
require('dotenv').config();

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
  const signer = privateKeyToAccount(privateKey);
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
 * privateKey  — '0x...' hex string (server-side only, never client)
 * cid         — IPFS CID string
 * timestamp   — Unix seconds (Math.floor(Date.now()/1000))
 * locationHash — keccak256(bytes(`${lat},${lng}`)) as bytes32 hex string
 * evidenceType — 0=photo, 1=video, 2=location, 3=text
 * Returns txHash string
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

async function getUserEvidenceIds(wallet) {
  const ids = await publicClient.readContract({
    address: CONTRACT_ADDRESS, abi: ABI, functionName: 'getUserEvidenceIds', args: [wallet],
  });
  return ids.map(Number);
}

module.exports = { hashEvidenceOnChain, getEvidenceById, getEvidenceCount, getUserEvidenceIds };
```

---

## File 4 — `src/routes/evidence.js` (the main upload+anchor endpoint)

```js
const router = require('express').Router();
const multer = require('multer');
const { PinataSDK } = require('@pinata/sdk');
const { Readable } = require('stream');
const { keccak256, toBytes } = require('viem');
const { hashEvidenceOnChain, getEvidenceById, getEvidenceCount } = require('../services/blockchainService');
require('dotenv').config();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });
const pinata = new PinataSDK({ pinataJWTKey: process.env.PINATA_JWT });
const GATEWAY = process.env.PINATA_GATEWAY;

const SERVER_PK = process.env.PRIVATE_KEY
  ? `0x${process.env.PRIVATE_KEY.replace(/^0x/, '')}`
  : null;

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

/**
 * POST /api/evidence/upload-and-anchor
 * Body: multipart/form-data
 *   file  — image/video blob
 *   lat   — latitude string (optional)
 *   lng   — longitude string (optional)
 *
 * Response: { success, cid, gatewayUrl, txHash }
 *   txHash is null if blockchain anchor timed out (file is still on IPFS)
 */
router.post('/upload-and-anchor', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file provided' });

    const { lat, lng } = req.body;

    // ── Step 1: Upload to Pinata IPFS ────────────────────────────────────────
    const stream = Readable.from(req.file.buffer);
    stream.path = req.file.originalname;
    const pinResult = await pinata.pinFileToIPFS(stream, {
      pinataMetadata: { name: req.file.originalname },
      pinataOptions: { cidVersion: 1 },
    });
    const cid = pinResult.IpfsHash;
    const gatewayUrl = `https://${GATEWAY}/ipfs/${cid}`;
    console.log(`[IPFS] Uploaded → ${cid}`);

    // ── Step 2: Anchor on Polygon Amoy via ERC-4337 ──────────────────────────
    let txHash = null;
    if (SERVER_PK) {
      const locationStr = lat && lng
        ? `${parseFloat(lat).toFixed(6)},${parseFloat(lng).toFixed(6)}`
        : '0.000000,0.000000';
      const locationHash = keccak256(toBytes(locationStr));
      const timestamp = Math.floor(Date.now() / 1000);

      txHash = await withTimeout(
        hashEvidenceOnChain(SERVER_PK, cid, timestamp, locationHash, 0), // 0 = photo
        90_000, // 90s timeout — ERC-4337 UserOps can be slow
      ).catch((err) => {
        console.error('[Blockchain] Anchor failed (non-fatal):', err.message);
        return null;
      });

      if (txHash) console.log(`[Blockchain] Anchored → ${txHash}`);
      else console.warn(`[Blockchain] Anchor timed out for ${cid}`);
    }

    res.json({ success: true, cid, gatewayUrl, txHash });
  } catch (err) {
    console.error('[upload-and-anchor]', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/evidence/count
 * Returns total number of evidence records stored on-chain
 */
router.get('/count', async (req, res) => {
  try {
    const count = await getEvidenceCount();
    res.json({ success: true, count });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/evidence/:id
 * Read a single evidence record from the blockchain by numeric ID
 */
router.get('/:id', async (req, res) => {
  try {
    const data = await getEvidenceById(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
```

---

## Wire into Express server

```js
// server.js
app.use('/api/evidence', require('./src/routes/evidence'));
```

---

## Frontend usage (React / any fetch)

```ts
// Upload a photo blob and get back IPFS + blockchain proof
async function uploadAndAnchor(
  blob: Blob,
  filename: string,
  lat: number,
  lng: number,
): Promise<{ cid: string; gatewayUrl: string; txHash: string | null }> {
  const form = new FormData();
  form.append('file', blob, filename);
  form.append('lat', String(lat));
  form.append('lng', String(lng));

  const res = await fetch('http://YOUR_BACKEND/api/evidence/upload-and-anchor', {
    method: 'POST',
    body: form,
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error);
  return { cid: data.cid, gatewayUrl: data.gatewayUrl, txHash: data.txHash };
}

// View on Polygon explorer
const explorerUrl = `https://amoy.polygonscan.com/tx/${txHash}`;

// View file on IPFS
const ipfsUrl = `https://YOUR_GATEWAY.mypinata.cloud/ipfs/${cid}`;
```

---

## Important notes for the AI implementing this

1. **Never put PRIVATE_KEY in frontend code.** All blockchain calls go through the backend.

2. **The 90s timeout is intentional.** ERC-4337 UserOperations go through a bundler and can take 30-60s. The file is already on IPFS before the chain call, so the user never waits.

3. **txHash can be null** — this is fine. IPFS upload always succeeds first. The blockchain anchor is a bonus proof layer.

4. **Pimlico sponsors gas** on Amoy testnet for free. No MATIC needed in the server wallet for testnet. For mainnet you'd need to fund the paymaster or use a different strategy.

5. **The SimpleAccount factory `0x9406Cc6185a346906296840746125a0E44976454`** is the canonical ERC-4337 SimpleAccount factory on Amoy. Don't change it.

6. **EntryPoint `0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789`** is v0.6 — matches what Pimlico's free tier supports on Amoy.

7. **permissionless version must be `^0.1.x`** — v0.2+ has breaking API changes. Pin to `"permissionless": "^0.1.49"`.

8. **viem version `^2.x`** — use `keccak256` + `toBytes` from `viem` directly, not ethers.

---

## Quick test (curl)

```bash
# Upload a file and anchor it
curl -X POST http://localhost:3002/api/evidence/upload-and-anchor \
  -F "file=@/path/to/photo.jpg" \
  -F "lat=18.5204" \
  -F "lng=73.8567"

# Expected response:
# { "success": true, "cid": "bafyrei...", "gatewayUrl": "https://...", "txHash": "0x..." }

# Check total count on-chain
curl http://localhost:3002/api/evidence/count

# Read record #1
curl http://localhost:3002/api/evidence/1
```
