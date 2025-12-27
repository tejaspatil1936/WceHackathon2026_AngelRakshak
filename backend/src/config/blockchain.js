const { createPublicClient, http } = require('viem');
const { polygonAmoy } = require('viem/chains');
const { createPimlicoBundlerClient, createPimlicoPaymasterClient } = require('permissionless/clients/pimlico');
require('dotenv').config({ path: '../.env' }); // Look for .env in root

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
