const { ethers } = require("ethers");
const path = require("path");

// Resolve artifact path safely (absolute)
const artifactPath = path.resolve(
  __dirname,
  "../../../artifacts/contracts/Lock.sol/BatteryRegistry.json"
);

// Load ABI
const { abi } = require(artifactPath);

// Provider (Hardhat local network)
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

// Wallets mapped to roles
const wallets = {
  OEM: new ethers.Wallet(process.env.OEM_KEY, provider),
  SERVICE: new ethers.Wallet(process.env.SERVICE_KEY, provider),
  RECYCLER: new ethers.Wallet(process.env.RECYCLER_KEY, provider),
};

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

function contractFor(role) {
  if (!wallets[role]) {
    throw new Error(`Unknown role: ${role}`);
  }
  return new ethers.Contract(CONTRACT_ADDRESS, abi, wallets[role]);
}

module.exports = { contractFor };
