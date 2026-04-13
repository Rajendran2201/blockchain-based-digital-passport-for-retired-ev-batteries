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
// Provider
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || "http://127.0.0.1:8545");

// Wallets mapped to roles
const wallets = {
  OEM: new ethers.Wallet(process.env.OEM_KEY, provider),
  SERVICE: new ethers.Wallet(process.env.SERVICE_KEY, provider),
  RECYCLER: new ethers.Wallet(process.env.RECYCLER_KEY, provider),
  OWNER: new ethers.Wallet(process.env.OWNER_KEY, provider),
};

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

/**
 * Robust Nonce Management
 * We maintain a cache of the next nonce to use to avoid sync issues 
 * between sequential transactions (e.g. Add Event + Transfer).
 */
const nonceCache = {};
const locks = {};

async function getNextNonce(role) {
  const address = wallets[role].address;

  // Get the latest nonce from the network (including pending)
  const networkNonce = await provider.getTransactionCount(address, "pending");

  // If we haven't cached it, or the network is ahead of our cache, update
  if (nonceCache[address] === undefined || networkNonce > nonceCache[address]) {
    nonceCache[address] = networkNonce;
  }

  const current = nonceCache[address];
  nonceCache[address]++; // Increment for next time
  return current;
}

/**
 * Ensures transactions for a specific role are sent sequentially.
 */
async function withLock(role, callback) {
  if (!locks[role]) locks[role] = Promise.resolve();

  const newLock = locks[role].then(async () => {
    try {
      return await callback();
    } catch (error) {
      // If a transaction fails with a nonce error, clear cache to force sync next time
      if (error.message.includes("nonce")) {
        nonceCache[wallets[role].address] = undefined;
      }
      throw error;
    }
  });

  locks[role] = newLock.catch(() => { }); // Prevent lock chain from breaking on error
  return newLock;
}

function contractFor(role) {
  if (!wallets[role]) {
    throw new Error(`Unknown role: ${role}`);
  }
  return new ethers.Contract(CONTRACT_ADDRESS, abi, wallets[role]);
}

// Blockchain Service v2.1 - Enhanced Event Parsing
async function mintPassport(toAddress, dataHash) {
  return await withLock("OEM", async () => {
    const contract = contractFor("OEM"); // Manufacturer
    const nonce = await getNextNonce("OEM");

    console.log(`[BC-SERVICE] USING CONTRACT: ${CONTRACT_ADDRESS}`);
    console.log(`[BC-SERVICE] Minting for ${toAddress} with dataHash ${dataHash} (Nonce: ${nonce})`);
    const tx = await contract.mint(toAddress, dataHash, { nonce });
    const receipt = await tx.wait(); // Wait for receipt
    console.log(`[BC-SERVICE] Mint TX confirmed: ${tx.hash}`);

    // Robust event parsing in Ethers v6
    let tokenId = null;

    // Look through all logs and try to find PassportMinted
    for (const log of (receipt.logs || [])) {
      try {
        const parsed = contract.interface.parseLog(log);
        if (parsed && parsed.name === 'PassportMinted') {
          tokenId = parsed.args.tokenId;
          console.log(`[BC-SERVICE] Found PassportMinted event. TokenID: ${tokenId.toString()}`);
          break;
        }
      } catch (e) {
        // Ignore logs that don't belong to this contract's interface
        continue;
      }
    }

    if (tokenId === null) {
      console.error("[BC-SERVICE] CRITICAL: PassportMinted event NOT found in logs!");
      console.log("[BC-SERVICE] Available logs count:", receipt.logs?.length);
      throw new Error("PassportMinted event not found in transaction logs. Mapping failed.");
    }

    return { tx, tokenId: tokenId.toString(), receipt };
  });
}

async function addEvent(tokenId, eventTypeString, dataHash, role = "OEM") {
  return await withLock(role, async () => {
    const contract = contractFor(role);
    const nonce = await getNextNonce(role);
    const tx = await contract.addEvent(tokenId, eventTypeString, dataHash, { nonce });
    const receipt = await tx.wait();
    return { tx, receipt };
  });
}

const StatusMap = {
  "Active": 0,
  "SecondLife": 1,
  "Recycled": 2,
  "Disposed": 3
};

async function decommission(tokenId, dataHash, status = "Recycled") {
  return await withLock("RECYCLER", async () => {
    const contract = contractFor("RECYCLER");
    const statusInt = StatusMap[status] ?? 2; // Default to Recycled
    console.log(`[Service] Decommissioning token ${tokenId} with status ${status} (${statusInt})`);
    const nonce = await getNextNonce("RECYCLER");
    const tx = await contract.decommission(tokenId, statusInt, dataHash, { nonce });
    const receipt = await tx.wait();
    return { tx, receipt };
  });
}

async function transferPassport(tokenId, toAddress) {
  return await withLock("OEM", async () => {
    const contract = contractFor("OEM");
    const fromAddress = wallets.OEM.address;
    console.log(`[Service] Transferring token ${tokenId} from ${fromAddress} to ${toAddress}`);

    const nonce = await getNextNonce("OEM");
    // Ethers v6 explicit call for overloaded safeTransferFrom
    const tx = await contract.getFunction("safeTransferFrom(address,address,uint256)")(
      fromAddress,
      toAddress,
      tokenId,
      { nonce }
    );

    const receipt = await tx.wait();
    return { tx, receipt };
  });
}

async function getBatteryStatus(tokenId) {
  const contract = contractFor("OEM");
  const result = await contract.getBatteryStatus(tokenId);
  return Number(result); // Returns number (0-3)
}

async function burnPassport(tokenId) {
  // OEM wallet has DEFAULT_ADMIN_ROLE in our setup
  const contract = contractFor("OEM");
  console.log(`[Service] Attempting to burn token ${tokenId} with OEM wallet ${wallets.OEM.address}`);
  try {
    const tx = await contract.burn(tokenId);
    console.log(`[Service] Burn transaction sent: ${tx.hash}`);
    const receipt = await tx.wait();
    console.log(`[Service] Burn transaction confirmed.`);
    return { tx, receipt };
  } catch (error) {
    console.error(`[Service] Burn failed:`, error);
    if (error.data) {
      console.error(`[Service] Revert data: ${error.data}`);
    }
    throw error;
  }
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
  const count = await contract.getEventCount(tokenId);
  return Number(count);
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
  getBatteryStatus,
  transferPassport,
  burnPassport,
  readLifecycleEvent,
  getEventCount,
  isDecommissioned
};
