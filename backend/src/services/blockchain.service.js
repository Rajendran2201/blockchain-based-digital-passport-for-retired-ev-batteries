const { ethers } = require("ethers");
const path = require("path");

// Correct artifact path
const artifactPath = path.resolve(
  __dirname,
  "../../../artifacts/contracts/BatteryPassport.sol/BatteryPassport.json"
);

// Load ABI
const { abi } = require(artifactPath);

// Provider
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

async function mintPassport(toAddress, dataHash) {
  const contract = contractFor("OEM"); // Manufacturer
  const tx = await contract.mint(toAddress, dataHash);
  const receipt = await tx.wait(); // Wait for receipt

  // Find the 'PassportMinted' event
  const event = receipt.logs.find(log => {
    try {
      const parsed = contract.interface.parseLog(log);
      return parsed && parsed.name === 'PassportMinted';
    } catch (e) { return false; }
  });

  const parsedEvent = contract.interface.parseLog(event);
  const tokenId = parsedEvent.args.tokenId; // BigInt

  return { tx, tokenId: tokenId.toString() };
}

async function addEvent(tokenId, eventTypeString, dataHash, role = "OEM") {
  const contract = contractFor(role);
  const tx = await contract.addEvent(tokenId, eventTypeString, dataHash);
  await tx.wait();
  return tx;
}

async function decommission(tokenId, dataHash) {
  const contract = contractFor("RECYCLER");
  const tx = await contract.decommission(tokenId, dataHash);
  await tx.wait();
  return tx;
}

async function burnPassport(tokenId) {
  // OEM wallet has DEFAULT_ADMIN_ROLE in our setup
  const contract = contractFor("OEM");
  const tx = await contract.burn(tokenId);
  await tx.wait();
  return tx;
}

async function readLifecycleEvent(tokenId, index) {
  console.log(`[Service] Reading event for Token ${tokenId} at index ${index}`);
  const contract = contractFor("OEM");
  try {
    // Log available functions
    // console.log(contract.interface.fragments.map(f => f.name));
    return await contract.getLifecycleEvent(tokenId, index);
  } catch (e) {
    console.error("[Service] Contract Call Failed:", e);
    throw e;
  }
}


async function getEventCount(tokenId) {
  const contract = contractFor("OEM");
  return await contract.getEventCount(tokenId);
}

async function isDecommissioned(tokenId) {
  const contract = contractFor("OEM");
  try {
    // 1. Try direct contract state if available
    const onChainStatus = await contract.isDecommissioned(tokenId);
    if (onChainStatus) return true;
  } catch (e) {
    console.log("[BlockchainService] isDecommissioned method not found on contract, falling back to history check.");
  }

  // 2. Fallback: Check event history for RECYCLING events with Disposed state
  try {
    const count = await getEventCount(tokenId);
    for (let i = count - 1; i >= 0; i--) {
      const evt = await readLifecycleEvent(tokenId, i);
      // "RECYCLING" string hash is what we check
      const recyclingHash = ethers.id("RECYCLING");
      if (evt.eventType === recyclingHash) {
        // If we found a recycling event, we consider it decommissioned for security
        return true;
      }
    }
  } catch (e) {
    console.error("[BlockchainService] History check failed:", e);
  }

  return false;
}

module.exports = {
  contractFor,
  mintPassport,
  addEvent,
  decommission,
  burnPassport,
  readLifecycleEvent,
  getEventCount,
  isDecommissioned
};
