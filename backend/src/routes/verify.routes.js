const express = require("express");
const { loadReport, getReportPath } = require("../services/storage.service");
const { hashFile } = require("../services/hash.service");
const { readLifecycleEvent, getEventCount } = require("../services/blockchain.service");

const router = express.Router();

router.get("/:batteryId", async (req, res) => {
  const { batteryId } = req.params;

  try {
    const reportPath = await getReportPath(batteryId);
    const computedHash = hashFile(reportPath);

    // Check the first event (MANUFACTURING) at index 0
    // Try converting batteryId to integer explicitly if it's "0"
    const tId = await require("../services/storage.service").getTokenId(batteryId);
    console.log(`[VerifyRoutes] BatteryId: ${batteryId}, TokenId: ${tId}`);

    if (tId === null) {
      return res.status(404).json({ error: "Battery not found", details: "ID not mapped to blockchain token" });
    }

    // Check if events exist
    const count = await getEventCount(tId);
    if (count == 0) {
      return res.status(404).json({ error: "Battery not found on-chain", details: "No events recorded for this ID" });
    }

    // Call the service function, NOT contract method
    const event = await readLifecycleEvent(tId, 0);
    const onChainHash = event.dataHash;

    const report = await loadReport(batteryId);

    res.json({
      integrity: computedHash === onChainHash,
      onChainHash,
      computedHash,
      report,
    });
  } catch (err) {
    res.status(404).json({
      error: "Battery report not found off-chain",
      details: err.message,
    });
  }
});

module.exports = router;
